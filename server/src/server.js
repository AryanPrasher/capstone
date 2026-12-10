import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from server directory or current working directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import app from './app.js';
import { connectDatabase, closeDatabase } from './config/database.js';

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    // Attempt database connection with descriptive logging and automatic retry
    const attemptDbConnect = async () => {
      try {
        await connectDatabase();
      } catch (dbErr) {
        console.warn('⚠️ MongoDB connection could not be established immediately:', dbErr.message);
        console.warn('👉 If using MongoDB Atlas: check your network access and ensure your current IP is whitelisted (or allow 0.0.0.0/0).');
        console.warn('👉 If using local MongoDB: ensure your MongoDB service or mongod is running.');
        console.warn('🔄 Retrying MongoDB connection in 10 seconds...');
        setTimeout(attemptDbConnect, 10000).unref();
      }
    };

    await attemptDbConnect();

    const server = app.listen(port, () => {
      console.log(`🚀 API listening on port ${port} (Environment: ${process.env.NODE_ENV || 'development'})`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`❌ Port ${port} is already in use by another process.`);
        console.error(`👉 Solution: Stop the existing process using port ${port}, or change PORT in server/.env (e.g. PORT=5001).`);
      } else {
        console.error('❌ Server listener error:', err.message);
      }
      process.exit(1);
    });

    // Graceful process shutdown handler
    const gracefulShutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Initiating graceful shutdown...`);

      server.close(async () => {
        console.log('📡 HTTP server stopped accepting connections.');
        try {
          await closeDatabase();
          console.log('✅ Graceful shutdown completed cleanly.');
          process.exit(0);
        } catch (err) {
          console.error('❌ Error during database teardown:', err.message);
          process.exit(1);
        }
      });

      // Force terminate if shutdown hangs longer than 10s
      setTimeout(() => {
        console.error('⚠️ Shutdown timeout exceeded. Forcing process exit.');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  } catch (error) {
    console.error('❌ Server startup aborted due to fatal error:', error.message);
    process.exit(1);
  }
}

startServer();
