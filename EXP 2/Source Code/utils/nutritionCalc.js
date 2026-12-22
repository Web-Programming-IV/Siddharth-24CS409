const ACTIVITY_FACTORS = {
  sedentary: 1.2,
  light: 1.375,
  'lightly active': 1.375,
  moderate: 1.55,
  'moderately active': 1.55,
  active: 1.725,
  'very active': 1.9
};

function calculateNutritionTargets(user) {
  const { age, gender, height, weight, activityLevel, goal } = user || {};

  if (!age || !gender || !height || !weight || !activityLevel || !goal) {
    return { error: 'Please complete your profile first', status: 400 };
  }

  const numAge = Number(age);
  const numHeight = Number(height);
  const numWeight = Number(weight);

  if (!Number.isFinite(numAge) || numAge < 18 || numAge > 110 || numHeight <= 0 || numWeight <= 0) {
    return { error: 'Please enter valid adult profile details', status: 400 };
  }

  // 1. BMI
  const heightInMeters = numHeight / 100;
  const bmi = numWeight / (heightInMeters * heightInMeters);

  let bmiCategory;
  if (bmi < 18.5) {
    bmiCategory = 'Underweight';
  } else if (bmi < 25) {
    bmiCategory = 'Normal weight';
  } else if (bmi < 30) {
    bmiCategory = 'Overweight';
  } else {
    bmiCategory = 'Obesity range';
  }

  // 2. BMR (Mifflin-St Jeor)
  const normalizedGender = String(gender).trim().toLowerCase();
  let bmr;
  if (normalizedGender === 'male') {
    bmr = 10 * numWeight + 6.25 * numHeight - 5 * numAge + 5;
  } else if (normalizedGender === 'female') {
    bmr = 10 * numWeight + 6.25 * numHeight - 5 * numAge - 161;
  } else if (normalizedGender === 'other') {
    bmr = 10 * numWeight + 6.25 * numHeight - 5 * numAge - 78;
  } else {
    return { error: 'Invalid gender selection', status: 400 };
  }

  // 3. Activity multiplier
  const activityFactor = ACTIVITY_FACTORS[String(activityLevel).trim().toLowerCase()];
  if (!activityFactor) {
    return { error: 'Invalid activity level', status: 400 };
  }

  // 4. TDEE
  const tdee = bmr * activityFactor;

  // 5. Calorie adjustment based on fitness goal
  const normalizedGoal = String(goal).trim().toLowerCase();
  let calorieAdjustment = 0;
  let proteinPerKg = 1.6;
  let goalStrategy = 'Balanced energy intake to maintain your current healthy weight.';

  if (normalizedGoal === 'weight gain') {
    calorieAdjustment = 350;
    proteinPerKg = 1.8;
    goalStrategy = 'Controlled calorie surplus with extra protein to support lean muscle gain.';
  } else if (normalizedGoal === 'weight loss') {
    calorieAdjustment = -400;
    proteinPerKg = 1.75;
    goalStrategy = 'Sustainable calorie deficit prioritizing protein and fibre to preserve muscle and keep you full.';
  } else if (normalizedGoal === 'maintain weight' || normalizedGoal === 'maintenance') {
    calorieAdjustment = 0;
    proteinPerKg = 1.6;
    goalStrategy = 'Steady maintenance calories with balanced macros to sustain daily energy.';
  } else if (normalizedGoal === 'general fitness') {
    calorieAdjustment = 0;
    proteinPerKg = 1.65;
    goalStrategy = 'Performance-focused balanced nutrition supporting endurance, recovery, and overall wellness.';
  } else {
    return { error: 'Invalid fitness goal', status: 400 };
  }

  const targetCalories = Math.max(1200, Math.round(tdee + calorieAdjustment));

  // 6. Macros (with safe floor so carbs never turn negative)
  const proteinGrams = Math.min(Math.round(numWeight * proteinPerKg), Math.round((targetCalories * 0.35) / 4));
  const fatGrams = Math.round((targetCalories * 0.25) / 9);
  const carbsGrams = Math.max(60, Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4));

  // 7. Fibre & Water
  const fiberGrams = Math.round((targetCalories / 1000) * 14);
  const customWaterMl = user?.settings?.dailyWaterGoalMl;
  const computedWaterLitres = Number(Math.min(Math.max(numWeight * 0.035, 1.5), 4.5).toFixed(2));
  const waterLitres = customWaterMl ? Number((customWaterMl / 1000).toFixed(2)) : computedWaterLitres;

  // Ideal healthy weight range for user height (BMI 18.5 - 24.9)
  const minHealthyWeight = Number((18.5 * heightInMeters * heightInMeters).toFixed(1));
  const maxHealthyWeight = Number((24.9 * heightInMeters * heightInMeters).toFixed(1));

  return {
    nutrition: {
      bmi: Number(bmi.toFixed(1)),
      bmiCategory,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      calorieAdjustment,
      targetCalories,
      proteinGrams,
      carbohydratesGrams: carbsGrams,
      fatGrams,
      fiberGrams,
      waterLitres,
      waterGoalMl: Math.round(waterLitres * 1000),
      goalStrategy,
      healthyWeightRange: { min: minHealthyWeight, max: maxHealthyWeight }
    }
  };
}

module.exports = {
  ACTIVITY_FACTORS,
  calculateNutritionTargets
};
