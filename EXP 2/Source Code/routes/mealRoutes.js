const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { calculateNutritionTargets } = require('../utils/nutritionCalc');
const { normalizeDietPreference, getDailyMealPlan } = require('../data/mealPlans');

const router = express.Router();

// GENERATE PERSONALIZED DAILY MEAL PLAN
router.get('/generate', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.dietaryPreference) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your dietary preference'
      });
    }

    const calc = calculateNutritionTargets(user);
    const targetCalories = calc.nutrition ? calc.nutrition.targetCalories : null;
    const dietaryPreference = normalizeDietPreference(user.dietaryPreference);

    const { meals, totals, scaleFactor, substitutions, goalTip } = getDailyMealPlan(
      dietaryPreference,
      {
        targetCalories,
        goal: user.goal || '',
        allergies: user.allergies || '',
        dietaryRestrictions: user.dietaryRestrictions || ''
      }
    );

    res.json({
      success: true,
      message: 'Daily meal plan generated successfully',
      dietaryPreference,
      goal: user.goal || '',
      allergies: user.allergies || '',
      dietaryRestrictions: user.dietaryRestrictions || '',
      targetCalories: targetCalories || totals.calories,
      dailyCalories: totals.calories,
      scaleFactor,
      substitutions,
      goalTip,
      totals,
      meals
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
