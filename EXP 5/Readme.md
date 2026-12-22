# Experiment 5 – Form Validation and Error Handling in React

**Project:** Smart Diet Planner (NutriPlan)  
**Course:** Web Programming IV  
**Status:** Completed

## Aim
To implement robust client-side form validation, live calculated previews, clear inline error messages, and graceful error/success feedback in React user profile forms.

## Technologies Used
- React 19 Controlled Forms
- JavaScript Validation
- BMI Calculation
- Inline Error UX
- Accessible Alerts

## Folder Structure
```text
Experiment 5 - Form Validation and Error Handling in React/
├── Observation Record.docx
├── Observation Record.pdf
├── Readme.md
├── Source Code/          # Curated source files for this experiment
├── Output/               # Genuine output screenshots & verification logs
└── web/src/              # Live ProfileSetup, ProfileView & profileUtils imported by App.jsx
```

## Installation Instructions
```bash
cd "shared/web"
npm install
```

## Execution Steps
1. Run the frontend dev server via `cd shared/web && npm run dev`.
2. Sign in with a new account to enter the 6-section Profile Setup screen.
3. Submit invalid age/height/weight values to confirm inline error handling.

## Output Screenshots

> **Note:** All validation rules and live BMI calculations were executed directly against profileUtils.js. Authenticated in-browser profile setup screenshots require MongoDB Atlas IP whitelisting.

### Automated verification of profile validation boundary cases and live BMI logic
![Automated verification of profile validation boundary cases and live BMI logic](./Output/output1.png)

### Controlled registration form with inline validation structure
![Controlled registration form with inline validation structure](./Output/output2.png)


## Result
Client-side validation, live BMI preview, multi-section controlled forms, quick allergy toggles, and structured error/success feedback were implemented and verified across all test cases.
