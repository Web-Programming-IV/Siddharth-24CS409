# Experiment 8 – Integrating MongoDB with React for Data Display

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed (Verified live against MongoDB Atlas with genuine browser screenshots)

## Aim
To retrieve authenticated user profile, daily meal plan, weekly meal plan, nutrition analytics, hydration tracking, and grocery list records from **MongoDB Atlas** through Express REST APIs and display them dynamically in React with loading indicators, error handling, empty-state handling, and interactive SVG charts.

## Technologies Used
- React 19 (Hooks: `useState`, `useEffect`, `useCallback`)
- MongoDB Atlas & Mongoose 8 (`User`, `DailyLog`, `GroceryState` models)
- Express.js 5 REST API with JWT Bearer authentication
- Fetch API service layer (`Experiment 6/.../web/src/api.js`)
- Custom SVG Data Visualizations (`MacroDonutChart`, `BarTrendChart`, `HydrationRing`, `BmiGauge`, `LineTrendChart`)
- Skeleton Loaders, Error Banners with Retry & Empty-State Guards

## Folder Structure
```text
Experiment 8 - Integrating MongoDB with React for Data Display/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/
│   ├── SOURCE_INDEX.txt
│   └── components/                # Curated copies of data-display components
├── Output/
│   ├── output1.png                # Authenticated MongoDB user profile view
│   ├── output2.png                # Database-driven daily meal plan view
│   ├── output3.png                # Nutrition analytics & macro distribution view
│   └── output4.png                # MongoDB water tracker & 7-day consistency chart
└── web/src/components/
    ├── DailyDietView.jsx          # Live daily meal plan display
    ├── WeeklyPlanView.jsx         # Live 7-day weekly meal planner display
    └── NutritionView.jsx          # Live metabolic KPIs, BMI & MongoDB history charts
```

## MongoDB Collections & API Endpoints Used
| Collection / Model | Endpoint | Method | Purpose |
|--------------------|----------|--------|---------|
| `users` (`User`) | `/api/profile` | `GET` / `PUT` | Retrieve & update authenticated user profile |
| `users` (`User`) | `/api/diet/generate` | `POST` | Compute BMR, TDEE, BMI, target calories, macros & water goal |
| `users` (`User`) | `/api/meals/generate` | `GET` | Generate personalized daily meal plan scaled to calorie target |
| `users` (`User`) | `/api/weekly-meals/generate` | `GET` | Generate 7-day weekly meal plan with calorie distribution |
| `dailylogs` (`DailyLog`) | `/api/tracker/today` | `GET` | Retrieve today's persisted meals, macros & water entries |
| `dailylogs` (`DailyLog`) | `/api/tracker/history?days=7\|30` | `GET` | Retrieve multi-day hydration, calorie, weight & streak trends |
| `grocerystates` (`GroceryState`) | `/api/grocery/generate` | `GET` | Retrieve personalized grocery list, custom items & checked state |

All protected requests pass `Authorization: Bearer <JWT>` and isolate data strictly by `req.userId`.

## React Components Integrated
- `Experiment 8/.../web/src/components/DailyDietView.jsx`
- `Experiment 8/.../web/src/components/WeeklyPlanView.jsx`
- `Experiment 8/.../web/src/components/NutritionView.jsx`
- `Experiment 5/.../web/src/components/ProfileView.jsx` (reused for profile display)
- `Experiment 3/.../web/src/components/WaterTrackerView.jsx` (enhanced with loading skeletons & error/retry guard)
- `Experiment 3/.../web/src/components/GroceryListView.jsx` (enhanced with loading skeletons & error/retry guard)
- `Experiment 3/.../web/src/App.jsx` (wires `Promise.all` fetch, `trackerError`/`groceryError`, empty/error states & refresh)

## How to Run & Test
1. Start the Express backend connected to MongoDB Atlas:
   ```bash
   cd "Experiment 2 - Building REST APIs with Express.js and MongoDB/backend"
   npm start
   ```
2. Start the Vite frontend:
   ```bash
   cd "shared/web"
   npm run dev
   ```
3. Open `http://localhost:5173`, log in with a valid account, and inspect **My Profile**, **My Diet Plan**, **Weekly Planner**, **Nutrition Analytics**, **Water Tracker**, and **Grocery List**.
4. Update a meal or water entry, reload the browser, and verify MongoDB Atlas persisted values render correctly.

## Verification Summary (Live Atlas Test)
- All 7 read/compute endpoints returned `200 OK` against live MongoDB Atlas.
- Empty database state verified for a newly registered user (`waterMl: 0`, `completedMeals: []`).
- Cross-user isolation verified: User B cannot view User A's profile, meals, or hydration logs.
- Browser reload verified persisted MongoDB values re-render cleanly.
- Browser runtime check: **0 console errors**, **0 failed API requests**.
- `oxlint`: **0 warnings, 0 errors** across EXP 8 components.

## Output Screenshots

### 1. Authenticated user's MongoDB profile (`My Profile`)
![Authenticated user's MongoDB profile](./Output/output1.png)

### 2. Database-driven daily meal plan (`My Diet Plan`)
![Database-driven daily meal plan](./Output/output2.png)

### 3. Nutrition analytics retrieved from Express + MongoDB (`Nutrition Analytics`)
![Nutrition analytics retrieved from Express + MongoDB](./Output/output3.png)

### 4. Persisted water tracking & 7-day consistency chart (`Water Tracker`)
![Persisted water tracking & 7-day consistency chart](./Output/output4.png)

## Result
MongoDB Atlas data is dynamically retrieved through authenticated Express REST APIs and rendered across NutriPlan's React views with loading skeletons, error handling, empty-state guards, live reload persistence, zero console errors, and verified per-user isolation.
