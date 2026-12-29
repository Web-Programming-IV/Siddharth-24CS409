import { useState } from "react";
import { Icon } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";
import {
  BarTrendChart,
  BmiGauge,
  LineTrendChart,
  MacroDonutChart,
} from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Charts";

export default function NutritionView({
  profileData,
  nutritionPlan,
  nutritionError,
  historyData,
  historyRange,
  onChangeRange,
  onLogWeight,
  loading,
}) {
  const [weightInput, setWeightInput] = useState("");
  const [weightSaving, setWeightSaving] = useState(false);

  if (loading && !nutritionPlan) {
    return (
      <div className="subpage-stack">
        <div className="skeleton skeleton-hero" />
        <div className="skeleton-grid-4">
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      </div>
    );
  }

  if (nutritionError && !nutritionPlan) {
    return (
      <div className="empty-state card">
        <div className="empty-icon"><Icon name="alert" size={28} /></div>
        <h3>Nutrition analytics unavailable</h3>
        <p>{nutritionError}</p>
      </div>
    );
  }

  if (!nutritionPlan) return null;

  const series = historyData?.series || [];
  const summary = historyData?.summary || { activeDays: 0, avgCalories: 0, avgWaterMl: 0, avgProtein: 0, streak: 0 };
  const weightPoints = (historyData?.weightPoints || []).map((pt) => ({
    label: new Date(`${pt.date}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: pt.weightKg,
  }));

  const calorieChartData = series.slice(-14).map((d, idx, arr) => ({
    label: new Date(`${d.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
    fullLabel: d.date,
    value: d.caloriesConsumed || 0,
    highlight: idx === arr.length - 1,
    met: (d.caloriesConsumed || 0) >= nutritionPlan.targetCalories * 0.85,
  }));

  const waterChartData = series.slice(-14).map((d, idx, arr) => ({
    label: new Date(`${d.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
    fullLabel: d.date,
    value: d.waterMl || 0,
    highlight: idx === arr.length - 1,
    met: (d.waterMl || 0) >= (nutritionPlan.waterGoalMl || 2000),
  }));

  const handleWeightSubmit = async (e) => {
    e.preventDefault();
    const val = Number(weightInput);
    if (!Number.isFinite(val) || val < 25 || val > 350 || !onLogWeight) return;
    setWeightSaving(true);
    try {
      await onLogWeight(val);
      setWeightInput("");
    } finally {
      setWeightSaving(false);
    }
  };

  return (
    <div className="subpage-stack">
      <div className="analytics-top-bar">
        <div>
          <span className="section-eyebrow">NUTRITION ANALYTICS</span>
          <h2>Metabolism, Macros &amp; Progress</h2>
        </div>
        {onChangeRange && (
          <div className="segmented-toggle segmented-light">
            <button
              type="button"
              className={historyRange === 7 ? "active" : ""}
              onClick={() => onChangeRange(7)}
            >
              7 Days
            </button>
            <button
              type="button"
              className={historyRange === 30 ? "active" : ""}
              onClick={() => onChangeRange(30)}
            >
              30 Days
            </button>
          </div>
        )}
      </div>

      {/* Metabolic KPI Strip */}
      <section className="kpi-grid-4">
        <article className="kpi-card">
          <div className="kpi-top">
            <span>BMR (Resting Burn)</span>
            <span className="kpi-icon tone-purple"><Icon name="zap" size={17} /></span>
          </div>
          <strong>{nutritionPlan.bmr.toLocaleString()} <small>kcal</small></strong>
          <span className="kpi-sub">Mifflin-St Jeor baseline</span>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span>TDEE (Maintenance)</span>
            <span className="kpi-icon tone-blue"><Icon name="activity" size={17} /></span>
          </div>
          <strong>{nutritionPlan.tdee.toLocaleString()} <small>kcal</small></strong>
          <span className="kpi-sub">{profileData?.activityLevel || "Moderate"} activity factor</span>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span>Daily Calorie Goal</span>
            <span className="kpi-icon tone-amber"><Icon name="target" size={17} /></span>
          </div>
          <strong>{nutritionPlan.targetCalories.toLocaleString()} <small>kcal</small></strong>
          <span className="kpi-sub">{profileData?.goal || "Balanced"}</span>
        </article>
        <article className="kpi-card">
          <div className="kpi-top">
            <span>Tracking Streak</span>
            <span className="kpi-icon tone-emerald"><Icon name="award" size={17} /></span>
          </div>
          <strong>{summary.streak} <small>{summary.streak === 1 ? "day" : "days"}</small></strong>
          <span className="kpi-sub">Avg {summary.avgCalories.toLocaleString()} kcal / active day</span>
        </article>
      </section>

      {/* BMI + Macro Donut */}
      <div className="analytics-grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Body Mass Index (BMI)</h3>
              <p>{nutritionPlan.goalStrategy}</p>
            </div>
            {nutritionPlan.healthyWeightRange && (
              <span className="pill-tag">
                Healthy: {nutritionPlan.healthyWeightRange.min}–{nutritionPlan.healthyWeightRange.max} kg
              </span>
            )}
          </div>
          <BmiGauge bmi={nutritionPlan.bmi} category={nutritionPlan.bmiCategory} />
          <div className="kv-list" style={{ marginTop: 18 }}>
            <div className="kv-row"><span>Daily Dietary Fibre</span><strong>{nutritionPlan.fiberGrams} g</strong></div>
            <div className="kv-row"><span>Recommended Water</span><strong>{nutritionPlan.waterLitres} L / day</strong></div>
            <div className="kv-row"><span>Goal Adjustment</span><strong>{nutritionPlan.calorieAdjustment > 0 ? `+${nutritionPlan.calorieAdjustment}` : nutritionPlan.calorieAdjustment || 0} kcal</strong></div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Target Macro Energy Distribution</h3>
              <p>Calories contributed by protein, carbs, and healthy fats.</p>
            </div>
          </div>
          <MacroDonutChart
            protein={nutritionPlan.proteinGrams}
            carbs={nutritionPlan.carbohydratesGrams}
            fat={nutritionPlan.fatGrams}
            centerValue={nutritionPlan.targetCalories}
            centerLabel="target kcal"
          />
          <div className="avg-strip">
            <div>
              <span>Avg Protein</span>
              <strong>{summary.avgProtein} g</strong>
            </div>
            <div>
              <span>Avg Water</span>
              <strong>{(summary.avgWaterMl / 1000).toFixed(2)} L</strong>
            </div>
            <div>
              <span>Active Days</span>
              <strong>{summary.activeDays} / {historyRange || 7}</strong>
            </div>
          </div>
        </section>
      </div>

      {/* Real MongoDB Trend Charts */}
      <div className="analytics-grid-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Calorie Intake History</h3>
              <p>Meals logged across your last {Math.min(calorieChartData.length || 7, 14)} days</p>
            </div>
            <span className="pill-tag">MONGODB LOGS</span>
          </div>
          <BarTrendChart
            data={calorieChartData}
            targetValue={nutritionPlan.targetCalories}
            unit="kcal"
            height={195}
          />
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Hydration History</h3>
              <p>Daily water intake in millilitres</p>
            </div>
            <span className="pill-tag blue-tag">WATER</span>
          </div>
          <BarTrendChart
            data={waterChartData}
            targetValue={nutritionPlan.waterGoalMl || Math.round(nutritionPlan.waterLitres * 1000)}
            unit="ml"
            color="#2577B5"
            accentColor="#1D5F92"
            mutedColor="#CBE3F5"
            height={195}
          />
        </section>
      </div>

      {/* Body Weight Progress Tracker */}
      <section className="card">
        <div className="card-head">
          <div>
            <h3>Weight Progress Trend</h3>
            <p>Log your weight periodically to visualize long-term progress.</p>
          </div>
          <form className="inline-weight-form" onSubmit={handleWeightSubmit}>
            <input
              type="number"
              step="0.1"
              min="25"
              max="350"
              placeholder={profileData?.weight ? `Current: ${profileData.weight} kg` : "Enter weight (kg)"}
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={weightSaving || !weightInput}>
              {weightSaving ? "Saving..." : "Log Weight"}
            </button>
          </form>
        </div>
        <LineTrendChart data={weightPoints} unit="kg" color="#176B45" height={190} />
      </section>
    </div>
  );
}
