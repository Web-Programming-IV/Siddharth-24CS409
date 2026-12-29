# Experiment 7 – Real-Time Web Application using WebSockets

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed (Verified live with Express 5, Socket.IO, React 19, Vite 8 & MongoDB Atlas)

## Aim
To implement genuine real-time bidirectional synchronization in the NutriPlan web application using **Socket.IO** attached to the existing Express.js HTTP server, so meal completions, hydration updates, weight logs, grocery changes, and profile updates persist to MongoDB Atlas and broadcast instantly across all authenticated browser sessions of the same user.

## Technologies Used
- Socket.IO (Server) & Socket.IO Client
- Node.js `http.createServer` + Express.js 5
- JWT WebSocket Handshake Authentication
- React 19 Custom Hook (`useRealtimeSync`)
- MongoDB Atlas & Mongoose 8
- CORS configured for Vite (`http://localhost:5173`)

## Folder Structure
```text
Experiment 7 - Real-Time Web Application using WebSockets/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/
│   ├── SOURCE_INDEX.txt
│   ├── socket.js                  # Curated copy of backend Socket.IO server module
│   ├── useRealtimeSync.js         # Curated copy of React Socket.IO client hook
│   └── RealtimeStatusBar.jsx      # Curated copy of live status pill, popover & feed card
├── Output/
│   ├── output1.png                # Live WebSocket connection status & popover
│   ├── output2.png                # Real-time meal completion update
│   ├── output3.png                # Real-time water tracker & Live Sync Activity feed
│   └── output4.png                # Two synchronized browser sessions (no reload)
└── web/src/
    ├── useRealtimeSync.js         # Live hook imported by App.jsx
    └── RealtimeStatusBar.jsx      # Live UI components imported by App.jsx
```

## Files Implemented / Updated
- **New Backend Module:** `Experiment 2 - Building REST APIs with Express.js and MongoDB/backend/socket.js`
- **Updated Backend Files:** `server.js`, `routes/trackerRoutes.js`, `routes/groceryRoutes.js`, `routes/profileRoutes.js`, `package.json`
- **New Frontend Files:** `web/src/useRealtimeSync.js`, `web/src/RealtimeStatusBar.jsx`
- **Updated Frontend Files:** `Experiment 3 - Building the Frontend with React/web/src/App.jsx`, `App.css`, `shared/web/vite.config.js`, `shared/web/package.json`

## How It Works
1. Express is wrapped inside Node's `http.createServer(app)` and `initSocket(server, allowedOrigins)` attaches Socket.IO on port `5002`.
2. Socket.IO middleware (`io.use`) validates the user's JWT from `socket.handshake.auth.token` (or `Authorization: Bearer ...`) and rejects unauthenticated or invalid tokens.
3. Authenticated sockets join a private per-user room (`user:<userId>`), receive `connection:ready`, and emit `presence:update` to update active tab counts.
4. After each MongoDB write succeeds, existing REST routes emit real-time events strictly to `user:<userId>`:
   - `tracker:mealToggled` (`POST /api/tracker/meals/toggle`)
   - `tracker:waterUpdated` (`POST /api/tracker/water`)
   - `tracker:weightLogged` (`POST /api/tracker/weight`)
   - `grocery:updated` (`POST /api/grocery/toggle`, `/custom`, `DELETE /custom/:itemId`, `/reset`)
   - `profile:updated` (`PUT /api/profile`)
5. React's `useRealtimeSync` hook updates state immediately without page reload, maintains a live event feed, handles automatic reconnection, and provides a manual `sync:request` → `sync:ack` heartbeat ping.

## API & Health Endpoints Involved
- `GET /api/health` (returns MongoDB connection state + live `websocket` stats)
- `POST /api/tracker/meals/toggle`
- `POST /api/tracker/water`
- `POST /api/tracker/weight`
- `POST /api/grocery/toggle`, `POST /api/grocery/custom`, `DELETE /api/grocery/custom/:itemId`, `POST /api/grocery/reset`
- `PUT /api/profile`

## How to Run & Test
1. Start the Express + Socket.IO backend (with `.env` containing `MONGODB_URI`, `JWT_SECRET`, `PORT=5002`):
   ```bash
   cd "Experiment 2 - Building REST APIs with Express.js and MongoDB/backend"
   npm start
   ```
2. Start the Vite frontend on port `5173`:
   ```bash
   cd "shared/web"
   npm run dev
   ```
3. Open `http://localhost:5173` in two browser tabs, log in to the same account, and confirm both show **`2 tabs synced`**.
4. Log a meal or add water in Tab 1 — confirm Tab 2 updates immediately without reloading and displays a live sync toast notification.
5. Reload Tab 1 to confirm changes persist from MongoDB Atlas.

## Verification Summary (Live Test Results)
- **26/26 automated API + Socket.IO assertions passed**, including:
  - Unauthenticated & invalid-JWT socket rejection.
  - Multi-session presence (`activeSessions: 2`), disconnect (`1`), and reconnect (`2`).
  - Live broadcast of meal, water, grocery, and profile updates to both sessions.
  - Complete WebSocket & REST user isolation (`0` events leaked to User B).
  - Reload persistence verified in both API and browser.
  - Browser runtime check: **0 console errors**, **0 failed API requests**.

## Output Screenshots

### 1. Live WebSocket connection status and Socket.IO popover
![Live WebSocket connection status and Socket.IO popover](./Output/output1.png)

### 2. Real-time meal completion update
![Real-time meal completion update](./Output/output2.png)

### 3. Real-time water tracker update and Live Sync Activity feed
![Real-time water tracker update and Live Sync Activity feed](./Output/output3.png)

### 4. Two concurrent browser sessions synchronized without page reload
![Two concurrent browser sessions synchronized without page reload](./Output/output4.png)

## Result
Real-time WebSocket synchronization using Socket.IO is fully integrated into the live NutriPlan application with JWT room isolation, MongoDB Atlas persistence, multi-tab synchronization, disconnect/reconnect recovery, zero console errors, and zero failed API requests.
