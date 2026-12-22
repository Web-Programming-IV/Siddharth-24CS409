# Experiment 8 – Integrating MongoDB with React for Data Display

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Partially Completed (UI & API integration complete; live Atlas display screenshots pending IP whitelist)

## Aim
To retrieve personalized nutrition, daily meal plan, weekly meal plan, and tracking history data from MongoDB via Express APIs and display them interactively in React components with charts and progress indicators.

## Technologies Used
- React 19
- MongoDB / Mongoose
- Express REST API
- SVG Charts
- Skeleton Loaders
- Print/Copy Support

## Folder Structure
```text
Experiment 8 - Integrating MongoDB with React for Data Display/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── web/src/components/   # Live React data-display components imported by App.jsx
```

## Installation Instructions
```bash
cd "shared/web" && npm install
```

## Execution Steps
1. Whitelist your IP in MongoDB Atlas and start the backend on port 5002.
2. Start the frontend on port 5173 and log in with a completed profile.
3. Open My Diet Plan, Weekly Planner, and Nutrition Analytics to view live MongoDB data.

## Output Screenshots

> **Note:** Live authenticated screenshots of the rendered Dashboard/Diet/Analytics UI require MongoDB Atlas IP whitelisting. No mock data was substituted; genuine data engine output and static verification are included here.

### Verified personalized nutrition & meal JSON data rendered by Experiment 8 components
![Verified personalized nutrition & meal JSON data rendered by Experiment 8 components](./Output/output1.png)

### Lint verification (0 warnings, 0 errors) across DailyDietView, WeeklyPlanView & NutritionView
![Lint verification (0 warnings, 0 errors) across DailyDietView, WeeklyPlanView & NutritionView](./Output/output2.png)


## Result
All MongoDB-integrated React display components (DailyDietView, WeeklyPlanView, NutritionView) are fully implemented, lint-clean, and wired to real backend endpoints. Live browser capture of authenticated data views remains pending MongoDB Atlas IP whitelisting.
