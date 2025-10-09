const path = require('path');
// Load environment variables: prefer backend/.env, then fall back to repo root .env
const backendEnv = path.resolve(__dirname, '../.env');
const repoEnv = path.resolve(__dirname, '../../.env');
if (require('fs').existsSync(backendEnv)) {
  require('dotenv').config({ path: backendEnv });
} else {
  require('dotenv').config({ path: repoEnv });
}

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/database');
const { isDbConnected } = require('./config/database');

// Initialize Express app
const app = express();

// Connect to MongoDB (attempt but don't block server start)
(async () => {
  const ok = await connectDB();
  if (!ok) {
    // eslint-disable-next-line no-console
    console.warn('Continuing without database connection. Some features may be degraded.');
  }
})();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// HTTP request logging for dev
app.use(morgan('dev'));

// Routes (guard require in case routes folder is missing)
try {
  // If you have auth routes, this will mount them. If not, it will skip.
  // eslint-disable-next-line global-require
  const authRoutes = require('./routes/authRoutes');
  if (authRoutes) app.use('/api/auth', authRoutes);
} catch (e) {
  // routes not present — continue without failing
}

// Mount test routes for quick DB verification
try {
  // eslint-disable-next-line global-require
  const testRoutes = require('./routes/testRoutes');
  if (testRoutes) app.use('/api/test', testRoutes);
} catch (e) {
  // ignore
}

// Mount transactions routes
try {
  // eslint-disable-next-line global-require
  const transactionRoutes = require('./routes/transactionRoutes');
  if (transactionRoutes) app.use('/api/transactions', transactionRoutes);
} catch (e) {
  // ignore
}

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Readiness endpoint (reports DB status)
app.get('/api/ready', (req, res) => {
  const dbUp = isDbConnected();
  res.status(200).json({
    success: true,
    dbConnected: dbUp,
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
