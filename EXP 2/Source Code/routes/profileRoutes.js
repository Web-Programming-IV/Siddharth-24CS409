const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET USER PROFILE
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// UPDATE USER PROFILE
router.put('/', authMiddleware, async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'age',
      'gender',
      'height',
      'weight',
      'activityLevel',
      'goal',
      'dietaryPreference',
      'exercise',
      'workoutFrequency',
      'allergies',
      'dietaryRestrictions'
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'name') {
          const trimmed = String(req.body[field]).trim();
          if (!trimmed) return;
          updates.name = trimmed;
          return;
        }
        if (['age', 'height', 'weight'].includes(field)) {
          const num = Number(req.body[field]);
          if (Number.isFinite(num)) updates[field] = num;
          return;
        }
        updates[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.settings && typeof req.body.settings === 'object') {
      const s = req.body.settings;
      if (s.dailyWaterGoalMl !== undefined) {
        if (s.dailyWaterGoalMl === null || s.dailyWaterGoalMl === '') {
          updates['settings.dailyWaterGoalMl'] = null;
        } else {
          const ml = Number(s.dailyWaterGoalMl);
          if (Number.isFinite(ml) && ml >= 1000 && ml <= 6000) {
            updates['settings.dailyWaterGoalMl'] = Math.round(ml);
          }
        }
      }
      if (typeof s.mealReminders === 'boolean') updates['settings.mealReminders'] = s.mealReminders;
      if (typeof s.hydrationReminders === 'boolean') updates['settings.hydrationReminders'] = s.hydrationReminders;
      if (typeof s.motivationalQuotes === 'boolean') updates['settings.motivationalQuotes'] = s.motivationalQuotes;
      if (['metric', 'imperial'].includes(s.unitSystem)) updates['settings.unitSystem'] = s.unitSystem;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
