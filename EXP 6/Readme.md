# Experiment 6 – Connecting Frontend with Backend

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed (Live end-to-end DB calls require Atlas IP whitelist)

## Aim
To connect the React frontend to the Express.js REST API using a centralized Fetch API service layer supporting JWT Bearer authorization, error handling, and CORS.

## Technologies Used
- Fetch API
- Async/Await
- JWT Bearer Headers
- CORS
- REST Integration
- Vite Env Vars

## Folder Structure
```text
Experiment 6 - Connecting Frontend with Backend/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── web/src/api.js        # Live HTTP client imported across React components
```

## Installation Instructions
```bash
cd "shared/web" && npm install
cd "../../Experiment 2 - Building REST APIs with Express.js and MongoDB/backend" && npm install
```

## Execution Steps
1. Start backend on `http://localhost:5002` via `npm run dev`.
2. Start frontend on `http://localhost:5173` via `npm run dev`.
3. Verify `GET /api/health` responds with `200 OK` and frontend calls succeed.

## Output Screenshots

> **Note:** Frontend API configuration points to http://localhost:5002/api matching backend PORT=5002. Full authenticated round-trip testing against Atlas requires whitelisting the current IP address.

### Verified backend REST endpoints and HTTP status responses consumed by api.js
![Verified backend REST endpoints and HTTP status responses consumed by api.js](./Output/output1.png)

### Static analysis check (oxlint) confirming 0 errors and 0 warnings across frontend API/UI files
![Static analysis check (oxlint) confirming 0 errors and 0 warnings across frontend API/UI files](./Output/output2.png)


## Result
A centralized, error-resilient Fetch API service layer cleanly connects the React frontend to all Express REST endpoints with Bearer JWT authentication, environment-based URL configuration, and zero lint errors.
