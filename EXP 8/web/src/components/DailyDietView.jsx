import { Icon } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";
import { MacroDonutChart } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Charts";

const MEAL_BADGE_CLASS = {
  Breakfast: "tone-amber",
  "Mid-Morning Snack": "tone-green",
  Lunch: "tone-emerald",
  "Evening Snack": "tone-purple",
  Dinner: "tone-blue",
};

export default function DailyDietView({
  profileData,
  nutritionPlan,
  dietPlan,
  dietPlanError,
  completedMeals = [],
  onToggleMeal,
  onRegenerate,
  loading,
}) {
  if (loading && !dietPlan) {
    return (
      <div className="subpage-stack">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton-grid-4">
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
        <div className="skeleton skeleton-panel" />
      </div>
    );
  }

  if (dietPlanError && !dietPlan) {
    return (
      <div className="empty-state card">
        <div className="empty-icon"><Icon name="alert" size={28} /></div>
        <h3>Couldn&apos;t load your diet plan</h3>
        <p>{dietPlanError}</p>
        {onRegenerate && (
          <button type="button" className="btn-primary" onClick={onRegenerate}>
            <Icon name="refresh" size={16} /> Try Again
          </button>
        )}
      </div>
    );
  }

  if (!dietPlan) return null;

  const goalLabel = dietPlan.goal || profileData?.goal || "Personalized";
  const allergies = dietPlan.allergies || profileData?.allergies || "";
  const restrictions = dietPlan.dietaryRestrictions || profileData?.dietaryRestrictions || "";
  const substitutions = dietPlan.substitutions || [];
  const totals = dietPlan.totals || {
    calories: dietPlan.dailyCalories || 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fibre: 0,
  };

  const targetCalories = nutritionPlan?.targetCalories || dietPlan.targetCalories || totals.calories;
  const doneCount = dietPlan.meals.filter((m) => completedMeals.includes(m.meal)).length;
  const waterLitres = nutritionPlan?.waterLitres || 2.2;

  return (
    <div className="subpage-stack">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow-light">PERSONALIZED DAILY PLAN</span>
          <h1>{goalLabel} Meal Plan</h1>
          <p>
            {dietPlan.dietaryPreference} diet • {dietPlan.meals.length} balanced meals •{" "}
            {doneCount}/{dietPlan.meals.length} completed today
          </p>
          {dietPlan.goalTip && <small className="page-hero-tip">{dietPlan.goalTip}</small>}
        </div>
        <div className="page-hero-actions">
          <div className="hero-metric-pill">
            <strong>{totals.calories.toLocaleString()}</strong>
            <span>kcal / day</span>
          </div>
          {onRegenerate && (
            <button type="button" className="btn-hero-light" onClick={onRegenerate}>
              <Icon name="refresh" size={16} />
              Refresh Plan
            </button>
          )}
        </div>
      </section>

      {substitutions.length > 0 && (
        <div className="alert alert-info">
          <Icon name="shield" size={18} />
          <div>
            <strong>Smart allergen substitutions applied:</strong> {substitutions.join(" • ")}
          </div>
        </div>
      )}

      {nutritionPlan && (
        <section className="kpi-grid-4">
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Target Calories</span>
              <span className="kpi-icon tone-amber"><Icon name="flame" size={17} /></span>
            </div>
            <strong>{nutritionPlan.targetCalories.toLocaleString()} <small>kcal</small></strong>
            <span className="kpi-sub">Plan provides {totals.calories.toLocaleString()} kcal</span>
          </article>
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Protein Goal</span>
              <span className="kpi-icon tone-purple"><Icon name="zap" size={17} /></span>
            </div>
            <strong>{nutritionPlan.proteinGrams} <small>g</small></strong>
            <span className="kpi-sub">Plan provides {totals.protein} g</span>
          </article>
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Carbohydrate Goal</span>
              <span className="kpi-icon tone-emerald"><Icon name="leaf" size={17} /></span>
            </div>
            <strong>{nutritionPlan.carbohydratesGrams} <small>g</small></strong>
            <span className="kpi-sub">Plan provides {totals.carbs} g</span>
          </article>
          <article className="kpi-card">
            <div className="kpi-top">
              <span>Fibre &amp; Fat</span>
              <span className="kpi-icon tone-blue"><Icon name="heart" size={17} /></span>
            </div>
            <strong>{nutritionPlan.fatGrams} <small>g fat</small></strong>
            <span className="kpi-sub">Fibre target: {nutritionPlan.fiberGrams} g</span>
          </article>
        </section>
      )}

      <div className="diet-layout-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Today&apos;s Meal Schedule</h3>
              <p>Portions scaled ({dietPlan.scaleFactor || 1}×) to match your {targetCalories.toLocaleString()} kcal target.</p>
            </div>
            <span className="pill-tag">{doneCount} OF {dietPlan.meals.length} DONE</span>
          </div>

          <div className="meal-detail-list">
            {dietPlan.meals.map((meal) => {
              const isDone = completedMeals.includes(meal.meal);
              const tone = MEAL_BADGE_CLASS[meal.meal] || "tone-emerald";
              return (
                <article className={`meal-detail-card ${isDone ? "is-done" : ""}`} key={meal.meal}>
                  <div className={`meal-time-col ${tone}`}>
                    <Icon name="clock" size={14} />
                    <strong>{meal.time}</strong>
                    <span>{meal.meal}</span>
                  </div>
                  <div className="meal-detail-body">
                    <div className="meal-detail-top">
                      <div>
                        <h4>
                          {meal.dish}
                          {meal.substituted && (
                            <span className="swap-badge">Allergen-Safe Swap</span>
                          )}
                        </h4>
                        <p className="meal-portion-text">{meal.portion}</p>
                      </div>
                      {onToggleMeal && (
                        <button
                          type="button"
                          className={`meal-check-btn ${isDone ? "checked" : ""}`}
                          onClick={() => onToggleMeal(meal)}
                          aria-label={isDone ? `Unmark ${meal.meal}` : `Mark ${meal.meal} as eaten`}
                        >
                          <Icon name="check" size={15} />
                          {isDone ? "Eaten" : "Mark Eaten"}
                        </button>
                      )}
                    </div>

                    {meal.prepTip && (
                      <p className="meal-prep-tip">
                        <strong>Tip:</strong> {meal.prepTip}
                      </p>
                    )}

                    <div className="macro-pill-row">
                      <span className="macro-pill kcal">{meal.calories} kcal</span>
                      <span className="macro-pill pro">{meal.protein}g protein</span>
                      <span className="macro-pill carb">{meal.carbs}g carbs</span>
                      <span className="macro-pill fat">{meal.fat}g fat</span>
                      <span className="macro-pill fib">{meal.fibre}g fibre</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="diet-side-stack">
          <section className="card">
            <div className="card-head">
              <div>
                <h3>Plan Macro Split</h3>
                <p>Energy breakdown across meals</p>
              </div>
            </div>
            <MacroDonutChart
              protein={totals.protein}
              carbs={totals.carbs}
              fat={totals.fat}
              centerValue={totals.calories}
              centerLabel="plan kcal"
            />
          </section>

          <section className="card card-tint-blue">
            <div className="tint-head">
              <Icon name="droplet" size={20} />
              <h3>Hydration Target</h3>
            </div>
            <p className="tint-big">{waterLitres} L / day</p>
            <p className="tint-note">
              Drink water evenly between meals. Increase by 300–500 ml on workout days.
            </p>
          </section>

          {(allergies || restrictions) && (
            <section className="card card-tint-amber">
              <div className="tint-head">
                <Icon name="alert" size={20} />
                <h3>Allergy Safety Note</h3>
              </div>
              <p className="tint-note">
                Active filters: <strong>{[allergies, restrictions].filter(Boolean).join(", ")}</strong>.
                Always verify packaged food labels before consuming.
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
