const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { calculateNutritionTargets } = require('../utils/nutritionCalc');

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

    const result = calculateNutritionTargets(user);
    if (result.error) {
      return res.status(result.status || 400).json({
        success: false,
        message: result.error
      });
    }

    res.json({
      success: true,
      message: 'Nutrition plan calculated successfully',
      nutrition: result.nutrition
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
