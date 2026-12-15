export default function NutritionView({ profileData, nutritionPlan, nutritionError }) {
  if (!nutritionPlan && !nutritionError) {
    return <p>Calculating your personalized nutrition targets...</p>;
  }

  if (nutritionError) {
    return <p className="error">{nutritionError}</p>;
  }

  const proteinKcal = (nutritionPlan.proteinGrams || 0) * 4;
  const carbsKcal = (nutritionPlan.carbohydratesGrams || 0) * 4;
  const fatKcal = (nutritionPlan.fatGrams || 0) * 9;
  const macroTotalKcal = Math.max(proteinKcal + carbsKcal + fatKcal, 1);

  const proteinPct = Math.round((proteinKcal / macroTotalKcal) * 100);
  const carbsPct = Math.round((carbsKcal / macroTotalKcal) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);

  return (
    <div className="subpage-stack">
      <div className="hero-banner">
        <div>
          <span className="eyebrow">NUTRITION TARGETS</span>
          <h1>{profileData?.goal || "Personalized"} Nutrition Profile</h1>
          <p>
            {profileData?.activityLevel || "Moderate"} activity • {profileData?.dietaryPreference || "Balanced"} diet
          </p>
        </div>
        <span className="week-tag">BMI {nutritionPlan.bmi} • {nutritionPlan.bmiCategory}</span>
      </div>

      <section className="stats">
        <article className="stat-card">
          <div className="stat-top"><span>BMI</span><span className="stat-icon green">⚖️</span></div>
          <h2>{nutritionPlan.bmi}</h2>
          <p><span>Category</span><b>{nutritionPlan.bmiCategory}</b></p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>BMR (Basal Rate)</span><span className="stat-icon purple">⚡</span></div>
          <h2>{nutritionPlan.bmr} <small>kcal</small></h2>
          <p><span>Mifflin-St Jeor</span><b>Resting</b></p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>TDEE (Maintenance)</span><span className="stat-icon blue">🔥</span></div>
          <h2>{nutritionPlan.tdee} <small>kcal</small></h2>
          <p><span>Activity adjusted</span><b>Daily burn</b></p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span>Target Calories</span><span className="stat-icon orange">🎯</span></div>
          <h2>{nutritionPlan.targetCalories} <small>kcal</small></h2>
          <p><span>Goal: {profileData?.goal || "Target"}</span><b>Daily goal</b></p>
        </article>
      </section>

      <div className="profile-cards-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Daily Macronutrients &amp; Hydration</h3>
              <p>Recommended daily intake calculated from your profile</p>
            </div>
          </div>
          <div className="detail-rows">
            <div className="detail-row"><span>Protein</span><strong>{nutritionPlan.proteinGrams} g ({proteinPct}%)</strong></div>
            <div className="detail-row"><span>Carbohydrates</span><strong>{nutritionPlan.carbohydratesGrams} g ({carbsPct}%)</strong></div>
            <div className="detail-row"><span>Fat</span><strong>{nutritionPlan.fatGrams} g ({fatPct}%)</strong></div>
            <div className="detail-row"><span>Dietary Fibre</span><strong>{nutritionPlan.fiberGrams} g</strong></div>
            <div className="detail-row"><span>Daily Water Target</span><strong>{nutritionPlan.waterLitres} L</strong></div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Macro Energy Breakdown</h3>
              <p>Calorie contribution across protein, carbs, and fat</p>
            </div>
          </div>

          <div className="macro-bars">
            <div className="macro-bar-row">
              <div className="macro-bar-label">
                <span>Protein ({proteinKcal} kcal)</span>
                <strong>{proteinPct}%</strong>
              </div>
              <div className="progress purple-progress"><span style={{ width: `${proteinPct}%` }} /></div>
            </div>

            <div className="macro-bar-row">
              <div className="macro-bar-label">
                <span>Carbohydrates ({carbsKcal} kcal)</span>
                <strong>{carbsPct}%</strong>
              </div>
              <div className="progress"><span style={{ width: `${carbsPct}%` }} /></div>
            </div>

            <div className="macro-bar-row">
              <div className="macro-bar-label">
                <span>Fats ({fatKcal} kcal)</span>
                <strong>{fatPct}%</strong>
              </div>
              <div className="progress blue-progress"><span style={{ width: `${fatPct}%` }} /></div>
            </div>
          </div>

          <p className="muted-note">
            Targets are estimated using the Mifflin-St Jeor equation, your activity multiplier, and a ±300 kcal goal adjustment.
          </p>
        </section>
      </div>

      {profileData?.allergies && (
        <div className="banner-allergy">
          <strong>Allergy reminder:</strong> {profileData.allergies}. Always verify food labels and ingredients before preparing meals.
        </div>
      )}
    </div>
  );
}
