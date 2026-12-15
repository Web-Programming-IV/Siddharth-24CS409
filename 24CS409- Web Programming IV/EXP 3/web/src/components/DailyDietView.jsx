const MEAL_ICONS = {
  Breakfast: "🌅",
  "Mid-Morning Snack": "🍎",
  Lunch: "🍛",
  "Evening Snack": "🥗",
  Dinner: "🥘",
};

export default function DailyDietView({ profileData, nutritionPlan, dietPlan, dietPlanError }) {
  if (!dietPlan && !dietPlanError) {
    return <p>Loading your personalized daily diet plan...</p>;
  }

  if (dietPlanError) {
    return <p className="error">{dietPlanError}</p>;
  }

  const goalLabel = dietPlan.goal || profileData?.goal || "Personalized";
  const allergies = dietPlan.allergies || profileData?.allergies || "";
  const totals = dietPlan.totals || {
    calories: dietPlan.dailyCalories,
    protein: dietPlan.meals.reduce((s, m) => s + (m.protein || 0), 0),
    carbs: dietPlan.meals.reduce((s, m) => s + (m.carbs || 0), 0),
    fat: dietPlan.meals.reduce((s, m) => s + (m.fat || 0), 0),
    fibre: dietPlan.meals.reduce((s, m) => s + (m.fibre || 0), 0),
  };

  const waterLitres = nutritionPlan?.waterLitres
    ?? (profileData?.weight ? Number(Math.min(Math.max(profileData.weight * 0.035, 1.5), 4.0).toFixed(1)) : 2.2);

  return (
    <div className="subpage-stack">
      <div className="hero-banner">
        <div>
          <span className="eyebrow">YOUR PERSONALIZED DAILY PLAN</span>
          <h1>{goalLabel} Plan</h1>
          <p>{dietPlan.dietaryPreference} meals • {dietPlan.meals.length} meals per day</p>
        </div>
        <span className="week-tag">{dietPlan.dailyCalories} KCAL / DAY</span>
      </div>

      {nutritionPlan && (
        <section className="stats">
          <article className="stat-card">
            <div className="stat-top"><span>Target Calories</span><span className="stat-icon orange">🔥</span></div>
            <h2>{nutritionPlan.targetCalories} <small>kcal</small></h2>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Target Protein</span><span className="stat-icon purple">💪</span></div>
            <h2>{nutritionPlan.proteinGrams} <small>g</small></h2>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Target Carbs</span><span className="stat-icon green">🌾</span></div>
            <h2>{nutritionPlan.carbohydratesGrams} <small>g</small></h2>
          </article>
          <article className="stat-card">
            <div className="stat-top"><span>Target Fat</span><span className="stat-icon blue">🥑</span></div>
            <h2>{nutritionPlan.fatGrams} <small>g</small></h2>
          </article>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Today&apos;s Meal Schedule</h3>
            <p>Suggested meal times and portion sizes. Adjust ingredients to your routine.</p>
          </div>
          <span className="week-tag">{dietPlan.meals.length} MEALS</span>
        </div>

        <div className="meal-cards-stack">
          {dietPlan.meals.map((meal) => (
            <article className="diet-meal-card" key={meal.meal}>
              <div className="meal-icon">{MEAL_ICONS[meal.meal] || "🍽️"}</div>
              <div className="diet-meal-body">
                <div className="diet-meal-top">
                  <span className="diet-meal-label">{meal.meal}</span>
                  <span className="diet-meal-time">{meal.time}</span>
                </div>
                <h4>{meal.dish || meal.foods?.join(", ")}</h4>
                {meal.portion && <p className="diet-meal-portion">{meal.portion}</p>}
                <div className="macro-chips">
                  <span className="macro-chip">{meal.calories} kcal</span>
                  {meal.protein !== undefined && <span className="macro-chip">{meal.protein} g protein</span>}
                  {meal.carbs !== undefined && <span className="macro-chip">{meal.carbs} g carbs</span>}
                  {meal.fat !== undefined && <span className="macro-chip">{meal.fat} g fat</span>}
                  {meal.fibre !== undefined && <span className="macro-chip">{meal.fibre} g fibre</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="profile-cards-grid">
        <section className="panel summary-green-panel">
          <h3>Estimated Meal Nutrition</h3>
          <div className="detail-rows">
            <div className="detail-row"><span>Calories</span><strong>{totals.calories} kcal</strong></div>
            <div className="detail-row"><span>Protein</span><strong>{totals.protein} g</strong></div>
            <div className="detail-row"><span>Carbohydrates</span><strong>{totals.carbs} g</strong></div>
            <div className="detail-row"><span>Fat</span><strong>{totals.fat} g</strong></div>
            <div className="detail-row"><span>Fibre</span><strong>{totals.fibre} g</strong></div>
          </div>
          <p className="muted-note">
            Approximate values for sample portions; they may differ slightly from your calculated targets.
          </p>
        </section>

        <section className="panel summary-blue-panel">
          <h3>💧 Daily Water Goal</h3>
          <p className="water-goal-lead">
            Aim for approximately <strong>{waterLitres} litres</strong> of water today.
          </p>
          <p className="muted-note">
            This is a general estimate based on body weight. Needs vary with climate, activity, and health conditions.
          </p>
        </section>
      </div>

      {allergies && (
        <div className="banner-allergy">
          <strong>Allergy reminder:</strong> {allergies}. This sample menu does not automatically remove allergens—check every ingredient before eating.
        </div>
      )}
    </div>
  );
}
