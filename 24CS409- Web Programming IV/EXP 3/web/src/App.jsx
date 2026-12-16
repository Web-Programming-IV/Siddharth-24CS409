import { getProfile, getDietPlan, getWeeklyMealPlan, getNutritionPlan } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import AuthFlow from "../../../Experiment 4 - User Authentication with JWT/web/src/AuthFlow";
import ProfileSetup from "../../../Experiment 5 - Form Validation and Error Handling in React/web/src/ProfileSetup";
import ProfileView from "../../../Experiment 5 - Form Validation and Error Handling in React/web/src/components/ProfileView";
import NutritionView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/NutritionView";
import DailyDietView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/DailyDietView";
import WeeklyPlanView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/WeeklyPlanView";
import WaterTrackerView from "./components/WaterTrackerView";
import GroceryListView from "./components/GroceryListView";
import { generateGroceryList } from "./groceryData";
import { useState, useEffect } from "react";
import "./App.css";

const MEAL_ICONS = {
  Breakfast: "🥣",
  "Mid-Morning Snack": "🍎",
  Lunch: "🍛",
  "Evening Snack": "🥗",
  Dinner: "🥘",
};

const navItems = [
  ["▦", "Dashboard"],
  ["♧", "My Diet Plan"],
  ["▤", "Weekly Plan"],
  ["◉", "Nutrition"],
  ["◷", "Water Tracker"],
  ["🛒", "Grocery List"],
];

function getUserStorageKey(user) {
  return user?.id || user?.email || "guest";
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function readStoredNumber(key, fallback) {
  const raw = localStorage.getItem(key);
  const parsed = raw !== null ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function readStoredArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const [currentUser, setCurrentUser] = useState(
    () => JSON.parse(localStorage.getItem("user") || "null")
  );

  const [profileComplete, setProfileComplete] = useState(
    () => localStorage.getItem("profileComplete") === "true"
  );

  const [showWelcome, setShowWelcome] = useState(false);
  const [active, setActive] = useState("Dashboard");

  const [todayKey] = useState(() => getTodayKey());
  const [formattedDate] = useState(() =>
    new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "2-digit",
      year: "numeric",
    })
  );

  const initialUserKey = getUserStorageKey(currentUser);

  const [waterMl, setWaterMl] = useState(() =>
    readStoredNumber(`nutriplan_water_${initialUserKey}_${todayKey}`, 0)
  );
  const [purchasedItems, setPurchasedItems] = useState(() =>
    readStoredArray(`nutriplan_grocery_${initialUserKey}`)
  );
  const [completedMeals, setCompletedMeals] = useState(() =>
    readStoredArray(`nutriplan_meals_${initialUserKey}_${todayKey}`)
  );

  const [profileData, setProfileData] = useState(null);
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [dietPlan, setDietPlan] = useState(null);
  const [weeklyPlan, setWeeklyPlan] = useState(null);
  const [nutritionError, setNutritionError] = useState("");
  const [dietPlanError, setDietPlanError] = useState("");
  const [weeklyPlanError, setWeeklyPlanError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!currentUser || !token) return;

    let cancelled = false;

    getProfile(token)
      .then((result) => {
        if (!cancelled && result.success) {
          setProfileData(result.user);
        }
      })
      .catch(() => {});

    if (!profileComplete) {
      return () => {
        cancelled = true;
      };
    }

    Promise.all([getNutritionPlan(token), getDietPlan(token), getWeeklyMealPlan(token)])
      .then(([nutritionResult, dietResult, weeklyResult]) => {
        if (cancelled) return;

        if (nutritionResult.success) {
          setNutritionPlan(nutritionResult.nutrition);
          setNutritionError("");
        } else {
          setNutritionError(nutritionResult.message || "Could not load nutrition targets.");
        }

        if (dietResult.success) {
          setDietPlan(dietResult);
          setDietPlanError("");
        } else {
          setDietPlanError(dietResult.message || "Could not load your diet plan.");
        }

        if (weeklyResult.success) {
          setWeeklyPlan(weeklyResult);
          setWeeklyPlanError("");
        } else {
          setWeeklyPlanError(weeklyResult.message || "Could not load your weekly meal plan.");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNutritionError("Unable to connect to the server to calculate nutrition targets.");
          setDietPlanError("Unable to connect to the server to load your diet plan.");
          setWeeklyPlanError("Unable to connect to the server to load your weekly meal plan.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser, profileComplete, refreshTick]);

  const userKey = getUserStorageKey(currentUser);

  const updateWaterMl = (nextValue) => {
    const safeValue = Math.max(0, nextValue);
    setWaterMl(safeValue);
    localStorage.setItem(`nutriplan_water_${userKey}_${todayKey}`, String(safeValue));
  };

  const toggleGrocery = (itemName) => {
    setPurchasedItems((old) => {
      const next = old.includes(itemName)
        ? old.filter((x) => x !== itemName)
        : [...old, itemName];
      localStorage.setItem(`nutriplan_grocery_${userKey}`, JSON.stringify(next));
      return next;
    });
  };

  const resetGroceries = () => {
    setPurchasedItems([]);
    localStorage.setItem(`nutriplan_grocery_${userKey}`, JSON.stringify([]));
  };

  const toggleMealDone = (mealName) => {
    setCompletedMeals((old) => {
      const next = old.includes(mealName)
        ? old.filter((x) => x !== mealName)
        : [...old, mealName];
      localStorage.setItem(`nutriplan_meals_${userKey}_${todayKey}`, JSON.stringify(next));
      return next;
    });
  };

if (!currentUser) {
  return (
  <AuthFlow
    onLogin={(user, hasProfile) => {
      const nextKey = getUserStorageKey(user);
      setWaterMl(readStoredNumber(`nutriplan_water_${nextKey}_${todayKey}`, 0));
      setPurchasedItems(readStoredArray(`nutriplan_grocery_${nextKey}`));
      setCompletedMeals(readStoredArray(`nutriplan_meals_${nextKey}_${todayKey}`));
      setCurrentUser(user);
      setProfileComplete(hasProfile);
    }}
  />
);
}
if (!profileComplete) {
  return (
    <ProfileSetup
      currentUser={currentUser}
      onComplete={(updatedUser) => {
        if (updatedUser?.name) {
          setCurrentUser((prev) => ({ ...prev, name: updatedUser.name }));
        }
        setProfileComplete(true);
        setShowWelcome(true);
      }}
    />
  );
}

if (showWelcome) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome to NutriPlan! 🌿</h1>
        <h2>Hello, {currentUser.name}!</h2>
        <p>Your personalized nutrition journey starts here.</p>
        <button onClick={() => setShowWelcome(false)}>
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

  const displayName = profileData?.name || currentUser.name;
  const dietaryPreference = profileData?.dietaryPreference || dietPlan?.dietaryPreference || "Vegetarian";
  const groceries = generateGroceryList(dietaryPreference);
  const dashboardGroceries = groceries.slice(0, 6);

  const waterTargetMl = nutritionPlan?.waterLitres
    ? Math.round(nutritionPlan.waterLitres * 1000)
    : profileData?.weight
      ? Math.round(Math.min(Math.max(profileData.weight * 35, 1500), 4000))
      : 2000;
  const totalGlasses = Math.max(1, Math.round(waterTargetMl / 250));
  const filledGlasses = Math.min(Math.floor(waterMl / 250), totalGlasses);
  const waterPct = Math.min(Math.round((waterMl / Math.max(waterTargetMl, 1)) * 100), 100);

  const dailyMeals = dietPlan?.meals || [];
  const loggedMeals = dailyMeals.filter((meal) => completedMeals.includes(meal.meal));
  const consumedCalories = loggedMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
  const consumedProtein = loggedMeals.reduce((sum, meal) => sum + (meal.protein || 0), 0);
  const targetCalories = nutritionPlan?.targetCalories || dietPlan?.dailyCalories || 2000;
  const targetProtein = nutritionPlan?.proteinGrams || 80;
  const caloriePct = Math.min(Math.round((consumedCalories / Math.max(targetCalories, 1)) * 100), 100);
  const proteinPct = Math.min(Math.round((consumedProtein / Math.max(targetProtein, 1)) * 100), 100);
  const mealsPct = dailyMeals.length ? Math.round((loggedMeals.length / dailyMeals.length) * 100) : 0;

  const weeklyDays = weeklyPlan?.weeklyPlan || [];
  const maxWeeklyCalories = Math.max(
    targetCalories,
    ...weeklyDays.map((d) => d.summary?.calories || 0),
    1
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <div>
            <h2>NutriPlan</h2>
            <span>SMART DIET PLANNER</span>
          </div>
        </div>

        <div className="menu-label">MENU</div>
        <nav>
          {navItems.map(([icon, label]) => (
            <button
              key={label}
              className={`nav-item ${active === label ? "selected" : ""}`}
              onClick={() => setActive(label)}
            >
              <span>{icon}</span>{label}
              {label === "Grocery List" && <small>{groceries.length}</small>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="tip">
            <span>🌱</span>
            <h4>Small steps, big changes!</h4>
            <p>Consistency is the secret to a healthier you.</p>
          </div>
          <div className="profile" onClick={() => setActive("My Profile")} style={{ cursor: "pointer" }}>
            <div className="avatar">{(displayName || "U").charAt(0).toUpperCase()}</div>
            <div><strong>{displayName}</strong><span>My Profile</span></div>
            <span className="dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / {active}</div>
            <h2>{active}</h2>
          </div>
          <div className="top-actions">
            <button
              className="secondary-btn"
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
            >
              Logout
            </button>
            <button
              className="icon-button"
              aria-label="Nutrition Overview"
              title="Nutrition Overview"
              onClick={() => setActive("Nutrition")}
            >
              ♧
            </button>
            <div className="date">📅 {formattedDate}</div>
          </div>
        </header>

{active === "Dashboard" ? (
  <>
        <section className="welcome">
          <div>
            <span className="eyebrow">YOUR HEALTH JOURNEY</span>
            <h1>Hello, {displayName}! 👋</h1>
            <p>
              {profileData?.goal
                ? `${profileData.goal} plan • ${dietaryPreference} diet • BMI ${nutritionPlan?.bmi ?? "—"}`
                : "Every healthy choice brings you one step closer to your goals."}
            </p>
          </div>
          <div className="welcome-art">🌿</div>
        </section>

        <section className="section-heading">
          <div><h3>Today&apos;s Overview</h3><p>Check off meals and log water as you go through your day.</p></div>
          <span className="live-label">● DAILY TRACKING</span>
        </section>

        <section className="stats">
          <article className="stat-card">
            <div className="stat-top"><span>Calories logged</span><span className="stat-icon orange">🔥</span></div>
            <h2>{consumedCalories.toLocaleString()} <small>kcal</small></h2>
            <div className="progress"><span style={{ width: `${caloriePct}%` }} /></div>
            <p>Goal: {targetCalories.toLocaleString()} kcal <b>{caloriePct}%</b></p>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Protein intake</span><span className="stat-icon purple">💪</span></div>
            <h2>{consumedProtein} <small>g</small></h2>
            <div className="progress purple-progress"><span style={{ width: `${proteinPct}%` }} /></div>
            <p>Goal: {targetProtein} g <b>{proteinPct}%</b></p>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Water intake</span><span className="stat-icon blue">💧</span></div>
            <h2>{waterMl} <small>ml</small></h2>
            <div className="progress blue-progress"><span style={{ width: `${waterPct}%` }} /></div>
            <p>Goal: {waterTargetMl.toLocaleString()} ml <b>{waterPct}%</b></p>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Today&apos;s meals</span><span className="stat-icon green">🥗</span></div>
            <h2>{loggedMeals.length} <small>/ {dailyMeals.length || 5}</small></h2>
            <div className="progress"><span style={{ width: `${mealsPct}%` }} /></div>
            <p>{Math.max((dailyMeals.length || 5) - loggedMeals.length, 0)} meals remaining <b>{mealsPct}%</b></p>
          </article>
        </section>

        <div className="content-grid">
          <section className="panel meals-panel">
            <div className="panel-heading">
              <div><h3>Today&apos;s Meal Plan</h3><p>Click a meal to mark it completed</p></div>
              <button className="text-button" onClick={() => setActive("My Diet Plan")}>View all →</button>
            </div>
            <div className="meal-list">
              {dailyMeals.length === 0 ? (
                <p className="muted-note">{dietPlanError || "Loading your personalized meals..."}</p>
              ) : (
                dailyMeals.map((meal) => {
                  const isDone = completedMeals.includes(meal.meal);
                  return (
                    <button
                      type="button"
                      className="meal meal-toggle-row"
                      key={meal.meal}
                      onClick={() => toggleMealDone(meal.meal)}
                    >
                      <div className="meal-icon">{MEAL_ICONS[meal.meal] || "🍽️"}</div>
                      <div className="meal-info">
                        <strong>{meal.meal}</strong>
                        <span>{meal.dish || meal.foods?.join(", ")}</span>
                        <small>{meal.time}</small>
                      </div>
                      <div className="meal-nutrition">
                        <strong>{meal.calories} kcal</strong>
                        <span>{meal.protein}g protein</span>
                      </div>
                      <span className={`meal-status ${isDone ? "done" : ""}`}>{isDone ? "✓" : "○"}</span>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          <section className="panel water-panel">
            <div className="panel-heading">
              <div><h3>Water Tracker</h3><p>Stay hydrated throughout the day</p></div>
              <button className="text-button" onClick={() => setActive("Water Tracker")}>Full view →</button>
            </div>
            <div className="water-total">
              <strong>{waterMl}</strong><span> / {waterTargetMl.toLocaleString()} ml</span>
            </div>
            <div className="water-glasses">
              {Array.from({ length: Math.min(totalGlasses, 8) }, (_, i) => (
                <button
                  key={i}
                  className={`glass ${i < filledGlasses ? "filled" : ""}`}
                  onClick={() => updateWaterMl((i + 1) * 250)}
                  title={`Set water intake to ${(i + 1) * 250} ml`}
                >💧</button>
              ))}
            </div>
            <p className="water-note">{filledGlasses} of {totalGlasses} glasses completed</p>
            <div className="water-dashboard-actions">
              <button className="add-water" onClick={() => updateWaterMl(waterMl + 250)}>
                + Add 250 ml
              </button>
              <button
                className="secondary-btn"
                disabled={waterMl < 250}
                onClick={() => updateWaterMl(waterMl - 250)}
              >
                Undo
              </button>
            </div>
          </section>
        </div>

        <div className="bottom-grid">
          <section className="panel weekly-panel">
            <div className="panel-heading">
              <div><h3>Weekly Meal Calories</h3><p>Estimated daily calories across your 7-day plan</p></div>
              <button className="text-button" onClick={() => setActive("Weekly Plan")}>Open planner →</button>
            </div>
            <div className="chart">
              {(weeklyDays.length > 0
                ? weeklyDays
                : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
                    day,
                    summary: { calories: 0 },
                  }))
              ).map((dayPlan, i) => {
                const dayCalories = dayPlan.summary?.calories || 0;
                const heightPct = dayCalories > 0 ? Math.max(20, Math.round((dayCalories / maxWeeklyCalories) * 100)) : 20;
                return (
                  <div className="chart-column" key={dayPlan.day || i}>
                    <div className="bar-area">
                      <div
                        className={`bar ${i === 0 ? "highlight" : ""}`}
                        style={{ height: `${heightPct}%` }}
                        title={`${dayPlan.day}: ${dayCalories} kcal`}
                      />
                    </div>
                    <span>{(dayPlan.day || "").slice(0, 3)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel grocery-panel">
            <div className="panel-heading">
              <div><h3>Grocery Checklist</h3><p>Preview of your {dietaryPreference} essentials</p></div>
              <button className="text-button" onClick={() => setActive("Grocery List")}>View all ({groceries.length}) →</button>
            </div>
            <div className="grocery-list">
              {dashboardGroceries.map((item) => (
                <label className="grocery-item" key={item.name}>
                  <input
                    type="checkbox"
                    checked={purchasedItems.includes(item.name)}
                    onChange={() => toggleGrocery(item.name)}
                  />
                  <span>{item.name} ({item.quantity})</span>
                </label>
              ))}
            </div>
            <p className="grocery-progress">
              {groceries.filter((g) => purchasedItems.includes(g.name)).length} of {groceries.length} items collected
            </p>
          </section>
        </div>

        <footer>© 2026 NutriPlan · Smart Personalized Diet Planner <span>Eat healthy. Live better. 🌿</span></footer>
  </>
) : active === "My Diet Plan" ? (
  <DailyDietView
    profileData={profileData}
    nutritionPlan={nutritionPlan}
    dietPlan={dietPlan}
    dietPlanError={dietPlanError}
  />
) : active === "Nutrition" ? (
  <NutritionView
    profileData={profileData}
    nutritionPlan={nutritionPlan}
    nutritionError={nutritionError}
  />
) : active === "Weekly Plan" ? (
  <WeeklyPlanView
    profileData={profileData}
    weeklyPlan={weeklyPlan}
    weeklyPlanError={weeklyPlanError}
  />
) : active === "Water Tracker" ? (
  <WaterTrackerView
    consumedMl={waterMl}
    targetMl={waterTargetMl}
    onAddWater={(amount) => updateWaterMl(waterMl + amount)}
    onUndoWater={() => updateWaterMl(waterMl - 250)}
    onResetWater={() => updateWaterMl(0)}
  />
) : active === "Grocery List" ? (
  <GroceryListView
    dietaryPreference={dietaryPreference}
    allergies={profileData?.allergies || ""}
    groceries={groceries}
    purchasedItems={purchasedItems}
    onToggleItem={toggleGrocery}
    onReset={resetGroceries}
  />
) : active === "My Profile" ? (
  <ProfileView
    currentUser={currentUser}
    profileData={profileData}
    nutritionPlan={nutritionPlan}
    onProfileUpdated={(updatedUser) => {
      setProfileData(updatedUser);
      if (updatedUser?.name) {
        const nextUser = { ...currentUser, name: updatedUser.name };
        setCurrentUser(nextUser);
        localStorage.setItem("user", JSON.stringify(nextUser));
      }
      setRefreshTick((t) => t + 1);
    }}
  />
) : null}
      </main>
    </div>
  );
}

export default App;
