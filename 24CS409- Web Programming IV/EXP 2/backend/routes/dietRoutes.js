
const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GENERATE PERSONALIZED NUTRITION PLAN
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { age, gender, height, weight, activityLevel, goal } = user;

    if (!age || !gender || !height || !weight || !activityLevel || !goal) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your profile first'
      });
    }

    if (age < 18 || height <= 0 || weight <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid adult profile details'
      });
    }

    // 1. BMI CALCULATION
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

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

    // 2. BMR CALCULATION (MIFFLIN-ST JEOR)
    let bmr;
    const normalizedGender = gender.toLowerCase();

    if (normalizedGender === 'male') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else if (normalizedGender === 'female') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    } else if (normalizedGender === 'other') {
      bmr = (10 * weight) + (6.25 * height) - (5 * age) - 78;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid gender selection'
      });
    }

    // 3. ACTIVITY MULTIPLIER
    const activityFactors = {
      sedentary: 1.2,
      light: 1.375,
      'lightly active': 1.375,
      moderate: 1.55,
      'moderately active': 1.55,
      active: 1.725,
      'very active': 1.9
    };

    const activityFactor =
      activityFactors[activityLevel.toLowerCase()];

    if (!activityFactor) {
      return res.status(400).json({
        success: false,
        message: 'Invalid activity level'
      });
    }

    // 4. TOTAL DAILY ENERGY EXPENDITURE
    const tdee = bmr * activityFactor;

    // 5. DAILY TARGET CALORIES
    let calorieAdjustment;

    const normalizedGoal = goal.toLowerCase();

    if (normalizedGoal === 'weight gain') {
      calorieAdjustment = 300;
    } else if (normalizedGoal === 'weight loss') {
      calorieAdjustment = -300;
    } else if (
      normalizedGoal === 'maintain weight' ||
      normalizedGoal === 'maintenance'
    ) {
      calorieAdjustment = 0;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid fitness goal'
      });
    }

    const targetCalories = Math.round(tdee + calorieAdjustment);

    // 6. MACRONUTRIENT CALCULATIONS
    const proteinGrams = Math.round(weight * 1.6);
    const fatGrams = Math.round((targetCalories * 0.25) / 9);
    const carbsGrams = Math.round(
      (targetCalories - (proteinGrams * 4) - (fatGrams * 9)) / 4
    );

    // 7. DAILY FIBER TARGET
    const fiberGrams = Math.round((targetCalories / 1000) * 14);

    // 8. DAILY WATER ESTIMATE
    const waterLitres = Number((weight * 0.035).toFixed(2));

    res.json({
      success: true,
      message: 'Nutrition plan calculated successfully',
      nutrition: {
        bmi: Number(bmi.toFixed(1)),
        bmiCategory,
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        targetCalories,
        proteinGrams,
        carbohydratesGrams: carbsGrams,
        fatGrams,
        fiberGrams,
        waterLitres
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
