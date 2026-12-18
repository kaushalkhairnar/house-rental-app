require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { readDb } = require('./data/store');

const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const favoriteRoutes = require('./routes/favorites');
const bookingRoutes = require('./routes/bookings');
const cardRoutes = require('./routes/cards');
const notificationRoutes = require('./routes/notifications');
const chatRoutes = require('./routes/chats');
const profileRoutes = require('./routes/profile');

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Simple request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Ensure database is initialized on startup
readDb();

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'housely-backend',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/cards', cardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/profile', profileRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Housely Node.js API server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
