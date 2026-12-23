# Experiment 7 – Real-Time Web Application using WebSockets

**Project:** Smart Diet Planner (NutriPlan) — Standalone Live Sync Hub  
**Course:** 24CS409 — Web Programming IV  
**Status:** Completed & Verified (Two Concurrent Browser Sessions)

## Aim
To design, implement, and test a standalone real-time web application using WebSockets (RFC 6455) with a Node.js/Express backend and browser frontend demonstrating persistent, full-duplex bidirectional communication across multiple simultaneous client sessions.

> **Isolation Note:** This experiment is intentionally standalone inside `EXP 7/Source Code/`. The main Smart Diet Planner web app, mobile app, main backend, and Experiments 1–6 & 8–10 were not modified. No `.env` files, credentials, or `node_modules/` directories are committed.

## Technologies Used
- **Backend:** Node.js (v26.14.0 verified; v18+ supported), Express (`4.21.2`), CORS (`2.8.5`), `ws` (`8.18.1`)
- **Protocol:** WebSockets (RFC 6455) over `ws://localhost:5007/ws`
- **Frontend:** HTML5, CSS3, ES JavaScript with native browser `WebSocket` API
- **Testing:** Automated two-client WebSocket integration test + two live Google Chrome browser sessions

## Folder Structure
```text
EXP 7/
├── Observation Record.docx     # Formatted record (Aim, 5-step Algorithm, Program, Output, Result)
├── Observation Record.pdf      # Print-ready PDF matching the DOCX with genuine screenshots
├── Readme.md                   # Experiment documentation & execution instructions
├── Source Code/
│   ├── SOURCE_INDEX.txt
│   ├── backend/
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   └── server.js           # Express HTTP + WebSocket (ws) server on port 5007
│   └── frontend/
│       ├── index.html          # NutriPlan Live Sync Hub UI
│       ├── styles.css          # Responsive NutriPlan-themed styling
│       ├── app.js              # Native WebSocket client & live frame inspector
│       └── favicon.svg
└── Output/
    ├── output1.png             # Session 1 (Siddharth · Member) with live typing indicator & frames
    ├── output2.png             # Session 2 (Coach Maya · Nutritionist) synced live
    ├── output3.png             # Side-by-side dual live WebSocket browser sessions
    └── output4.png             # Disconnect & reconnect state handling
```

## Real-Time WebSocket Features
- **Live Hydration Sync:** `+250 ml`, `-250 ml`, and `Reset` actions broadcast instantly to every open session (`hydration:changed`).
- **Daily Meal Check-Ins:** Toggling any of the 5 NutriPlan meals syncs completion count and calorie totals live (`meal:changed`).
- **Bidirectional Chat & Typing Indicators:** Full-duplex messaging with role badges (`Member`, `Nutritionist`), system join/leave events, and live `"is typing…"` indicators (`chat:send`, `chat:typing`).
- **Presence Registry:** Live list of connected sessions updated immediately on join, rename, or disconnect (`presence:update`).
- **Heartbeat & RTT Measurement:** Application `ping` / `pong` frames display round-trip latency in milliseconds plus periodic 30-second server ping/pong checks for stale sockets.
- **WebSocket Frame Inspector:** Displays live outgoing (`↑ OUT`) and incoming (`↓ IN`) JSON frames directly in the UI.
- **Auto-Reconnect & Manual Toggle:** Exponential backoff reconnection on unexpected drops plus manual `Disconnect` / `Reconnect` control.

## Installation & Execution Instructions

### 1. Install backend dependencies
```bash
cd "EXP 7/Source Code/backend"
npm install
```

### 2. Start the server
```bash
npm start
```
The server starts on:
- Web UI: `http://localhost:5007`
- REST Health Check: `http://localhost:5007/api/health`
- State Snapshot: `http://localhost:5007/api/state`
- WebSocket Endpoint: `ws://localhost:5007/ws`

### 3. Test with two browser sessions
Open two browser tabs or windows side by side:
1. Session 1: `http://localhost:5007/?name=Siddharth&role=Member`
2. Session 2: `http://localhost:5007/?name=Coach+Maya&role=Nutritionist`

Interact in either tab (click `+250 ml Glass`, toggle meals, type/send chat messages, click `Ping`, or click `Disconnect` / `Reconnect`) and observe real-time bidirectional synchronization in the other session without refreshing.

## Verification & Testing Summary

| Test Case | Result |
|-----------|--------|
| `GET /api/health` REST check (`protocol: "ws"`) | PASS |
| Dual-session presence sync (`2 active`) | PASS |
| Hydration sync (`1000 ml -> 1500 ml -> 1750 ml`) | PASS |
| Meal check-in sync (`Lunch` checked → `3 / 5 · 1240 kcal`) | PASS |
| Live typing indicator (Session B → Session A only) | PASS |
| Bidirectional chat messages (A ↔ B) | PASS |
| Ping / Pong RTT measurement (`1–16 ms` in Chrome) | PASS |
| Malformed JSON frame error handling | PASS |
| Disconnect & reconnect presence recovery | PASS |

## Output Screenshots

### Session 1 (Siddharth · Member) — Live Sync, Typing Indicator & Frame Inspector
![Session 1 Siddharth Member](./Output/output1.png)

### Session 2 (Coach Maya · Nutritionist) — Synchronized State & Outgoing Frames
![Session 2 Coach Maya Nutritionist](./Output/output2.png)

### Side-by-Side Dual Live Browser Sessions
![Side-by-Side Dual Live Sessions](./Output/output3.png)

### Disconnect & Reconnect State Handling
![Disconnect and Reconnect State](./Output/output4.png)

## Result
A standalone real-time WebSocket application (NutriPlan Live Sync Hub) was successfully implemented using Node.js, Express, `ws`, and the native browser WebSocket API, and verified live with two concurrent Google Chrome sessions demonstrating instantaneous bidirectional communication, presence updates, typing indicators, RTT measurement, error handling, and disconnect/reconnect recovery.
