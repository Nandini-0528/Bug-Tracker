const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Always load backend/.env regardless of where node is invoked from
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const { createApp } = require('./app');
const { connectDB } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;
const app = createApp();
let server;

async function startServer() {
  // Start Express server first so /api/health always responds with diagnostics
  server = app.listen(PORT, () => {
    console.log(`[API] BugTrack backend running at http://localhost:${PORT}`);
    console.log(`[API] Health check available at http://localhost:${PORT}/api/health`);
  });

  try {
    await connectDB(process.env.MONGO_URI);
  } catch (err) {
    console.error('-------------------------------------------------------------');
    console.error('[DB] Could not connect to MongoDB on startup.');
    console.error(`[DB] Reason: ${err.message}`);
    console.error('[DB] Make sure MongoDB is running locally OR update MONGO_URI');
    console.error('     in backend/.env with your MongoDB Atlas connection string.');
    console.error('-------------------------------------------------------------');
  }
}

async function gracefulShutdown(signal) {
  console.log(`\n[API] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close().catch(() => {});
      console.log('[API] Shutdown complete.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();
