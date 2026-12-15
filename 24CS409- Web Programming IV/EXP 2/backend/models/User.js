
const mongoose = require('mongoose');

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
    allergies: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
