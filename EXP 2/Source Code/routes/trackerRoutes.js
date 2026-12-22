const express = require('express');
const DailyLog = require('../models/DailyLog');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function normalizeDateParam(raw) {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return getTodayDateString();
}

function recomputeMacros(log) {
  const totals = (log.mealLogs || []).reduce(
    (acc, entry) => ({
      calories: acc.calories + (Number(entry.calories) || 0),
      protein: acc.protein + (Number(entry.protein) || 0),
      carbs: acc.carbs + (Number(entry.carbs) || 0),
      fat: acc.fat + (Number(entry.fat) || 0),
      fibre: acc.fibre + (Number(entry.fibre) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
  );
  log.caloriesConsumed = Math.round(totals.calories);
  log.proteinConsumed = Math.round(totals.protein);
  log.carbsConsumed = Math.round(totals.carbs);
  log.fatConsumed = Math.round(totals.fat);
  log.fibreConsumed = Math.round(totals.fibre);
}

async function getOrCreateDailyLog(userId, date) {
  let log = await DailyLog.findOne({ userId, date });
  if (!log) {
    log = await DailyLog.create({ userId, date });
  }
  return log;
}

// GET TODAY'S TRACKER LOG
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const date = normalizeDateParam(req.query.date);
    const log = await getOrCreateDailyLog(req.userId, date);
    res.json({ success: true, log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE WATER INTAKE (add delta, set exact ml, undo, or reset)
router.post('/water', authMiddleware, async (req, res) => {
  try {
    const date = normalizeDateParam(req.body.date);
    const log = await getOrCreateDailyLog(req.userId, date);

    if (req.body.reset === true) {
      log.waterMl = 0;
      log.waterEntries = [];
    } else if (req.body.undo === true) {
      const removed = log.waterEntries.pop();
      if (removed) {
        log.waterMl = Math.max(0, log.waterMl - (Number(removed.amount) || 0));
      } else {
        log.waterMl = Math.max(0, log.waterMl - 250);
      }
    } else if (req.body.setMl !== undefined) {
      const target = Math.max(0, Math.min(10000, Math.round(Number(req.body.setMl) || 0)));
      const diff = target - log.waterMl;
      log.waterMl = target;
      if (diff > 0) {
        log.waterEntries.push({ amount: diff, loggedAt: new Date() });
      }
    } else {
      const amount = Math.round(Number(req.body.amount));
      if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 3000) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid water amount between 1 and 3000 ml'
        });
      }
      log.waterMl = Math.max(0, Math.min(10000, log.waterMl + amount));
      if (amount > 0) {
        log.waterEntries.push({ amount, loggedAt: new Date() });
      }
    }

    await log.save();
    res.json({ success: true, log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// TOGGLE MEAL COMPLETION
router.post('/meals/toggle', authMiddleware, async (req, res) => {
  try {
    const date = normalizeDateParam(req.body.date);
    const mealName = String(req.body.meal || '').trim();
    if (!mealName) {
      return res.status(400).json({ success: false, message: 'Meal name is required' });
    }

    const log = await getOrCreateDailyLog(req.userId, date);
    const alreadyDone = log.completedMeals.includes(mealName);

    if (alreadyDone) {
      log.completedMeals = log.completedMeals.filter((m) => m !== mealName);
      log.mealLogs = log.mealLogs.filter((m) => m.meal !== mealName);
    } else {
      log.completedMeals.push(mealName);
      log.mealLogs = log.mealLogs.filter((m) => m.meal !== mealName);
      log.mealLogs.push({
        meal: mealName,
        dish: String(req.body.dish || ''),
        calories: Number(req.body.calories) || 0,
        protein: Number(req.body.protein) || 0,
        carbs: Number(req.body.carbs) || 0,
        fat: Number(req.body.fat) || 0,
        fibre: Number(req.body.fibre) || 0,
        loggedAt: new Date()
      });
    }

    recomputeMacros(log);
    await log.save();
    res.json({ success: true, log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// LOG BODY WEIGHT FOR ANALYTICS
router.post('/weight', authMiddleware, async (req, res) => {
  try {
    const date = normalizeDateParam(req.body.date);
    const weightKg = Number(req.body.weightKg);
    if (!Number.isFinite(weightKg) || weightKg < 25 || weightKg > 350) {
      return res.status(400).json({
        success: false,
        message: 'Weight must be between 25 and 350 kg'
      });
    }

    const log = await getOrCreateDailyLog(req.userId, date);
    log.weightKg = Number(weightKg.toFixed(1));
    await log.save();

    if (req.body.updateProfile !== false) {
      await User.findByIdAndUpdate(req.userId, { $set: { weight: Number(weightKg.toFixed(1)) } });
    }

    res.json({ success: true, message: 'Weight logged successfully', log });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET TRACKER HISTORY (7 or 30 days)
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 7, 1), 90);
    const today = new Date();
    const dates = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const logs = await DailyLog.find({
      userId: req.userId,
      date: { $gte: dates[0], $lte: dates[dates.length - 1] }
    }).sort({ date: 1 });

    const byDate = new Map(logs.map((l) => [l.date, l]));

    const series = dates.map((date) => {
      const existing = byDate.get(date);
      return {
        date,
        waterMl: existing?.waterMl || 0,
        caloriesConsumed: existing?.caloriesConsumed || 0,
        proteinConsumed: existing?.proteinConsumed || 0,
        carbsConsumed: existing?.carbsConsumed || 0,
        fatConsumed: existing?.fatConsumed || 0,
        fibreConsumed: existing?.fibreConsumed || 0,
        mealsCompleted: existing?.completedMeals?.length || 0,
        weightKg: existing?.weightKg ?? null,
      };
    });

    const activeDays = series.filter((d) => d.caloriesConsumed > 0 || d.waterMl > 0);
    const avgCalories = activeDays.length
      ? Math.round(activeDays.reduce((s, d) => s + d.caloriesConsumed, 0) / activeDays.length)
      : 0;
    const avgWaterMl = activeDays.length
      ? Math.round(activeDays.reduce((s, d) => s + d.waterMl, 0) / activeDays.length)
      : 0;
    const avgProtein = activeDays.length
      ? Math.round(activeDays.reduce((s, d) => s + d.proteinConsumed, 0) / activeDays.length)
      : 0;

    // Streak count ending today
    let streak = 0;
    for (let i = series.length - 1; i >= 0; i -= 1) {
      if (series[i].mealsCompleted > 0 || series[i].waterMl >= 500) {
        streak += 1;
      } else {
        break;
      }
    }

    const weightPoints = series
      .filter((d) => d.weightKg !== null)
      .map((d) => ({ date: d.date, weightKg: d.weightKg }));

    res.json({
      success: true,
      days,
      series,
      weightPoints,
      summary: {
        activeDays: activeDays.length,
        avgCalories,
        avgWaterMl,
        avgProtein,
        streak
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
