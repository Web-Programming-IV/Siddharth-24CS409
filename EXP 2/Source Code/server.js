const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const dietRoutes = require('./routes/dietRoutes');
const mealRoutes = require('./routes/mealRoutes');
const weeklyMealRoutes = require('./routes/weeklyMealRoutes');
const trackerRoutes = require('./routes/trackerRoutes');
const groceryRoutes = require('./routes/groceryRoutes');
require('dotenv').config();

const app = express();

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim())
  : null;

app.use(
  cors(
    allowedOrigins
      ? {
          origin: allowedOrigins,
          credentials: true,
        }
      : undefined
  )
);
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/diet', dietRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/weekly-meals', weeklyMealRoutes);
app.use('/api/tracker', trackerRoutes);
app.use('/api/grocery', groceryRoutes);

app.get('/', (req, res) => {
  res.send('Smart Diet Planner Backend is Running!');
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend API is working!',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5002;

if (!process.env.MONGODB_URI) {
  console.error('Missing MONGODB_URI environment variable. Create a .env file from .env.example.');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  })
  .then(() => {
    console.log('MongoDB Connected Successfully!');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed:', error.message);
    process.exit(1);
  });
