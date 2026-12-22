const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    dailyWaterGoalMl: {
      type: Number,
      default: null,
      min: 1000,
      max: 6000
    },
    mealReminders: {
      type: Boolean,
      default: true
    },
    hydrationReminders: {
      type: Boolean,
      default: true
    },
    motivationalQuotes: {
      type: Boolean,
      default: true
    },
    unitSystem: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric'
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    age: {
      type: Number
    },
    gender: {
      type: String
    },
    height: {
      type: Number
    },
    weight: {
      type: Number
    },
    activityLevel: {
      type: String
    },
    goal: {
      type: String
    },
    dietaryPreference: {
      type: String
    },
    exercise: {
      type: String
    },
    workoutFrequency: {
      type: String
    },
    allergies: {
      type: String,
      default: ''
    },
    dietaryRestrictions: {
      type: String,
      default: ''
    },
    settings: {
      type: settingsSchema,
      default: () => ({})
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
