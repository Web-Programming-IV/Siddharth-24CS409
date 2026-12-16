const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { normalizeDietPreference, getDailyMealPlan } = require('../data/mealPlans');

const router = express.Router();

// GENERATE DAILY MEAL PLAN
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

    const dietaryPreference = normalizeDietPreference(user.dietaryPreference);
    const { meals, totals } = getDailyMealPlan(dietaryPreference);

    res.json({
      success: true,
      message: 'Daily meal plan generated successfully',
      dietaryPreference,
      goal: user.goal || '',
      allergies: user.allergies || '',
      dailyCalories: totals.calories,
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