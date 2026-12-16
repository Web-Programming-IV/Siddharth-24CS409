
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const dietRoutes = require('./routes/dietRoutes');
const mealRoutes = require('./routes/mealRoutes');
const weeklyMealRoutes = require('./routes/weeklyMealRoutes');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/weekly-meals', weeklyMealRoutes);

app.get('/', (req, res) => {
  res.send('Smart Diet Planner Backend is Running!');
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend API is working!'
  });
});

const PORT = process.env.PORT || 5002;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed:', error.message);
  });
