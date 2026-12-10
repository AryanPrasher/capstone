import mongoose from 'mongoose';
import { seedDefaultCollections } from './seedDatabase.js';

// Track connection state
let isConnected = false;

/**
 * Validates the MongoDB connection URI link.
 * Fails fast with descriptive error messages if missing or misconfigured.
 *
 * @param {string|undefined} uri
 * @returns {string} Clean, validated MongoDB connection URI
 */
export function validateMongoUri(uri) {
  if (!uri || typeof uri !== 'string' || !uri.trim()) {
    throw new Error(
      'MONGODB_URI environment variable is missing. ' +
      'Please specify a valid MongoDB connection link in your .env file ' +
      '(e.g. mongodb://localhost:27017/skillsync or mongodb+srv://<user>:<password>@cluster0.mongodb.net/skillsync).'
    );
  }

  const cleanUri = uri.trim();

  // Guard against unconfigured placeholder tokens
  if (
    cleanUri.includes('USERNAME:PASSWORD') ||
    cleanUri.includes('<username>') ||
    cleanUri.includes('<password>')
  ) {
    throw new Error(
      'MONGODB_URI contains unconfigured placeholder tokens (e.g. USERNAME:PASSWORD or <password>). ' +
      'Please update your .env file with your actual database credentials.'
    );
  }

  // Validate protocol
  if (!cleanUri.startsWith('mongodb://') && !cleanUri.startsWith('mongodb+srv://')) {
    throw new Error(
      `Invalid MongoDB URI protocol in "${cleanUri}". URI must start with "mongodb://" or "mongodb+srv://".`
    );
  }

  return cleanUri;
}

/**
 * Resolves connection options configured via environment variables
 * with production-ready defaults.
 */
export function getMongoOptions() {
  const options = {
    maxPoolSize: process.env.MONGODB_MAX_POOL_SIZE ? parseInt(process.env.MONGODB_MAX_POOL_SIZE, 10) : 10,
    minPoolSize: process.env.MONGODB_MIN_POOL_SIZE ? parseInt(process.env.MONGODB_MIN_POOL_SIZE, 10) : 2,
    serverSelectionTimeoutMS: process.env.MONGODB_TIMEOUT_MS ? parseInt(process.env.MONGODB_TIMEOUT_MS, 10) : 15000,
    autoIndex: process.env.NODE_ENV !== 'production'
  };

  if (process.env.MONGODB_DB_NAME && process.env.MONGODB_DB_NAME.trim()) {
    options.dbName = process.env.MONGODB_DB_NAME.trim();
  }

  return options;
}

/**
 * Connects to MongoDB using the configured connection URI link.
 * Reuses existing pool if already connected.
 *
 * @returns {Promise<mongoose.Connection>}
 */
export async function connectDatabase() {
  // Reuse existing connection if active
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = validateMongoUri(process.env.MONGODB_URI);
  const options = getMongoOptions();

  try {
    const maskedUri = uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@');
    console.log(`🔌 Connecting to MongoDB via URI: ${maskedUri}...`);

    const conn = await mongoose.connect(uri, options);
    isConnected = true;

    const dbName = conn.connection.name || options.dbName || 'default';
    const host = conn.connection.host || 'remote';
    console.log(`✅ MongoDB connected successfully to database "${dbName}" on host "${host}".`);

    // Seed baseline Benchmark & Opportunity collections if empty
    await seedDefaultCollections();

    // Attach lifecycle event listeners once
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB runtime error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected from server.');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected successfully.');
      isConnected = true;
    });

    return conn.connection;
  } catch (error) {
    isConnected = false;
    console.error('❌ MongoDB connection failed:', error.message);
    throw error;
  }
}

/**
 * Gracefully closes the MongoDB connection pool.
 */
export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close(false);
    isConnected = false;
    console.log('🔒 MongoDB connection closed cleanly.');
  }
}

/**
 * Checks whether the database connection is currently active.
 *
 * @returns {boolean}
 */
export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export default {
  connectDatabase,
  closeDatabase,
  isDatabaseConnected,
  validateMongoUri,
  getMongoOptions
};
