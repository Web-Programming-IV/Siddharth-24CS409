import { useState, useEffect, useCallback } from "react";
import {
  getCurrentUser,
  getProfile,
  getDietPlan,
  getWeeklyMealPlan,
  getNutritionPlan,
  getTodayTracker,
  logWater,
  toggleMealLog,
  logWeight,
  getTrackerHistory,
  getGroceryList,
  toggleGroceryItem,
  addCustomGroceryItem,
  deleteCustomGroceryItem,
  resetGroceryChecked,
} from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import AuthFlow from "../../../Experiment 4 - User Authentication with JWT/web/src/AuthFlow";
import ProfileSetup from "../../../Experiment 5 - Form Validation and Error Handling in React/web/src/ProfileSetup";
import ProfileView from "../../../Experiment 5 - Form Validation and Error Handling in React/web/src/components/ProfileView";
import NutritionView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/NutritionView";
import DailyDietView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/DailyDietView";
import WeeklyPlanView from "../../../Experiment 8 - Integrating MongoDB with React for Data Display/web/src/components/WeeklyPlanView";
import LandingPage from "./components/LandingPage";
import WaterTrackerView from "./components/WaterTrackerView";
import GroceryListView from "./components/GroceryListView";
import SettingsView from "./components/SettingsView";
import { BrandLogo, Icon } from "./components/Icons";
import { BarTrendChart, HydrationRing, MacroDonutChart } from "./components/Charts";
import "./App.css";

const NAV_ITEMS = [
  { id: "dashboard", path: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { id: "diet-plan", path: "/diet-plan", icon: "utensils", label: "My Diet Plan" },
  { id: "weekly-plan", path: "/weekly-plan", icon: "calendar", label: "Weekly Planner" },
  { id: "water-tracker", path: "/water-tracker", icon: "droplet", label: "Water Tracker" },
  { id: "grocery-list", path: "/grocery-list", icon: "cart", label: "Grocery List" },
  { id: "analytics", path: "/analytics", icon: "chart", label: "Nutrition Analytics" },
  { id: "profile", path: "/profile", icon: "user", label: "My Profile" },
  { id: "settings", path: "/settings", icon: "settings", label: "Settings" },
];

const MOTIVATIONAL_QUOTES = [
  "Small consistent choices today shape your energy tomorrow.",
  "Bodies aren't built in the gym; they're built in the kitchen.",
  "Progress beats perfection — celebrate every healthy meal.",
  "Hydration fuels focus, recovery, and sustainable vitality.",
  "Whole foods nourish your body and simplify your goals.",
];

const PAGE_TITLES = {
  dashboard: "Dashboard",
  "diet-plan": "My Diet Plan",
  "weekly-plan": "Weekly Planner",
  "water-tracker": "Water Tracker",
  "grocery-list": "Grocery List",
  analytics: "Nutrition Analytics",
  profile: "My Profile",
  settings: "Settings",
};

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getRouteFromPath(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return "landing";
  if (clean === "/login") return "login";
  if (clean === "/register") return "register";
  if (clean === "/setup") return "setup";
  const found = NAV_ITEMS.find((n) => n.path === clean);
  return found ? found.id : "dashboard";
}

function getPathForRoute(route) {
  if (route === "landing") return "/";
  if (route === "login") return "/login";
  if (route === "register") return "/register";
  if (route === "setup") return "/setup";
  const found = NAV_ITEMS.find((n) => n.id === route);
  return found ? found.path : "/dashboard";
}

function isProfileComplete(user) {
  return Boolean(user && user.age && user.height && user.weight && user.goal);
}

function App() {
  const [route, setRoute] = useState(() => getRouteFromPath(window.location.pathname));
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [profileComplete, setProfileComplete] = useState(
    () => localStorage.getItem("profileComplete") === "true"
  );
  const [sessionChecking, setSessionChecking] = useState(() => Boolean(localStorage.getItem("token")));

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [profileData, setProfileData] = useState(null);
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [dietPlan, setDietPlan] = useState(null);
  const [weeklyPlan, setWeeklyPlan] = useState(null);
  const [trackerLog, setTrackerLog] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [historyRange, setHistoryRange] = useState(7);
  const [groceryState, setGroceryState] = useState({
    items: [],
    customItems: [],
    checkedItems: [],
    substitutions: [],
  });

  const [loadingData, setLoadingData] = useState(false);
  const [waterSaving, setWaterSaving] = useState(false);
  const [nutritionError, setNutritionError] = useState("");
  const [dietPlanError, setDietPlanError] = useState("");
  const [weeklyPlanError, setWeeklyPlanError] = useState("");
  const [globalError, setGlobalError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const todayKey = getTodayKey();
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const dailyQuote = MOTIVATIONAL_QUOTES[new Date().getDate() % MOTIVATIONAL_QUOTES.length];

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  }, []);

  const navigate = useCallback((nextRoute, replace = false) => {
    const targetPath = getPathForRoute(nextRoute);
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({}, "", targetPath);
      } else {
        window.history.pushState({}, "", targetPath);
      }
    }
    setRoute(nextRoute);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("profileComplete");
    setCurrentUser(null);
    setProfileData(null);
    setProfileComplete(false);
    setNutritionPlan(null);
    setDietPlan(null);
    setWeeklyPlan(null);
    setTrackerLog(null);
    setHistoryData(null);
    setGroceryState({ items: [], customItems: [], checkedItems: [], substitutions: [] });
    setGlobalError("");
    navigate("login", true);
    showToast("You have been signed out.", "info");
  }, [navigate, showToast]);

  // Listen for browser back/forward
  useEffect(() => {
    const onPop = () => setRoute(getRouteFromPath(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Validate persisted JWT session on initial load
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setSessionChecking(false);
      return;
    }

    let cancelled = false;
    getCurrentUser(token).then((res) => {
      if (cancelled) return;
      if (res.unauthorized) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("profileComplete");
        setCurrentUser(null);
        setProfileComplete(false);
      } else if (res.success && res.user) {
        setCurrentUser(res.user);
        setProfileData(res.user);
        const complete = isProfileComplete(res.user);
        setProfileComplete(complete);
        localStorage.setItem("user", JSON.stringify(res.user));
        if (complete) {
          localStorage.setItem("profileComplete", "true");
        } else {
          localStorage.removeItem("profileComplete");
        }
      }
      setSessionChecking(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Route protection & auth redirects
  useEffect(() => {
    if (sessionChecking) return;
    const isPublic = ["landing", "login", "register"].includes(route);
    if (!currentUser && !isPublic) {
      navigate("login", true);
    } else if (currentUser && isPublic) {
      navigate(profileComplete ? "dashboard" : "setup", true);
    } else if (currentUser && !profileComplete && route !== "setup") {
      navigate("setup", true);
    } else if (currentUser && profileComplete && route === "setup") {
      navigate("dashboard", true);
    }
  }, [sessionChecking, currentUser, profileComplete, route, navigate]);

  // Fetch all real MongoDB-backed application data
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!currentUser || !token || !profileComplete || sessionChecking) return;

    let cancelled = false;
    setLoadingData(true);
    setGlobalError("");

    Promise.all([
      getProfile(token),
      getNutritionPlan(token),
      getDietPlan(token),
      getWeeklyMealPlan(token),
      getTodayTracker(token, todayKey),
      getTrackerHistory(token, historyRange),
      getGroceryList(token),
    ])
      .then(([profileRes, nutritionRes, dietRes, weeklyRes, trackerRes, historyRes, groceryRes]) => {
        if (cancelled) return;

        if ([profileRes, nutritionRes, dietRes].some((r) => r?.unauthorized)) {
          handleLogout();
          return;
        }

        if (profileRes?.networkError) {
          setGlobalError(profileRes.message);
        }

        if (profileRes?.success && profileRes.user) {
          setProfileData(profileRes.user);
        }

        if (nutritionRes?.success) {
          setNutritionPlan(nutritionRes.nutrition);
          setNutritionError("");
        } else {
          setNutritionError(nutritionRes?.message || "Could not calculate nutrition targets.");
        }

        if (dietRes?.success) {
          setDietPlan(dietRes);
          setDietPlanError("");
        } else {
          setDietPlanError(dietRes?.message || "Could not load your daily meal plan.");
        }

        if (weeklyRes?.success) {
          setWeeklyPlan(weeklyRes);
          setWeeklyPlanError("");
        } else {
          setWeeklyPlanError(weeklyRes?.message || "Could not load your weekly meal plan.");
        }

        if (trackerRes?.success && trackerRes.log) {
          setTrackerLog(trackerRes.log);
        }

        if (historyRes?.success) {
          setHistoryData(historyRes);
        }

        if (groceryRes?.success) {
          setGroceryState({
            items: groceryRes.items || [],
            customItems: groceryRes.customItems || [],
            checkedItems: groceryRes.checkedItems || [],
            substitutions: groceryRes.substitutions || [],
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentUser, profileComplete, sessionChecking, todayKey, historyRange, refreshTick, handleLogout]);

  const refreshHistory = async (days = historyRange) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await getTrackerHistory(token, days);
    if (res.success) setHistoryData(res);
  };

  // Water handlers (MongoDB persisted)
  const handleAddWater = async (amount) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setWaterSaving(true);
    try {
      const res = await logWater(token, { amount, date: todayKey });
      if (res.success && res.log) {
        setTrackerLog(res.log);
        showToast(`Logged +${amount} ml of water!`);
        refreshHistory();
      } else {
        showToast(res.message || "Could not log water.", "error");
      }
    } finally {
      setWaterSaving(false);
    }
  };

  const handleSetWater = async (setMl) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setWaterSaving(true);
    try {
      const res = await logWater(token, { setMl, date: todayKey });
      if (res.success && res.log) {
        setTrackerLog(res.log);
        refreshHistory();
      }
    } finally {
      setWaterSaving(false);
    }
  };

  const handleUndoWater = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setWaterSaving(true);
    try {
      const res = await logWater(token, { undo: true, date: todayKey });
      if (res.success && res.log) {
        setTrackerLog(res.log);
        showToast("Removed last water entry.", "info");
        refreshHistory();
      }
    } finally {
      setWaterSaving(false);
    }
  };

  const handleResetWater = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setWaterSaving(true);
    try {
      const res = await logWater(token, { reset: true, date: todayKey });
      if (res.success && res.log) {
        setTrackerLog(res.log);
        showToast("Water intake reset for today.", "info");
        refreshHistory();
      }
    } finally {
      setWaterSaving(false);
    }
  };

  // Meal toggle handler (MongoDB persisted)
  const handleToggleMeal = async (mealObj) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const mealName = typeof mealObj === "string" ? mealObj : mealObj.meal;
    const wasDone = (trackerLog?.completedMeals || []).includes(mealName);
    const res = await toggleMealLog(token, {
      date: todayKey,
      meal: mealName,
      dish: mealObj.dish || "",
      calories: mealObj.calories || 0,
      protein: mealObj.protein || 0,
      carbs: mealObj.carbs || 0,
      fat: mealObj.fat || 0,
      fibre: mealObj.fibre || 0,
    });
    if (res.success && res.log) {
      setTrackerLog(res.log);
      showToast(wasDone ? `Unmarked ${mealName}.` : `Logged ${mealName} (${mealObj.calories || 0} kcal)!`);
      refreshHistory();
    } else {
      showToast(res.message || "Could not update meal status.", "error");
    }
  };

  // Weight logging (MongoDB persisted)
  const handleLogWeight = async (weightKg) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await logWeight(token, { weightKg, date: todayKey, updateProfile: true });
    if (res.success) {
      showToast(`Logged weight: ${weightKg} kg`);
      setRefreshTick((t) => t + 1);
    } else {
      showToast(res.message || "Could not log weight.", "error");
    }
  };

  // Grocery handlers (MongoDB persisted)
  const handleToggleGrocery = async (name) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await toggleGroceryItem(token, name);
    if (res.success) {
      setGroceryState((prev) => ({ ...prev, checkedItems: res.checkedItems }));
    } else {
      showToast(res.message || "Could not update grocery item.", "error");
    }
  };

  const handleAddCustomGrocery = async (payload) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await addCustomGroceryItem(token, payload);
    if (res.success) {
      setGroceryState((prev) => ({ ...prev, customItems: res.customItems }));
      showToast(`Added "${payload.name}" to your grocery list.`);
    } else {
      showToast(res.message || "Could not add item.", "error");
    }
  };

  const handleDeleteCustomGrocery = async (itemId) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await deleteCustomGroceryItem(token, itemId);
    if (res.success) {
      setGroceryState((prev) => ({
        ...prev,
        customItems: res.customItems,
        checkedItems: res.checkedItems,
      }));
      showToast("Custom item removed.", "info");
    }
  };

  const handleResetGrocery = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await resetGroceryChecked(token);
    if (res.success) {
      setGroceryState((prev) => ({ ...prev, checkedItems: [] }));
      showToast("Cleared checked items.", "info");
    }
  };

  if (sessionChecking) {
    return (
      <div className="splash-loader">
        <BrandLogo size="lg" />
        <span className="spinner-lg" />
      </div>
    );
  }

  // Public Views
  if (!currentUser) {
    if (route === "login" || route === "register") {
      return (
        <AuthFlow
          initialMode={route}
          onBackToLanding={() => navigate("landing")}
          onModeChange={(mode) => navigate(mode, true)}
          onLogin={(user, hasProfile) => {
            setCurrentUser(user);
            setProfileData(user);
            setProfileComplete(hasProfile);
            navigate(hasProfile ? "dashboard" : "setup", true);
            showToast(`Welcome back, ${user.name}!`);
          }}
        />
      );
    }
    return (
      <LandingPage
        onGetStarted={() => navigate("register")}
        onLogin={() => navigate("login")}
      />
    );
  }

  // First-time Profile Setup
  if (!profileComplete) {
    return (
      <ProfileSetup
        currentUser={currentUser}
        onLogout={handleLogout}
        onComplete={(updatedUser) => {
          setProfileData(updatedUser);
          setCurrentUser((prev) => ({ ...prev, ...updatedUser }));
          setProfileComplete(true);
          navigate("dashboard", true);
          showToast("Your personalized diet plan is ready!");
        }}
      />
    );
  }

  // Derived Dashboard Metrics
  const displayName = profileData?.name || currentUser?.name || "Member";
  const dietaryPreference = profileData?.dietaryPreference || dietPlan?.dietaryPreference || "Vegetarian";
  const dailyMeals = dietPlan?.meals || [];
  const completedMeals = trackerLog?.completedMeals || [];
  const waterMl = trackerLog?.waterMl || 0;
  const waterEntries = trackerLog?.waterEntries || [];

  const targetCalories = nutritionPlan?.targetCalories || dietPlan?.targetCalories || dietPlan?.dailyCalories || 2000;
  const targetProtein = nutritionPlan?.proteinGrams || 80;
  const targetCarbs = nutritionPlan?.carbohydratesGrams || 240;
  const targetFat = nutritionPlan?.fatGrams || 60;
  const targetFibre = nutritionPlan?.fiberGrams || 28;
  const waterTargetMl = nutritionPlan?.waterGoalMl || 2400;

  const consumedCalories = trackerLog?.caloriesConsumed || 0;
  const consumedProtein = trackerLog?.proteinConsumed || 0;
  const consumedCarbs = trackerLog?.carbsConsumed || 0;
  const consumedFat = trackerLog?.fatConsumed || 0;
  const consumedFibre = trackerLog?.fibreConsumed || 0;
  const remainingCalories = Math.max(targetCalories - consumedCalories, 0);

  const calPct = Math.min(Math.round((consumedCalories / Math.max(targetCalories, 1)) * 100), 100);
  const proPct = Math.min(Math.round((consumedProtein / Math.max(targetProtein, 1)) * 100), 100);
  const carbPct = Math.min(Math.round((consumedCarbs / Math.max(targetCarbs, 1)) * 100), 100);
  const fatPct = Math.min(Math.round((consumedFat / Math.max(targetFat, 1)) * 100), 100);
  const fibPct = Math.min(Math.round((consumedFibre / Math.max(targetFibre, 1)) * 100), 100);
  const mealsDoneCount = dailyMeals.filter((m) => completedMeals.includes(m.meal)).length;

  const totalGroceries = groceryState.items.length + groceryState.customItems.length;
  const weeklyDays = weeklyPlan?.weeklyPlan || [];
  const weeklyBarData = weeklyDays.map((d, idx) => ({
    label: d.day.slice(0, 3),
    fullLabel: d.day,
    value: d.summary?.calories || 0,
    highlight: idx === (new Date().getDay() + 6) % 7,
    met: (d.summary?.calories || 0) >= targetCalories * 0.9,
  }));

  const currentPage = PAGE_TITLES[route] ? route : "dashboard";
  const showQuotes = profileData?.settings?.motivationalQuotes !== false;

  return (
    <div className="workspace-shell">
      {/* Mobile Drawer Backdrop */}
      {mobileNavOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileNavOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand-row">
          <BrandLogo light size="sm" />
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <Icon name="x" size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`sidebar-link ${currentPage === item.id ? "active" : ""}`}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.id === "grocery-list" && totalGroceries > 0 && (
                <small className="nav-count">{totalGroceries}</small>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-profile-card" onClick={() => navigate("profile")}>
            <div className="sidebar-avatar">{displayName.charAt(0).toUpperCase()}</div>
            <div className="sidebar-profile-info">
              <strong>{displayName}</strong>
              <span>{profileData?.goal || "Personal Plan"}</span>
            </div>
          </button>
          <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <Icon name="logout" size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Icon name="menu" size={22} />
            </button>
            <div>
              <span className="topbar-breadcrumb">NutriPlan / {PAGE_TITLES[currentPage]}</span>
              <h1>{PAGE_TITLES[currentPage]}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <span className="topbar-date">
              <Icon name="calendar" size={15} />
              {formattedDate}
            </span>
            <button
              type="button"
              className="topbar-avatar-btn"
              onClick={() => navigate("profile")}
              title="Open Profile"
            >
              {displayName.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="workspace-content">
          {globalError && (
            <div className="alert alert-error" style={{ marginBottom: 18 }}>
              <Icon name="alert" size={18} />
              <div>
                <strong>Backend connection issue:</strong> {globalError}
              </div>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => setRefreshTick((t) => t + 1)}
              >
                Retry
              </button>
            </div>
          )}

          {currentPage === "dashboard" && (
            <div className="subpage-stack">
              {/* Welcome Hero */}
              <section className="dash-welcome">
                <div className="dash-welcome-copy">
                  <span className="eyebrow-green">TODAY&apos;S NUTRITION SNAPSHOT</span>
                  <h2>Good to see you, {displayName}!</h2>
                  {showQuotes && <p className="dash-quote">&ldquo;{dailyQuote}&rdquo;</p>}
                  <div className="dash-pill-strip">
                    <span className="dash-meta-pill"><Icon name="target" size={13} /> {profileData?.goal || "Balanced"}</span>
                    <span className="dash-meta-pill"><Icon name="leaf" size={13} /> {dietaryPreference}</span>
                    <span className="dash-meta-pill">
                      <Icon name="scale" size={13} /> BMI {nutritionPlan?.bmi ?? "—"} ({nutritionPlan?.bmiCategory || "Calculating"})
                    </span>
                    <span className="dash-meta-pill">
                      <Icon name="award" size={13} /> {historyData?.summary?.streak || 0} day streak
                    </span>
                  </div>
                </div>
                <div className="dash-quick-actions">
                  <button type="button" className="btn-primary" onClick={() => navigate("diet-plan")}>
                    <Icon name="utensils" size={16} /> View Diet Plan
                  </button>
                  <button type="button" className="btn-outline" onClick={() => handleAddWater(250)} disabled={waterSaving}>
                    <Icon name="droplet" size={16} /> +250 ml Water
                  </button>
                  <button type="button" className="btn-outline" onClick={() => navigate("grocery-list")}>
                    <Icon name="cart" size={16} /> Grocery List
                  </button>
                </div>
              </section>

              {/* Nutrition Overview KPI Cards */}
              {loadingData && !nutritionPlan ? (
                <div className="skeleton-grid-4">
                  <div className="skeleton skeleton-card" />
                  <div className="skeleton skeleton-card" />
                  <div className="skeleton skeleton-card" />
                  <div className="skeleton skeleton-card" />
                </div>
              ) : (
                <section className="dash-kpi-grid">
                  <article className="kpi-card kpi-card-featured">
                    <div className="kpi-top">
                      <span>Calories Consumed</span>
                      <span className="kpi-icon tone-amber"><Icon name="flame" size={17} /></span>
                    </div>
                    <strong>{consumedCalories.toLocaleString()} <small>/ {targetCalories.toLocaleString()} kcal</small></strong>
                    <div className="mini-progress amber"><span style={{ width: `${calPct}%` }} /></div>
                    <div className="kpi-foot">
                      <span>{remainingCalories.toLocaleString()} kcal remaining</span>
                      <b>{calPct}%</b>
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-top">
                      <span>Protein</span>
                      <span className="kpi-icon tone-purple"><Icon name="zap" size={17} /></span>
                    </div>
                    <strong>{consumedProtein} <small>/ {targetProtein} g</small></strong>
                    <div className="mini-progress purple"><span style={{ width: `${proPct}%` }} /></div>
                    <div className="kpi-foot">
                      <span>{Math.max(targetProtein - consumedProtein, 0)} g left</span>
                      <b>{proPct}%</b>
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-top">
                      <span>Carbohydrates</span>
                      <span className="kpi-icon tone-emerald"><Icon name="leaf" size={17} /></span>
                    </div>
                    <strong>{consumedCarbs} <small>/ {targetCarbs} g</small></strong>
                    <div className="mini-progress emerald"><span style={{ width: `${carbPct}%` }} /></div>
                    <div className="kpi-foot">
                      <span>{Math.max(targetCarbs - consumedCarbs, 0)} g left</span>
                      <b>{carbPct}%</b>
                    </div>
                  </article>

                  <article className="kpi-card">
                    <div className="kpi-top">
                      <span>Fat &amp; Fibre</span>
                      <span className="kpi-icon tone-blue"><Icon name="heart" size={17} /></span>
                    </div>
                    <strong>{consumedFat} <small>/ {targetFat} g fat</small></strong>
                    <div className="mini-progress blue"><span style={{ width: `${fatPct}%` }} /></div>
                    <div className="kpi-foot">
                      <span>Fibre: {consumedFibre}/{targetFibre} g ({fibPct}%)</span>
                      <b>{mealsDoneCount}/{dailyMeals.length || 5} meals</b>
                    </div>
                  </article>
                </section>
              )}

              {/* Meals + Hydration */}
              <div className="dash-main-grid">
                <section className="card">
                  <div className="card-head">
                    <div>
                      <h3>Today&apos;s Meal Schedule</h3>
                      <p>Click any meal to log it directly to your MongoDB daily tracker.</p>
                    </div>
                    <button type="button" className="text-link" onClick={() => navigate("diet-plan")}>
                      Full plan <Icon name="arrowRight" size={14} />
                    </button>
                  </div>

                  {dailyMeals.length === 0 ? (
                    <div className="empty-inline">
                      {dietPlanError || "Loading your personalized daily meals..."}
                    </div>
                  ) : (
                    <div className="dash-meal-list">
                      {dailyMeals.map((meal) => {
                        const isDone = completedMeals.includes(meal.meal);
                        return (
                          <button
                            type="button"
                            key={meal.meal}
                            className={`dash-meal-row ${isDone ? "done" : ""}`}
                            onClick={() => handleToggleMeal(meal)}
                          >
                            <span className={`meal-circle-check ${isDone ? "checked" : ""}`}>
                              {isDone && <Icon name="check" size={13} strokeWidth={3} />}
                            </span>
                            <div className="dash-meal-meta">
                              <div className="dash-meal-title-row">
                                <strong>{meal.meal}</strong>
                                <span className="meal-time-chip">{meal.time}</span>
                              </div>
                              <p>{meal.dish}</p>
                            </div>
                            <div className="dash-meal-kcal">
                              <strong>{meal.calories} kcal</strong>
                              <span>{meal.protein}g protein</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="card dash-hydration-card">
                  <div className="card-head">
                    <div>
                      <h3>Water Intake</h3>
                      <p>Daily target from body weight</p>
                    </div>
                    <button type="button" className="text-link" onClick={() => navigate("water-tracker")}>
                      Details <Icon name="arrowRight" size={14} />
                    </button>
                  </div>

                  <div className="dash-hydration-center">
                    <HydrationRing consumedMl={waterMl} targetMl={waterTargetMl} size={156} />
                  </div>

                  <div className="dash-water-btns">
                    <button type="button" className="btn-primary" disabled={waterSaving} onClick={() => handleAddWater(250)}>
                      +250 ml
                    </button>
                    <button type="button" className="btn-outline" disabled={waterSaving} onClick={() => handleAddWater(500)}>
                      +500 ml
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      disabled={waterSaving || waterMl <= 0}
                      onClick={() => handleSetWater(Math.max(0, waterMl - 250))}
                    >
                      Undo
                    </button>
                  </div>
                </section>
              </div>

              {/* Charts Row */}
              <div className="dash-charts-grid">
                <section className="card">
                  <div className="card-head">
                    <div>
                      <h3>Weekly Meal Plan Calories</h3>
                      <p>Estimated daily intake across your 7-day plan</p>
                    </div>
                    <button type="button" className="text-link" onClick={() => navigate("weekly-plan")}>
                      Weekly planner <Icon name="arrowRight" size={14} />
                    </button>
                  </div>
                  <BarTrendChart data={weeklyBarData} targetValue={targetCalories} unit="kcal" height={180} />
                </section>

                <section className="card">
                  <div className="card-head">
                    <div>
                      <h3>Macro Summary</h3>
                      <p>{consumedCalories > 0 ? "Logged macros today" : "Daily target breakdown"}</p>
                    </div>
                    <button type="button" className="text-link" onClick={() => navigate("analytics")}>
                      Analytics <Icon name="arrowRight" size={14} />
                    </button>
                  </div>
                  <MacroDonutChart
                    protein={consumedCalories > 0 ? consumedProtein : targetProtein}
                    carbs={consumedCalories > 0 ? consumedCarbs : targetCarbs}
                    fat={consumedCalories > 0 ? consumedFat : targetFat}
                    centerValue={consumedCalories > 0 ? consumedCalories : targetCalories}
                    centerLabel={consumedCalories > 0 ? "logged kcal" : "target kcal"}
                  />
                </section>
              </div>

              {/* Grocery Preview */}
              <section className="card">
                <div className="card-head">
                  <div>
                    <h3>Grocery Checklist Preview</h3>
                    <p>
                      {groceryState.checkedItems.length} of {totalGroceries} {dietaryPreference.toLowerCase()} essentials checked
                    </p>
                  </div>
                  <button type="button" className="text-link" onClick={() => navigate("grocery-list")}>
                    Open full list ({totalGroceries}) <Icon name="arrowRight" size={14} />
                  </button>
                </div>
                <div className="grocery-preview-grid">
                  {groceryState.items.slice(0, 8).map((item) => {
                    const checked = groceryState.checkedItems.includes(item.name);
                    return (
                      <label key={item.name} className={`grocery-tile ${checked ? "is-checked" : ""}`}>
                        <span className="grocery-tile-label">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleGrocery(item.name)}
                          />
                          <span className="custom-checkbox">
                            {checked && <Icon name="check" size={13} strokeWidth={2.8} />}
                          </span>
                          <div className="grocery-tile-info">
                            <strong>{item.name}</strong>
                            <small>{item.quantity}</small>
                          </div>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {currentPage === "diet-plan" && (
            <DailyDietView
              profileData={profileData}
              nutritionPlan={nutritionPlan}
              dietPlan={dietPlan}
              dietPlanError={dietPlanError}
              completedMeals={completedMeals}
              onToggleMeal={handleToggleMeal}
              onRegenerate={() => setRefreshTick((t) => t + 1)}
              loading={loadingData}
            />
          )}

          {currentPage === "weekly-plan" && (
            <WeeklyPlanView
              profileData={profileData}
              nutritionPlan={nutritionPlan}
              weeklyPlan={weeklyPlan}
              weeklyPlanError={weeklyPlanError}
              loading={loadingData}
            />
          )}

          {currentPage === "water-tracker" && (
            <WaterTrackerView
              consumedMl={waterMl}
              targetMl={waterTargetMl}
              waterEntries={waterEntries}
              historySeries={historyData?.series || []}
              onAddWater={handleAddWater}
              onUndoWater={handleUndoWater}
              onResetWater={handleResetWater}
              saving={waterSaving}
            />
          )}

          {currentPage === "grocery-list" && (
            <GroceryListView
              dietaryPreference={dietaryPreference}
              allergies={profileData?.allergies || ""}
              substitutions={groceryState.substitutions}
              groceries={groceryState.items}
              customItems={groceryState.customItems}
              purchasedItems={groceryState.checkedItems}
              onToggleItem={handleToggleGrocery}
              onAddCustom={handleAddCustomGrocery}
              onDeleteCustom={handleDeleteCustomGrocery}
              onReset={handleResetGrocery}
            />
          )}

          {currentPage === "analytics" && (
            <NutritionView
              profileData={profileData}
              nutritionPlan={nutritionPlan}
              nutritionError={nutritionError}
              historyData={historyData}
              historyRange={historyRange}
              onChangeRange={(days) => setHistoryRange(days)}
              onLogWeight={handleLogWeight}
              loading={loadingData}
            />
          )}

          {currentPage === "profile" && (
            <ProfileView
              currentUser={currentUser}
              profileData={profileData}
              nutritionPlan={nutritionPlan}
              onProfileUpdated={(updatedUser) => {
                setProfileData(updatedUser);
                const nextUser = { ...currentUser, ...updatedUser };
                setCurrentUser(nextUser);
                localStorage.setItem("user", JSON.stringify(nextUser));
                setRefreshTick((t) => t + 1);
                showToast("Profile saved & plans updated!");
              }}
            />
          )}

          {currentPage === "settings" && (
            <SettingsView
              currentUser={currentUser}
              profileData={profileData}
              nutritionPlan={nutritionPlan}
              dietPlan={dietPlan}
              onLogout={handleLogout}
              onSettingsUpdated={(updatedUser) => {
                setProfileData(updatedUser);
                setRefreshTick((t) => t + 1);
                showToast("Settings saved!");
              }}
            />
          )}

          <footer className="workspace-footer">
            <span>© 2026 NutriPlan · Smart Diet Planner</span>
            <span>Personalized Nutrition · MongoDB Cloud Sync</span>
          </footer>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          <Icon name={toast.type === "error" ? "alert" : "checkCircle"} size={17} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
