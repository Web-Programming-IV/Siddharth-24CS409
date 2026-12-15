
const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { normalizeDietPreference, getWeeklyMealPlan } = require('../data/mealPlans');

const router = express.Router();

// GENERATE WEEKLY MEAL PLAN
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
    const weeklyPlan = getWeeklyMealPlan(dietaryPreference);

    res.json({
      success: true,
      message: 'Weekly meal plan generated successfully',
      dietaryPreference,
      allergies: user.allergies || '',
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

