const express = require('express');
const cors = require('cors');
const path = require('path');
const { error } = require('./utils/response');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static profile uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const scanRoutes = require('./routes/scan');
const rewardRoutes = require('./routes/rewards');
const facilityRoutes = require('./routes/facilities');
const scheduleRoutes = require('./routes/schedule');
const educationRoutes = require('./routes/education');
const settingsRoutes = require('./routes/settings');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/settings', settingsRoutes);

// Fallback Route
app.use('*', (req, res) => {
    return error(res, 'API Endpoint Not Found', 404);
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err.stack);
    return error(res, err.message || 'Internal Server Error', 500);
});

module.exports = app;
