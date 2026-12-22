# Experiment 2 – Building REST APIs with Express.js and MongoDB

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed (MongoDB Atlas IP whitelist required for live DB connection)

## Aim
To design and implement secure RESTful APIs using Node.js, Express.js, and MongoDB (Mongoose) for user profiles, personalized nutrition calculations, meal planning, hydration/meal tracking, and grocery lists.

## Technologies Used
- Node.js
- Express.js 5
- MongoDB Atlas
- Mongoose 8
- REST API
- dotenv
- CORS

## Folder Structure
```text
Experiment 2 - Building REST APIs with Express.js and MongoDB/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── backend/              # Live Node.js/Express API (no .env or node_modules committed)
```

## Installation Instructions
```bash
cd "Experiment 2 - Building REST APIs with Express.js and MongoDB/backend"
npm install
cp .env.example .env   # Fill in MONGODB_URI and JWT_SECRET
```

## Execution Steps
1. Ensure your current IP is whitelisted in MongoDB Atlas Network Access.
2. Set `MONGODB_URI`, `JWT_SECRET`, and `PORT=5002` in `backend/.env`.
3. Run `npm run dev` (or `npm start`) inside `backend/`.

## Output Screenshots

> **Note:** Live MongoDB Atlas connection from this machine returned MongooseServerSelectionError because the current IP address is not yet whitelisted in Atlas Network Access. All backend modules, syntax checks, nutrition/meal engines, and Express 5 HTTP route guards were executed and verified locally.

### Backend npm scripts, syntax check, and modular directory structure
![Backend npm scripts, syntax check, and modular directory structure](./Output/output1.png)

### Live execution of nutrition calculator, meal scaling, and allergy substitution engine
![Live execution of nutrition calculator, meal scaling, and allergy substitution engine](./Output/output2.png)

### Express 5 REST route HTTP status and JWT auth guard verification
![Express 5 REST route HTTP status and JWT auth guard verification](./Output/output3.png)


## Result
The complete Express.js 5 and Mongoose backend REST API was implemented and verified locally. All 14 backend JavaScript files passed syntax validation, routes mounted cleanly, protected routes enforced HTTP 401 guards, and the nutrition/meal substitution engine produced accurate calorie-scaled plans.
