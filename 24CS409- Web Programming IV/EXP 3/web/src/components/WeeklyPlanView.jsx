import { useState } from "react";

const MEAL_ICONS = {
  Breakfast: "🌅",
  "Mid-Morning Snack": "🍎",
  Lunch: "🍛",
  "Evening Snack": "🥗",
  Dinner: "🥘",
};

export default function WeeklyPlanView({ profileData, weeklyPlan, weeklyPlanError }) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [showAllDays, setShowAllDays] = useState(false);

  if (!weeklyPlan && !weeklyPlanError) {
    return <p>Loading your 7-day meal plan...</p>;
  }

  if (weeklyPlanError) {
    return <p className="error">{weeklyPlanError}</p>;
  }

  const days = weeklyPlan.weeklyPlan || [];
  const safeIndex = Math.min(selectedDayIndex, Math.max(days.length - 1, 0));
  const currentDay = days[safeIndex];
  const allergies = weeklyPlan.allergies || profileData?.allergies || "";

  const getMealsForDay = (dayPlan) => {
    if (Array.isArray(dayPlan.meals) && dayPlan.meals.length > 0) {
      return dayPlan.meals;
    }
    return [
      { meal: "Breakfast", time: "7:30 AM", dish: dayPlan.breakfast },
      { meal: "Lunch", time: "1:00 PM", dish: dayPlan.lunch },
      { meal: "Evening Snack", time: "4:30 PM", dish: dayPlan.snacks },
      { meal: "Dinner", time: "7:30 PM", dish: dayPlan.dinner },
    ];
  };

  return (
    <div className="subpage-stack">
      <div className="hero-banner">
        <div>
          <span className="eyebrow">YOUR WEEK AT A GLANCE</span>
          <h1>A healthier plan, every day</h1>
          <p>{weeklyPlan.dietaryPreference} meal suggestions • 5 meals each day</p>
        </div>
        <div className="view-mode-toggle">
          <button
            type="button"
            className={!showAllDays ? "chip-btn active" : "chip-btn"}
            onClick={() => setShowAllDays(false)}
          >
            Day View
          </button>
          <button
            type="button"
            className={showAllDays ? "chip-btn active" : "chip-btn"}
            onClick={() => setShowAllDays(true)}
          >
            All 7 Days
          </button>
        </div>
      </div>

      {!showAllDays && currentDay ? (
        <>
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Choose a day</h3>
                <p>Select any day of the week to inspect meals, portions, and macros.</p>
              </div>
              <span className="week-tag">{weeklyPlan.dietaryPreference.toUpperCase()}</span>
            </div>

            <div className="day-chips-row">
              {days.map((dayPlan, index) => (
                <button
                  key={dayPlan.day}
                  type="button"
                  className={`day-chip ${safeIndex === index ? "selected" : ""}`}
                  onClick={() => setSelectedDayIndex(index)}
                >
                  {dayPlan.day.slice(0, 3)}
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>{currentDay.day} Meal Schedule</h3>
                <p>Suggested portions and meal timings. Adjust ingredients to your needs.</p>
              </div>
              <span className="week-tag">{getMealsForDay(currentDay).length} MEALS</span>
            </div>

            <div className="meal-cards-stack">
              {getMealsForDay(currentDay).map((meal) => (
                <article className="diet-meal-card" key={meal.meal}>
                  <div className="meal-icon">{MEAL_ICONS[meal.meal] || "🍽️"}</div>
                  <div className="diet-meal-body">
                    <div className="diet-meal-top">
                      <span className="diet-meal-label">{meal.meal}</span>
                      {meal.time && <span className="diet-meal-time">{meal.time}</span>}
                    </div>
                    <h4>{meal.dish}</h4>
                    {meal.portion && <p className="diet-meal-portion">{meal.portion}</p>}
                    {meal.calories !== undefined && (
                      <div className="macro-chips">
                        <span className="macro-chip">{meal.calories} kcal</span>
                        {meal.protein !== undefined && <span className="macro-chip">{meal.protein} g protein</span>}
                        {meal.carbs !== undefined && <span className="macro-chip">{meal.carbs} g carbs</span>}
                        {meal.fat !== undefined && <span className="macro-chip">{meal.fat} g fat</span>}
                        {meal.fibre !== undefined && <span className="macro-chip">{meal.fibre} g fibre</span>}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <div className="day-nav-actions">
              <button
                type="button"
                className="secondary-btn"
                disabled={safeIndex === 0}
                onClick={() => setSelectedDayIndex((i) => Math.max(0, i - 1))}
              >
                ← Previous
              </button>
              <button
                type="button"
                className="primary-btn"
                disabled={safeIndex >= days.length - 1}
                onClick={() => setSelectedDayIndex((i) => Math.min(days.length - 1, i + 1))}
              >
                Next day →
              </button>
            </div>
          </section>

          {currentDay.summary && (
            <section className="panel summary-green-panel">
              <h3>{currentDay.day} Nutrition Summary</h3>
              <div className="detail-rows">
                <div className="detail-row"><span>Calories</span><strong>{currentDay.summary.calories} kcal</strong></div>
                <div className="detail-row"><span>Protein</span><strong>{currentDay.summary.protein} g</strong></div>
                <div className="detail-row"><span>Carbohydrates</span><strong>{currentDay.summary.carbs} g</strong></div>
                <div className="detail-row"><span>Fat</span><strong>{currentDay.summary.fat} g</strong></div>
                <div className="detail-row"><span>Fibre</span><strong>{currentDay.summary.fibre} g</strong></div>
              </div>
              <p className="muted-note">Nutrition values are approximate estimates for the sample meals.</p>
            </section>
          )}
        </>
      ) : (
        <div className="weekly-plan-grid">
          {days.map((dayPlan, index) => (
            <article className="weekly-day-card" key={dayPlan.day}>
              <div className="weekly-day-header">
                <h3>{dayPlan.day}</h3>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setSelectedDayIndex(index);
                    setShowAllDays(false);
                  }}
                >
                  Inspect →
                </button>
              </div>
              <div className="meal-list">
                {getMealsForDay(dayPlan).map((entry) => (
                  <div className="meal" key={entry.meal}>
                    <div className="meal-icon">{MEAL_ICONS[entry.meal] || "🍽️"}</div>
                    <div className="meal-info">
                      <strong>{entry.meal}</strong>
                      <span>{entry.dish}</span>
                    </div>
                  </div>
                ))}
              </div>
              {dayPlan.summary && (
                <p className="grocery-progress">
                  Total: {dayPlan.summary.calories} kcal • {dayPlan.summary.protein} g protein
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {allergies && (
        <div className="banner-allergy">
          <strong>Allergy reminder:</strong> {allergies}. These sample meals do not automatically remove allergens—check every ingredient before eating.
        </div>
      )}
    </div>
  );
}
