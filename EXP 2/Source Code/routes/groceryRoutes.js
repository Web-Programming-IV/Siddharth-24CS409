const express = require('express');
const User = require('../models/User');
const GroceryState = require('../models/GroceryState');
const authMiddleware = require('../middleware/authMiddleware');
const { normalizeDietPreference, generatePersonalizedGroceryList } = require('../data/mealPlans');

const router = express.Router();

async function getOrCreateGroceryState(userId) {
  let state = await GroceryState.findOne({ userId });
  if (!state) {
    state = await GroceryState.create({ userId });
  }
  return state;
}

// GENERATE PERSONALIZED GROCERY LIST + SAVED STATE
router.get('/generate', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const dietaryPreference = normalizeDietPreference(user.dietaryPreference || 'Vegetarian');
    const { items, substitutions } = generatePersonalizedGroceryList(
      dietaryPreference,
      user.allergies || '',
      user.dietaryRestrictions || ''
    );
    const state = await getOrCreateGroceryState(req.userId);

    res.json({
      success: true,
      dietaryPreference,
      allergies: user.allergies || '',
      substitutions,
      items,
      customItems: state.customItems || [],
      checkedItems: state.checkedItems || []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// TOGGLE GROCERY ITEM CHECKED
router.post('/toggle', authMiddleware, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) {
      return res.status(400).json({ success: false, message: 'Item name is required' });
    }

    const state = await getOrCreateGroceryState(req.userId);
    if (state.checkedItems.includes(name)) {
      state.checkedItems = state.checkedItems.filter((item) => item !== name);
    } else {
      state.checkedItems.push(name);
    }
    await state.save();

    res.json({ success: true, checkedItems: state.checkedItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ADD CUSTOM GROCERY ITEM
router.post('/custom', authMiddleware, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const quantity = String(req.body.quantity || '1 unit').trim();
    const category = String(req.body.category || 'Custom').trim();

    if (!name) {
      return res.status(400).json({ success: false, message: 'Item name is required' });
    }

    const state = await getOrCreateGroceryState(req.userId);
    state.customItems.push({ name, quantity, category });
    await state.save();

    res.status(201).json({ success: true, customItems: state.customItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE CUSTOM GROCERY ITEM
router.delete('/custom/:itemId', authMiddleware, async (req, res) => {
  try {
    const state = await getOrCreateGroceryState(req.userId);
    const item = state.customItems.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Custom item not found' });
    }
    const removedName = item.name;
    item.deleteOne();
    state.checkedItems = state.checkedItems.filter((name) => name !== removedName);
    await state.save();

    res.json({ success: true, customItems: state.customItems, checkedItems: state.checkedItems });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// RESET CHECKED ITEMS
router.post('/reset', authMiddleware, async (req, res) => {
  try {
    const state = await getOrCreateGroceryState(req.userId);
    state.checkedItems = [];
    await state.save();
    res.json({ success: true, checkedItems: [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
