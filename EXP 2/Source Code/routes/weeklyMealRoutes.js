const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { calculateNutritionTargets } = require('../utils/nutritionCalc');
const { normalizeDietPreference, getWeeklyMealPlan } = require('../data/mealPlans');

const router = express.Router();

// GENERATE PERSONALIZED WEEKLY MEAL PLAN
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

    const { weeklyPlan, substitutions, scaleFactor, goalTip } = getWeeklyMealPlan(
      dietaryPreference,
      {
        targetCalories,
        goal: user.goal || '',
        allergies: user.allergies || '',
        dietaryRestrictions: user.dietaryRestrictions || ''
      }
    );

    const avgCalories = Math.round(
      weeklyPlan.reduce((sum, d) => sum + d.summary.calories, 0) / Math.max(weeklyPlan.length, 1)
    );

    res.json({
      success: true,
      message: 'Weekly meal plan generated successfully',
      dietaryPreference,
      goal: user.goal || '',
      allergies: user.allergies || '',
      dietaryRestrictions: user.dietaryRestrictions || '',
      targetCalories: targetCalories || avgCalories,
      averageCalories: avgCalories,
      scaleFactor,
      substitutions,
      goalTip,
      weeklyPlan
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
