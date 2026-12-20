const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bugRoutes = require('./routes/bugRoutes');
const { getDBStatus } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  // Security headers
  app.use(helmet());

  // Configure CORS for local development & production client origins
  const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests without Origin header (curl, Postman, server-to-server)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        const corsError = new Error(`Origin ${origin} is not allowed by CORS policy.`);
        corsError.statusCode = 403;
        return callback(corsError);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // HTTP request logging (skip noisy logs during automated test runs)
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // Root welcome endpoint
  app.get('/', (req, res) => {
    res.json({
      name: 'BugTrack API',
      version: '1.0.0',
      status: 'running',
      endpoints: {
        health: '/api/health',
        bugs: '/api/bugs',
        stats: '/api/bugs/stats',
      },
    });
  });

  // Live API & MongoDB health check
  app.get('/api/health', (req, res) => {
    const db = getDBStatus();
    res.status(db.isConnected ? 200 : 503).json({
      success: db.isConnected,
      status: db.isConnected ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
      database: db,
    });
  });

  // Core BugTrack REST API routes
  app.use('/api/bugs', bugRoutes);

  // Error handling middleware (always registered last)
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
