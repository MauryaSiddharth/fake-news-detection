/**
 * Fake News Detection Backend — Express Server
 * Project: B.Tech Final Year Project (Fake News Detection Using Deep Learning)
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { connectDB } = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const pythonWorkerManager = require('./services/pythonWorkerManager');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet());

// CORS configuration for frontend integration
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiter
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  const workerStatus = pythonWorkerManager.getStatus();
  res.status(200).json({
    status: 'ok',
    service: 'Fake News Detection API',
    timestamp: new Date().toISOString(),
    worker: {
      ready: workerStatus.ready,
      mockMode: workerStatus.mockMode,
      modelLoaded: workerStatus.modelLoaded,
    },
  });
});

app.get('/api/health', (req, res) => {
  const workerStatus = pythonWorkerManager.getStatus();
  res.status(200).json({
    status: 'ok',
    service: 'Fake News Detection API',
    timestamp: new Date().toISOString(),
    worker: {
      ready: workerStatus.ready,
      mockMode: workerStatus.mockMode,
      modelLoaded: workerStatus.modelLoaded,
    },
  });
});

// Mount Central API Routes
app.use('/api', routes);

// 404 Handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Cannot ${req.method} ${req.originalUrl}. Route not found.`,
  });
});

// Central Error Handler
app.use(errorHandler);

// Server bootstrap function
const startServer = async () => {
  console.log('\n======================================================');
  console.log('🚀 Initializing Fake News Detection Backend...');
  console.log('======================================================');

  // Connect to MongoDB Atlas
  await connectDB();

  // Start persistent Python inference worker
  pythonWorkerManager.start();

  const server = app.listen(PORT, () => {
    console.log(`📡 Backend Server listening on http://localhost:${PORT}`);
    console.log(`📚 API base URL: http://localhost:${PORT}/api`);
    console.log(`🩺 Health check: http://localhost:${PORT}/health`);
    console.log('======================================================\n');
  });

  // Graceful shutdown handling
  const shutdown = () => {
    console.log('\nReceived shutdown signal, terminating server gracefully...');
    pythonWorkerManager.shutdown();
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
};

// Start server if run directly (not when imported in tests)
if (require.main === module) {
  startServer();
}

module.exports = app;
