# Experiment 4 – User Authentication with JWT

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed (Live DB signup/login requires Atlas IP whitelist)

## Aim
To implement secure user registration, login, password hashing, JWT token generation, session persistence, and protected route enforcement across the React frontend and Express backend.

## Technologies Used
- JWT (jsonwebtoken)
- bcryptjs
- React 19
- Express Middleware
- localStorage Session
- Protected Routes

## Folder Structure
```text
Experiment 4 - User Authentication with JWT/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── web/src/AuthFlow.jsx  # Live authentication component imported by App.jsx
```

## Installation Instructions
```bash
cd "shared/web" && npm install
# Backend auth deps are installed in Experiment 2/backend
```

## Execution Steps
1. Start the backend (`npm run dev` in `Experiment 2/.../backend`).
2. Start the frontend (`npm run dev` in `shared/web`).
3. Visit `http://localhost:5173/register` and `http://localhost:5173/login`.

## Output Screenshots

> **Note:** UI screens and HTTP 401 route guards are live-verified. End-to-end live signup/login writes to MongoDB Atlas require whitelisting the current IP address in Atlas Network Access.

### NutriPlan split-screen Login UI (1440×900)
![NutriPlan split-screen Login UI (1440×900)](./Output/output1.png)

### NutriPlan Registration UI with Confirm Password and visibility toggles
![NutriPlan Registration UI with Confirm Password and visibility toggles](./Output/output2.png)

### Mobile-responsive Login screen (390×844)
![Mobile-responsive Login screen (390×844)](./Output/output3.png)

### JWT auth middleware returning HTTP 401 on unauthenticated protected routes
![JWT auth middleware returning HTTP 401 on unauthenticated protected routes](./Output/output4.png)


## Result
Complete JWT authentication with bcrypt hashing, split-screen Login/Register UI, password visibility toggles, confirm password validation, and HTTP 401 route guards was implemented and verified.
