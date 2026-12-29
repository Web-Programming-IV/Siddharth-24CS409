import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";
import { API_URL } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";

function resolveSocketUrl() {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  return String(API_URL || "http://localhost:5002/api").replace(/\/api\/?$/, "");
}

const SOCKET_URL = resolveSocketUrl();
const MAX_EVENT_LOG = 10;

export function useRealtimeSync({
  enabled,
  token,
  onWaterUpdated,
  onMealToggled,
  onWeightLogged,
  onGroceryUpdated,
  onProfileUpdated,
}) {
  const socketRef = useRef(null);
  const handlersRef = useRef({
    onWaterUpdated,
    onMealToggled,
    onWeightLogged,
    onGroceryUpdated,
    onProfileUpdated,
  });

  useEffect(() => {
    handlersRef.current = {
      onWaterUpdated,
      onMealToggled,
      onWeightLogged,
      onGroceryUpdated,
      onProfileUpdated,
    };
  }, [onWaterUpdated, onMealToggled, onWeightLogged, onGroceryUpdated, onProfileUpdated]);

  const [status, setStatus] = useState("offline"); // offline | connecting | connected | reconnecting | error
  const [socketId, setSocketId] = useState(null);
  const [transport, setTransport] = useState("websocket");
  const [activeSessions, setActiveSessions] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [connectionError, setConnectionError] = useState("");
  const [eventLog, setEventLog] = useState([]);

  const pushEvent = useCallback((type, summary, detail = "") => {
    const timestamp = new Date().toISOString();
    setLastSyncedAt(timestamp);
    setEventLog((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, summary, detail, timestamp },
      ...prev.slice(0, MAX_EVENT_LOG - 1),
    ]);
  }, []);

  useEffect(() => {
    if (!enabled || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setStatus("connected");
      setSocketId(socket.id || null);
      setTransport(socket.io?.engine?.transport?.name || "websocket");
      setConnectionError("");
      pushEvent("connection", "WebSocket connected", `ID: ${socket.id}`);

      if (socket.io?.engine) {
        socket.io.engine.on("upgrade", (nextTransport) => {
          setTransport(nextTransport?.name || "websocket");
        });
      }
    });

    socket.on("connection:ready", (payload = {}) => {
      setActiveSessions(payload.activeSessions || 1);
      setLastSyncedAt(payload.connectedAt || new Date().toISOString());
      if (payload.transport) setTransport(payload.transport);
    });

    socket.on("presence:update", (payload = {}) => {
      if (typeof payload.activeSessions === "number") {
        setActiveSessions(payload.activeSessions);
      }
    });

    socket.on("disconnect", (reason) => {
      setSocketId(null);
      if (reason === "io client disconnect") {
        setStatus("offline");
      } else {
        setStatus("reconnecting");
        pushEvent("disconnect", "Connection interrupted", `Reconnecting (${reason})`);
      }
    });

    socket.on("connect_error", (err) => {
      setStatus("error");
      setConnectionError(err?.message || "Unable to connect to real-time server");
    });

    socket.io.on("reconnect_attempt", () => {
      setStatus("reconnecting");
    });

    socket.io.on("reconnect", () => {
      setStatus("connected");
      setConnectionError("");
      pushEvent("reconnect", "Reconnected to Socket.IO", "Live sync restored");
    });

    socket.on("sync:ack", (payload = {}) => {
      if (typeof payload.activeSessions === "number") {
        setActiveSessions(payload.activeSessions);
      }
      pushEvent("sync", "Sync heartbeat confirmed", "Server latency OK");
    });

    socket.on("tracker:waterUpdated", (payload = {}) => {
      const actionLabel =
        payload.action === "reset"
          ? "Water log reset"
          : payload.action === "undo"
            ? "Removed last water entry"
            : payload.delta > 0
              ? `Water +${payload.delta} ml`
              : `Water updated to ${payload.waterMl} ml`;
      pushEvent("water", actionLabel, `${((payload.waterMl || 0) / 1000).toFixed(2)} L today`);
      handlersRef.current.onWaterUpdated?.(payload);
    });

    socket.on("tracker:mealToggled", (payload = {}) => {
      const label = payload.completed
        ? `Meal completed: ${payload.meal}`
        : `Meal unmarked: ${payload.meal}`;
      pushEvent("meal", label, payload.dish || `${payload.calories || 0} kcal`);
      handlersRef.current.onMealToggled?.(payload);
    });

    socket.on("tracker:weightLogged", (payload = {}) => {
      pushEvent("weight", `Weight logged: ${payload.weightKg} kg`, payload.date || "Today");
      handlersRef.current.onWeightLogged?.(payload);
    });

    socket.on("grocery:updated", (payload = {}) => {
      const summary =
        payload.action === "added"
          ? `Added grocery: ${payload.itemName}`
          : payload.action === "removed"
            ? `Removed grocery: ${payload.itemName}`
            : payload.action === "reset"
              ? "Cleared checked groceries"
              : payload.action === "checked"
                ? `Checked off: ${payload.itemName}`
                : `Unchecked: ${payload.itemName}`;
      pushEvent("grocery", summary, `${(payload.checkedItems || []).length} checked`);
      handlersRef.current.onGroceryUpdated?.(payload);
    });

    socket.on("profile:updated", (payload = {}) => {
      pushEvent("profile", "Profile synced live", payload.user?.goal || "Updated in MongoDB");
      handlersRef.current.onProfileUpdated?.(payload);
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, token, pushEvent]);

  const requestSyncPing = useCallback(() => {
    const socket = socketRef.current;
    if (!socket) return;
    if (!socket.connected) {
      setStatus("reconnecting");
      socket.connect();
      return;
    }
    socket.emit("sync:request", { requestedAt: new Date().toISOString() });
  }, []);

  const active = Boolean(enabled && token);
  const effectiveStatus = active ? (status === "offline" ? "connecting" : status) : "offline";

  return {
    socketUrl: SOCKET_URL,
    status: effectiveStatus,
    isConnected: active && effectiveStatus === "connected",
    socketId: active ? socketId : null,
    transport,
    activeSessions: active ? activeSessions : 0,
    lastSyncedAt,
    connectionError: active ? connectionError : "",
    eventLog,
    requestSyncPing,
  };
}

export { SOCKET_URL };
