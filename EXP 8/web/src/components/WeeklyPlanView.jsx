import { useState } from "react";
import { Icon } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";
import { BarTrendChart } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Charts";

export default function WeeklyPlanView({ profileData, nutritionPlan, weeklyPlan, weeklyPlanError, loading }) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [viewMode, setViewMode] = useState("day");

  if (loading && !weeklyPlan) {
    return (
      <div className="subpage-stack">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton skeleton-panel" />
      </div>
    );
  }

  if (weeklyPlanError && !weeklyPlan) {
    return (
      <div className="empty-state card">
        <div className="empty-icon"><Icon name="alert" size={28} /></div>
        <h3>Couldn&apos;t load your weekly plan</h3>
        <p>{weeklyPlanError}</p>
      </div>
    );
  }

  if (!weeklyPlan) return null;

  const days = weeklyPlan.weeklyPlan || [];
  const safeIndex = Math.min(selectedDayIndex, Math.max(days.length - 1, 0));
  const currentDay = days[safeIndex];
  const targetCalories = nutritionPlan?.targetCalories || weeklyPlan.targetCalories || weeklyPlan.averageCalories || 2000;
  const allergies = weeklyPlan.allergies || profileData?.allergies || "";
  const substitutions = weeklyPlan.substitutions || [];

  const chartData = days.map((d, i) => ({
    label: d.day.slice(0, 3),
    fullLabel: d.day,
    value: d.summary?.calories || 0,
    highlight: viewMode === "day" && i === safeIndex,
    met: (d.summary?.calories || 0) >= targetCalories * 0.9,
  }));

  const handleCopySummary = () => {
    const lines = days.map(
      (d) =>
        `${d.day} (${d.summary?.calories || 0} kcal)\n` +
        (d.meals || []).map((m) => `  - ${m.meal} (${m.time}): ${m.dish}`).join("\n")
    );
    navigator.clipboard?.writeText(`NutriPlan 7-Day Meal Plan (${weeklyPlan.dietaryPreference})\n\n${lines.join("\n\n")}`);
  };

  return (
    <div className="subpage-stack">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow-light">7-DAY MEAL PLANNER</span>
          <h1>Your Week of Balanced Eating</h1>
          <p>
            {weeklyPlan.dietaryPreference} menu • Avg.{" "}
            {(weeklyPlan.averageCalories || targetCalories).toLocaleString()} kcal/day • 5 meals daily
          </p>
        </div>
        <div className="page-hero-actions">
          <div className="segmented-toggle">
            <button
              type="button"
              className={viewMode === "day" ? "active" : ""}
              onClick={() => setViewMode("day")}
            >
              Day View
            </button>
            <button
              type="button"
              className={viewMode === "week" ? "active" : ""}
              onClick={() => setViewMode("week")}
            >
              All 7 Days
            </button>
          </div>
          <button type="button" className="btn-hero-light" onClick={handleCopySummary} title="Copy plan text">
            <Icon name="copy" size={15} /> Copy
          </button>
          <button type="button" className="btn-hero-light" onClick={() => window.print()} title="Print plan">
            <Icon name="print" size={15} /> Print
          </button>
        </div>
      </section>

      {substitutions.length > 0 && (
        <div className="alert alert-info">
          <Icon name="shield" size={18} />
          <div>
            <strong>Allergen substitutions applied across the week:</strong> {substitutions.join(" • ")}
          </div>
        </div>
      )}

      {/* Weekly Calorie Consistency Bar Chart */}
      <section className="card">
        <div className="card-head">
          <div>
            <h3>Weekly Calorie Distribution</h3>
            <p>Planned daily energy compared against your {targetCalories.toLocaleString()} kcal target.</p>
          </div>
          <span className="pill-tag">{weeklyPlan.dietaryPreference.toUpperCase()}</span>
        </div>
        <BarTrendChart data={chartData} targetValue={targetCalories} unit="kcal" height={175} />
      </section>

      {viewMode === "day" && currentDay ? (
        <>
          <div className="day-selector-strip" role="tablist" aria-label="Select day">
            {days.map((dayPlan, idx) => (
              <button
                type="button"
                role="tab"
                aria-selected={idx === safeIndex}
                key={dayPlan.day}
                className={`day-tab ${idx === safeIndex ? "active" : ""}`}
                onClick={() => setSelectedDayIndex(idx)}
              >
                <strong>{dayPlan.day.slice(0, 3)}</strong>
                <span>{dayPlan.summary?.calories || 0} kcal</span>
              </button>
            ))}
          </div>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>{currentDay.day} Schedule</h3>
                <p>{currentDay.meals?.length || 0} planned meals with approximate portions &amp; macros.</p>
              </div>
              <div className="day-macro-totals">
                <span><strong>{currentDay.summary?.calories}</strong> kcal</span>
                <span><strong>{currentDay.summary?.protein}g</strong> P</span>
                <span><strong>{currentDay.summary?.carbs}g</strong> C</span>
                <span><strong>{currentDay.summary?.fat}g</strong> F</span>
              </div>
            </div>

            <div className="meal-detail-list">
              {(currentDay.meals || []).map((meal) => (
                <article className="meal-detail-card" key={meal.meal}>
                  <div className="meal-time-col tone-emerald">
                    <Icon name="clock" size={14} />
                    <strong>{meal.time}</strong>
                    <span>{meal.meal}</span>
                  </div>
                  <div className="meal-detail-body">
                    <h4>
                      {meal.dish}
                      {meal.substituted && <span className="swap-badge">Safe Swap</span>}
                    </h4>
                    <p className="meal-portion-text">{meal.portion}</p>
                    <div className="macro-pill-row">
                      <span className="macro-pill kcal">{meal.calories} kcal</span>
                      <span className="macro-pill pro">{meal.protein}g protein</span>
                      <span className="macro-pill carb">{meal.carbs}g carbs</span>
                      <span className="macro-pill fat">{meal.fat}g fat</span>
                      <span className="macro-pill fib">{meal.fibre}g fibre</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="day-pager">
              <button
                type="button"
                className="btn-outline"
                disabled={safeIndex === 0}
                onClick={() => setSelectedDayIndex((i) => Math.max(0, i - 1))}
              >
                <Icon name="arrowLeft" size={16} /> Previous Day
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={safeIndex >= days.length - 1}
                onClick={() => setSelectedDayIndex((i) => Math.min(days.length - 1, i + 1))}
              >
                Next Day <Icon name="arrowRight" size={16} />
              </button>
            </div>
          </section>
        </>
      ) : (
        <section className="week-overview-grid">
          {days.map((dayPlan, idx) => (
            <article className="card week-day-card" key={dayPlan.day}>
              <div className="week-day-head">
                <div>
                  <h3>{dayPlan.day}</h3>
                  <small>{dayPlan.summary?.calories || 0} kcal • {dayPlan.summary?.protein || 0}g protein</small>
                </div>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setSelectedDayIndex(idx);
                    setViewMode("day");
                  }}
                >
                  Open <Icon name="arrowRight" size={14} />
                </button>
              </div>
              <ul className="week-meal-mini-list">
                {(dayPlan.meals || []).map((m) => (
                  <li key={m.meal}>
                    <span className="mini-meal-label">{m.meal}</span>
                    <span className="mini-meal-dish">{m.dish}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      )}

      {allergies && (
        <div className="alert alert-warning">
          <Icon name="alert" size={18} />
          <span>
            <strong>Allergy reminder:</strong> {allergies}. Always verify individual ingredients and
            packaged labels before preparing meals.
          </span>
        </div>
      )}
    </div>
  );
}
