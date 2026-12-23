const http = require("node:http");
const path = require("node:path");
const crypto = require("node:crypto");
const express = require("express");
const cors = require("cors");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT) || 5007;
const FRONTEND_DIR = path.resolve(__dirname, "../frontend");
const HYDRATION_TARGET_ML = 2500;
const HYDRATION_MIN_ML = 0;
const HYDRATION_MAX_ML = 4000;
const MAX_CHAT_HISTORY = 100;
const MAX_EVENT_LOG = 50;

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

// Shared in-memory application state synchronized across all WebSocket clients
const state = {
  hydrationMl: 1000,
  hydrationTargetMl: HYDRATION_TARGET_ML,
  meals: [
    { id: "breakfast", label: "Breakfast", item: "Oats, berries & chia bowl", calories: 420, time: "08:00 AM", completed: true },
    { id: "snack1", label: "Mid-Morning Snack", item: "Greek yogurt & roasted almonds", calories: 210, time: "11:00 AM", completed: true },
    { id: "lunch", label: "Lunch", item: "Quinoa, grilled paneer & greens", calories: 610, time: "01:30 PM", completed: false },
    { id: "snack2", label: "Evening Snack", item: "Green tea & apple slices", calories: 140, time: "05:00 PM", completed: false },
    { id: "dinner", label: "Dinner", item: "Lentil soup & sautéed veggies", calories: 480, time: "08:00 PM", completed: false },
  ],
  messages: [
    {
      id: "sys-welcome",
      kind: "system",
      text: "NutriPlan Live Sync Hub initialized. Open two browser tabs to test real-time WebSocket sync.",
      timestamp: new Date().toISOString(),
    },
  ],
  events: [],
};

// Active WebSocket client registry: ws -> { id, name, role, connectedAt, isAlive }
const clients = new Map();
let guestCounter = 1;

function nowIso() {
  return new Date().toISOString();
}

function shortId() {
  return crypto.randomBytes(3).toString("hex");
}

function getClientList() {
  return Array.from(clients.values()).map((c) => ({
    id: c.id,
    name: c.name,
    role: c.role,
    connectedAt: c.connectedAt,
  }));
}

function getMealSummary() {
  const completedMeals = state.meals.filter((m) => m.completed);
  return {
    completedCount: completedMeals.length,
    totalCount: state.meals.length,
    consumedCalories: completedMeals.reduce((sum, m) => sum + m.calories, 0),
    targetCalories: state.meals.reduce((sum, m) => sum + m.calories, 0),
  };
}

function recordEvent(type, actor, summary) {
  const entry = {
    id: shortId(),
    type,
    actor,
    summary,
    timestamp: nowIso(),
  };
  state.events.unshift(entry);
  if (state.events.length > MAX_EVENT_LOG) {
    state.events.length = MAX_EVENT_LOG;
  }
  return entry;
}

function sendJson(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(payload, excludeWs = null) {
  const encoded = JSON.stringify(payload);
  for (const [socket] of clients) {
    if (socket !== excludeWs && socket.readyState === WebSocket.OPEN) {
      socket.send(encoded);
    }
  }
}

function pushSystemMessage(text) {
  const msg = {
    id: `sys-${shortId()}`,
    kind: "system",
    text,
    timestamp: nowIso(),
  };
  state.messages.push(msg);
  if (state.messages.length > MAX_CHAT_HISTORY) {
    state.messages.shift();
  }
  broadcast({ type: "chat:message", payload: msg });
}

// REST API health & snapshot endpoints
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "NutriPlan Live Sync Hub (WebSocket Server)",
    protocol: "ws",
    endpoint: `ws://localhost:${PORT}/ws`,
    connectedClients: clients.size,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: nowIso(),
  });
});

app.get("/api/state", (_req, res) => {
  res.json({
    hydrationMl: state.hydrationMl,
    hydrationTargetMl: state.hydrationTargetMl,
    meals: state.meals,
    mealSummary: getMealSummary(),
    messages: state.messages,
    events: state.events.slice(0, 20),
    clients: getClientList(),
  });
});

// Fallback to SPA frontend
app.get("*", (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (ws, req) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const requestedName = (url.searchParams.get("name") || "").trim().slice(0, 32);
  const requestedRole = (url.searchParams.get("role") || "").trim().slice(0, 24);

  const clientInfo = {
    id: shortId(),
    name: requestedName || `User-${guestCounter++}`,
    role: requestedRole === "Nutritionist" ? "Nutritionist" : "Member",
    connectedAt: nowIso(),
    isAlive: true,
  };

  clients.set(ws, clientInfo);
  const joinEvent = recordEvent(
    "presence:join",
    clientInfo.name,
    `${clientInfo.name} (${clientInfo.role}) joined via WebSocket`
  );

  // Send initial full state snapshot to the newly connected client
  sendJson(ws, {
    type: "sync:init",
    payload: {
      self: {
        id: clientInfo.id,
        name: clientInfo.name,
        role: clientInfo.role,
        connectedAt: clientInfo.connectedAt,
      },
      hydrationMl: state.hydrationMl,
      hydrationTargetMl: state.hydrationTargetMl,
      meals: state.meals,
      mealSummary: getMealSummary(),
      messages: state.messages,
      events: state.events.slice(0, 25),
      clients: getClientList(),
    },
  });

  // Notify everyone of updated presence list and system event
  broadcast({
    type: "presence:update",
    payload: {
      clients: getClientList(),
      event: joinEvent,
    },
  });
  pushSystemMessage(`${clientInfo.name} connected (${clients.size} active session${clients.size === 1 ? "" : "s"}).`);

  ws.on("pong", () => {
    const info = clients.get(ws);
    if (info) info.isAlive = true;
  });

  ws.on("message", (raw) => {
    const sender = clients.get(ws);
    if (!sender) return;

    let packet;
    try {
      packet = JSON.parse(raw.toString());
    } catch {
      sendJson(ws, { type: "error", payload: { message: "Invalid JSON WebSocket frame." } });
      return;
    }

    const { type, payload = {} } = packet;

    switch (type) {
      case "ping": {
        sendJson(ws, {
          type: "pong",
          payload: { clientSentAt: payload.clientSentAt, serverTime: nowIso() },
        });
        break;
      }

      case "client:join": {
        const cleanName = String(payload.name || "").trim().slice(0, 32);
        const cleanRole = payload.role === "Nutritionist" ? "Nutritionist" : "Member";
        if (!cleanName) {
          sendJson(ws, { type: "error", payload: { message: "Display name cannot be empty." } });
          return;
        }
        const prevName = sender.name;
        sender.name = cleanName;
        sender.role = cleanRole;

        const evt = recordEvent(
          "client:rename",
          sender.name,
          `${prevName} updated profile to ${sender.name} (${sender.role})`
        );
        broadcast({
          type: "presence:update",
          payload: { clients: getClientList(), event: evt },
        });
        break;
      }

      case "hydration:update": {
        const action = payload.action;
        const delta = Number(payload.deltaMl);
        let nextMl = state.hydrationMl;

        if (action === "reset") {
          nextMl = 0;
        } else if (Number.isFinite(delta)) {
          nextMl = Math.min(HYDRATION_MAX_ML, Math.max(HYDRATION_MIN_ML, state.hydrationMl + delta));
        } else {
          sendJson(ws, { type: "error", payload: { message: "Invalid hydration delta value." } });
          return;
        }

        state.hydrationMl = nextMl;
        const label =
          action === "reset"
            ? "reset water intake to 0 ml"
            : `${delta >= 0 ? "+" : ""}${delta} ml → ${nextMl} ml`;
        const evt = recordEvent("hydration:update", sender.name, `${sender.name}: ${label}`);

        broadcast({
          type: "hydration:changed",
          payload: {
            hydrationMl: state.hydrationMl,
            hydrationTargetMl: state.hydrationTargetMl,
            updatedBy: sender.name,
            event: evt,
          },
        });
        break;
      }

      case "meal:toggle": {
        const meal = state.meals.find((m) => m.id === payload.mealId);
        if (!meal) {
          sendJson(ws, { type: "error", payload: { message: "Unknown meal ID." } });
          return;
        }
        meal.completed = !meal.completed;
        const summary = getMealSummary();
        const evt = recordEvent(
          "meal:toggle",
          sender.name,
          `${sender.name} marked ${meal.label} as ${meal.completed ? "Completed" : "Pending"}`
        );

        broadcast({
          type: "meal:changed",
          payload: {
            meal,
            meals: state.meals,
            mealSummary: summary,
            updatedBy: sender.name,
            event: evt,
          },
        });
        break;
      }

      case "chat:send": {
        const text = String(payload.text || "").trim().slice(0, 500);
        if (!text) {
          sendJson(ws, { type: "error", payload: { message: "Message cannot be empty." } });
          return;
        }
        const message = {
          id: `msg-${shortId()}`,
          kind: "chat",
          senderId: sender.id,
          senderName: sender.name,
          senderRole: sender.role,
          text,
          timestamp: nowIso(),
        };
        state.messages.push(message);
        if (state.messages.length > MAX_CHAT_HISTORY) {
          state.messages.shift();
        }
        const evt = recordEvent(
          "chat:message",
          sender.name,
          `${sender.name}: "${text.slice(0, 48)}${text.length > 48 ? "…" : ""}"`
        );

        broadcast({
          type: "chat:message",
          payload: message,
          event: evt,
        });
        break;
      }

      case "chat:typing": {
        broadcast(
          {
            type: "chat:typing",
            payload: {
              senderId: sender.id,
              senderName: sender.name,
              isTyping: Boolean(payload.isTyping),
            },
          },
          ws
        );
        break;
      }

      default: {
        sendJson(ws, {
          type: "error",
          payload: { message: `Unsupported event type: ${String(type)}` },
        });
      }
    }
  });

  ws.on("close", () => {
    const info = clients.get(ws);
    clients.delete(ws);
    if (!info) return;

    const leaveEvent = recordEvent(
      "presence:leave",
      info.name,
      `${info.name} disconnected from WebSocket`
    );
    broadcast({
      type: "presence:update",
      payload: {
        clients: getClientList(),
        event: leaveEvent,
      },
    });
    pushSystemMessage(`${info.name} disconnected (${clients.size} active session${clients.size === 1 ? "" : "s"}).`);
  });

  ws.on("error", (err) => {
    console.error(`[WS error] client=${clientInfo.id}:`, err.message);
  });
});

// Periodic heartbeat to clear broken connections
const heartbeatTimer = setInterval(() => {
  for (const [socket, info] of clients) {
    if (!info.isAlive) {
      socket.terminate();
      clients.delete(socket);
      continue;
    }
    info.isAlive = false;
    socket.ping();
  }
}, 30000);

wss.on("close", () => {
  clearInterval(heartbeatTimer);
});

server.listen(PORT, () => {
  console.log(`NutriPlan Live Sync Hub running on http://localhost:${PORT}`);
  console.log(`WebSocket endpoint listening at ws://localhost:${PORT}/ws`);
});
