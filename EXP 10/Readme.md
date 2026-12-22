# Experiment 10 – Deployment of MERN Application on Cloud

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Partially Completed (Production build verified; live cloud URL pending deployment)

## Aim
To prepare, build, and verify the production bundle of the Smart Diet Planner frontend using Vite and configure environment-driven backend deployment readiness for cloud hosting.

## Technologies Used
- Vite Production Build
- Asset Bundling & Minification
- Environment Variables
- CORS Configuration
- Cloud Readiness

## Folder Structure
```text
Experiment 10 - Deployment of MERN Application on Cloud/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── web/dist/             # Verified Vite production build output
```

## Installation Instructions
```bash
cd "shared/web"
npm install && npm run build
```

## Execution Steps
1. Run `cd shared/web && npm run build` to produce `Experiment 10/.../web/dist/`.
2. Deploy `Experiment 2/.../backend` to Render/Railway with `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` env vars.
3. Deploy `Experiment 10/.../web/dist` (or connect repo with root `shared/web`) to Vercel/Netlify with `VITE_API_URL` pointing to the deployed API.

## Output Screenshots

> **Note:** Production build and environment-driven cloud readiness are verified locally. Publishing to a live public cloud URL (e.g., Render/Vercel) has not yet been performed and is intentionally left unfabricated.

### Actual Vite production build output and verified dist/ artifacts
![Actual Vite production build output and verified dist/ artifacts](./Output/output1.png)

### Verified Smart Diet Planner frontend interface ready for cloud hosting
![Verified Smart Diet Planner frontend interface ready for cloud hosting](./Output/output2.png)


## Result
The production frontend bundle compiled cleanly in 117 ms with gzip-optimized JS/CSS assets and bundled images. Cloud environment templates and CORS configuration are verified and ready; live cloud hosting URL deployment remains a pending final step.
