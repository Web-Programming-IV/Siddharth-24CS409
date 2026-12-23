(() => {
  const params = new URLSearchParams(window.location.search);
  const initialName = params.get("name") || "";
  const initialRole = params.get("role") === "Nutritionist" ? "Nutritionist" : "Member";

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsBaseUrl = `${protocol}//${window.location.host}/ws`;

  const el = {
    connectionPill: document.getElementById("connectionPill"),
    statusDot: document.getElementById("statusDot"),
    statusText: document.getElementById("statusText"),
    latencyPill: document.getElementById("latencyPill"),
    clientCountPill: document.getElementById("clientCountPill"),
    pingBtn: document.getElementById("pingBtn"),
    toggleConnBtn: document.getElementById("toggleConnBtn"),
    endpointTag: document.getElementById("endpointTag"),
    identityForm: document.getElementById("identityForm"),
    nameInput: document.getElementById("nameInput"),
    roleSelect: document.getElementById("roleSelect"),
    bannerError: document.getElementById("bannerError"),
    hydrationValue: document.getElementById("hydrationValue"),
    hydrationTarget: document.getElementById("hydrationTarget"),
    hydrationPercent: document.getElementById("hydrationPercent"),
    hydrationBar: document.getElementById("hydrationBar"),
    hydrationUpdatedBy: document.getElementById("hydrationUpdatedBy"),
    waterMinusBtn: document.getElementById("waterMinusBtn"),
    waterPlusBtn: document.getElementById("waterPlusBtn"),
    waterResetBtn: document.getElementById("waterResetBtn"),
    mealSummaryBadge: document.getElementById("mealSummaryBadge"),
    mealList: document.getElementById("mealList"),
    chatFeed: document.getElementById("chatFeed"),
    typingIndicator: document.getElementById("typingIndicator"),
    chatForm: document.getElementById("chatForm"),
    chatInput: document.getElementById("chatInput"),
    sendChatBtn: document.getElementById("sendChatBtn"),
    presenceBadge: document.getElementById("presenceBadge"),
    presenceList: document.getElementById("presenceList"),
    frameLog: document.getElementById("frameLog"),
    clearFramesBtn: document.getElementById("clearFramesBtn"),
  };

  let socket = null;
  let selfId = null;
  let manualClose = false;
  let reconnectAttempts = 0;
  let reconnectTimer = null;
  let typingTimer = null;
  let isCurrentlyTyping = false;
  const activeTypers = new Map();

  el.endpointTag.textContent = wsBaseUrl;
  if (initialName) el.nameInput.value = initialName;
  el.roleSelect.value = initialRole;

  function formatTime(iso) {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function showError(msg) {
    if (!msg) {
      el.bannerError.classList.add("hidden");
      el.bannerError.textContent = "";
      return;
    }
    el.bannerError.textContent = msg;
    el.bannerError.classList.remove("hidden");
  }

  function setControlsEnabled(enabled) {
    el.waterMinusBtn.disabled = !enabled;
    el.waterPlusBtn.disabled = !enabled;
    el.waterResetBtn.disabled = !enabled;
    el.sendChatBtn.disabled = !enabled;
    el.pingBtn.disabled = !enabled;
  }

  function setConnectionStatus(state) {
    el.statusDot.className = "dot";
    el.connectionPill.classList.remove("offline");

    if (state === "connected") {
      el.statusDot.classList.add("online");
      el.statusText.textContent = "Connected";
      el.toggleConnBtn.textContent = "Disconnect";
      setControlsEnabled(true);
    } else if (state === "connecting") {
      el.statusText.textContent = "Connecting…";
      el.toggleConnBtn.textContent = "Cancel";
      setControlsEnabled(false);
    } else {
      el.statusDot.classList.add("offline");
      el.connectionPill.classList.add("offline");
      el.statusText.textContent = "Disconnected";
      el.toggleConnBtn.textContent = "Reconnect";
      el.latencyPill.textContent = "RTT: -- ms";
      el.clientCountPill.textContent = "Offline";
      el.presenceBadge.textContent = "offline";
      setControlsEnabled(false);
    }
  }

  function logFrame(direction, type, payload) {
    const li = document.createElement("li");
    li.className = `frame-entry ${direction === "OUT" ? "out" : "in"}`;

    const head = document.createElement("div");
    head.className = "frame-head";

    const dirSpan = document.createElement("span");
    dirSpan.className = `frame-dir ${direction === "OUT" ? "out" : "in"}`;
    dirSpan.textContent = `${direction === "OUT" ? "↑ OUT" : "↓ IN"}  ${type}`;

    const timeSpan = document.createElement("span");
    timeSpan.className = "frame-time";
    timeSpan.textContent = formatTime();

    head.append(dirSpan, timeSpan);

    const body = document.createElement("div");
    body.className = "frame-body";
    body.textContent = JSON.stringify(payload);

    li.append(head, body);
    el.frameLog.prepend(li);

    while (el.frameLog.children.length > 40) {
      el.frameLog.removeChild(el.frameLog.lastChild);
    }
  }

  function sendPacket(type, payload = {}) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      showError("WebSocket is disconnected. Reconnect to send live updates.");
      return;
    }
    const packet = { type, payload };
    socket.send(JSON.stringify(packet));
    logFrame("OUT", type, payload);
  }

  function renderHydration(ml, target, updatedBy) {
    const pct = Math.min(100, Math.round((ml / target) * 100));
    el.hydrationValue.textContent = String(ml);
    el.hydrationTarget.textContent = String(target);
    el.hydrationPercent.textContent = `${pct}%`;
    el.hydrationBar.style.width = `${pct}%`;
    if (updatedBy) {
      el.hydrationUpdatedBy.textContent = updatedBy === "Synced" ? "Synced" : `Updated by ${updatedBy}`;
    }
  }

  function renderMeals(meals, summary) {
    el.mealSummaryBadge.textContent = `${summary.completedCount} / ${summary.totalCount} · ${summary.consumedCalories} kcal`;
    el.mealList.textContent = "";

    meals.forEach((meal) => {
      const li = document.createElement("li");
      li.className = `meal-item${meal.completed ? " done" : ""}`;

      const left = document.createElement("div");
      left.className = "meal-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "meal-checkbox";
      checkbox.checked = Boolean(meal.completed);
      checkbox.setAttribute("aria-label", `Toggle ${meal.label}`);
      checkbox.addEventListener("change", () => {
        sendPacket("meal:toggle", { mealId: meal.id });
      });

      const info = document.createElement("div");
      const label = document.createElement("div");
      label.className = "meal-label";
      label.textContent = `${meal.label} · ${meal.time}`;

      const meta = document.createElement("div");
      meta.className = "meal-meta";
      meta.textContent = meal.item;

      info.append(label, meta);
      left.append(checkbox, info);

      const cal = document.createElement("div");
      cal.className = "meal-cal";
      cal.textContent = `${meal.calories} kcal`;

      li.append(left, cal);
      el.mealList.append(li);
    });
  }

  function appendMessage(msg) {
    const div = document.createElement("div");

    if (msg.kind === "system") {
      div.className = "chat-msg system";
      div.textContent = `${msg.text} (${formatTime(msg.timestamp)})`;
    } else {
      const isSelf = msg.senderId === selfId;
      div.className = `chat-msg ${isSelf ? "self" : "other"}`;

      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.textContent = `${isSelf ? "You" : msg.senderName} · ${msg.senderRole} · ${formatTime(msg.timestamp)}`;

      const text = document.createElement("div");
      text.textContent = msg.text;

      div.append(meta, text);
    }

    el.chatFeed.append(div);
    el.chatFeed.scrollTop = el.chatFeed.scrollHeight;
  }

  function renderPresence(clients) {
    const count = clients.length;
    el.clientCountPill.textContent = `${count} active`;
    el.presenceBadge.textContent = `${count} online`;
    el.presenceList.textContent = "";

    clients.forEach((c) => {
      const li = document.createElement("li");
      li.className = "presence-item";

      const left = document.createElement("div");
      left.className = "presence-left";

      const dot = document.createElement("span");
      dot.className = "dot online";

      const name = document.createElement("span");
      name.textContent = c.id === selfId ? `${c.name} (You)` : c.name;

      left.append(dot, name);

      const role = document.createElement("span");
      role.className = `presence-role${c.role === "Nutritionist" ? " nutritionist" : ""}`;
      role.textContent = c.role;

      li.append(left, role);
      el.presenceList.append(li);
    });
  }

  function renderTyping() {
    const names = Array.from(activeTypers.values());
    if (names.length === 0) {
      el.typingIndicator.innerHTML = "&nbsp;";
    } else if (names.length === 1) {
      el.typingIndicator.textContent = `${names[0]} is typing…`;
    } else {
      el.typingIndicator.textContent = `${names.join(", ")} are typing…`;
    }
  }

  function buildWsUrl() {
    const qs = new URLSearchParams();
    const nm = el.nameInput.value.trim();
    if (nm) qs.set("name", nm);
    qs.set("role", el.roleSelect.value);
    return `${wsBaseUrl}?${qs.toString()}`;
  }

  function connect() {
    clearTimeout(reconnectTimer);
    manualClose = false;
    showError("");
    setConnectionStatus("connecting");

    const wsUrl = buildWsUrl();
    el.endpointTag.textContent = wsUrl;
    socket = new WebSocket(wsUrl);

    socket.addEventListener("open", () => {
      reconnectAttempts = 0;
      setConnectionStatus("connected");
      sendPacket("ping", { clientSentAt: Date.now() });
    });

    socket.addEventListener("message", (event) => {
      let packet;
      try {
        packet = JSON.parse(event.data);
      } catch {
        return;
      }

      const { type, payload } = packet;
      logFrame("IN", type, payload);

      switch (type) {
        case "sync:init": {
          selfId = payload.self.id;
          if (!el.nameInput.value.trim()) {
            el.nameInput.value = payload.self.name;
          }
          el.roleSelect.value = payload.self.role;
          renderHydration(payload.hydrationMl, payload.hydrationTargetMl, "Synced");
          renderMeals(payload.meals, payload.mealSummary);
          el.chatFeed.textContent = "";
          payload.messages.forEach(appendMessage);
          renderPresence(payload.clients);
          break;
        }

        case "presence:update": {
          renderPresence(payload.clients);
          break;
        }

        case "hydration:changed": {
          renderHydration(payload.hydrationMl, payload.hydrationTargetMl, payload.updatedBy);
          break;
        }

        case "meal:changed": {
          renderMeals(payload.meals, payload.mealSummary);
          break;
        }

        case "chat:message": {
          appendMessage(payload);
          if (payload.senderId) {
            activeTypers.delete(payload.senderId);
            renderTyping();
          }
          break;
        }

        case "chat:typing": {
          if (payload.isTyping) {
            activeTypers.set(payload.senderId, payload.senderName);
          } else {
            activeTypers.delete(payload.senderId);
          }
          renderTyping();
          break;
        }

        case "pong": {
          const rtt = Math.max(0, Date.now() - Number(payload.clientSentAt || Date.now()));
          el.latencyPill.textContent = `RTT: ${rtt} ms`;
          break;
        }

        case "error": {
          showError(payload.message || "Server returned a WebSocket error.");
          break;
        }
      }
    });

    socket.addEventListener("close", () => {
      setConnectionStatus("disconnected");
      activeTypers.clear();
      renderTyping();

      if (!manualClose) {
        reconnectAttempts += 1;
        const delay = Math.min(8000, 1000 * reconnectAttempts);
        el.statusText.textContent = `Reconnecting (${Math.round(delay / 1000)}s)…`;
        reconnectTimer = setTimeout(connect, delay);
      }
    });

    socket.addEventListener("error", () => {
      showError("WebSocket connection error. Verify backend server is running on port 5007.");
    });
  }

  // UI Event Bindings
  el.identityForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.nameInput.value.trim();
    if (!name) return;
    sendPacket("client:join", { name, role: el.roleSelect.value });
  });

  el.waterPlusBtn.addEventListener("click", () => {
    sendPacket("hydration:update", { deltaMl: 250 });
  });

  el.waterMinusBtn.addEventListener("click", () => {
    sendPacket("hydration:update", { deltaMl: -250 });
  });

  el.waterResetBtn.addEventListener("click", () => {
    sendPacket("hydration:update", { action: "reset" });
  });

  el.chatInput.addEventListener("input", () => {
    if (!isCurrentlyTyping && el.chatInput.value.trim()) {
      isCurrentlyTyping = true;
      sendPacket("chat:typing", { isTyping: true });
    }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
      if (isCurrentlyTyping) {
        isCurrentlyTyping = false;
        sendPacket("chat:typing", { isTyping: false });
      }
    }, 1200);
  });

  el.chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = el.chatInput.value.trim();
    if (!text) return;
    sendPacket("chat:send", { text });
    el.chatInput.value = "";
    if (isCurrentlyTyping) {
      isCurrentlyTyping = false;
      clearTimeout(typingTimer);
      sendPacket("chat:typing", { isTyping: false });
    }
  });

  document.querySelectorAll(".chip[data-quick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-quick");
      sendPacket("chat:send", { text });
    });
  });

  el.pingBtn.addEventListener("click", () => {
    sendPacket("ping", { clientSentAt: Date.now() });
  });

  el.toggleConnBtn.addEventListener("click", () => {
    if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
      manualClose = true;
      clearTimeout(reconnectTimer);
      socket.close();
    } else {
      connect();
    }
  });

  el.clearFramesBtn.addEventListener("click", () => {
    el.frameLog.textContent = "";
  });

  connect();
})();
