const mongoose = require('mongoose');

const waterEntrySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    loggedAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const mealLogSchema = new mongoose.Schema(
  {
    meal: { type: String, required: true },
    dish: { type: String, default: '' },
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 },
    fibre: { type: Number, default: 0 },
    loggedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const dailyLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    date: {
      type: String,
      required: true
    },
    waterMl: {
      type: Number,
      default: 0,
      min: 0
    },
    waterEntries: {
      type: [waterEntrySchema],
      default: []
    },
    completedMeals: {
      type: [String],
      default: []
    },
    mealLogs: {
      type: [mealLogSchema],
      default: []
    },
    caloriesConsumed: { type: Number, default: 0 },
    proteinConsumed: { type: Number, default: 0 },
    carbsConsumed: { type: Number, default: 0 },
    fatConsumed: { type: Number, default: 0 },
    fibreConsumed: { type: Number, default: 0 },
    weightKg: {
      type: Number,
      default: null
    }
  },
  { timestamps: true }
);

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('DailyLog', dailyLogSchema);
