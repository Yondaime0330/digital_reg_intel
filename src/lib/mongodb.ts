import { MongoClient, Db } from 'mongodb';
import mongoose from 'mongoose';

// MongoDB Connection URL
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://jamesunicorn46:V6vDTrjgl04mzfi1@regintelx.vhaehff.mongodb.net/';
const DB_NAME = process.env.MONGODB_DB_NAME || 'regintelx';

// Mongoose connection promise cache
let cached = (global as any).mongoose || { conn: null, promise: null };

export async function connectToMongoDB() {
  // Check if we have an active connection
  if (cached.conn) {
    // Verify the connection is still alive
    if (mongoose.connection.readyState === 1) {
      return cached.conn;
    }
    // Clear stale connection
    cached.conn = null;
    cached.promise = null;
  }

  // If a connection is being established, wait for it
  if (cached.promise) {
    try {
      cached.conn = await cached.promise;
      return cached.conn;
    } catch (error) {
      // Clear failed promise
      cached.promise = null;
      throw error;
    }
  }

  // Create new connection promise
  cached.promise = mongoose
    .connect(MONGODB_URI, {
      dbName: DB_NAME,
      bufferCommands: false,
      maxPoolSize: 10,
    })
    .then((mongoose) => {
      console.log('✅ Connected to MongoDB with Mongoose');
      return mongoose.connection;
    })
    .catch((error) => {
      console.error('❌ MongoDB connection error:', error);
      // Clear failed promise
      cached.promise = null;
      throw error;
    });

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    throw error;
  }

  // Cache the connection globally in development
  if (process.env.NODE_ENV === 'development') {
    (global as any).mongoose = cached;
  }

  return cached.conn;
}

// Native MongoDB client for specific operations
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToMongoDBNative(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(DB_NAME);

    cachedClient = client;
    cachedDb = db;

    console.log('✅ Connected to MongoDB with Native Driver');
    return { client, db };
  } catch (error) {
    console.error('❌ MongoDB native connection error:', error);
    throw error;
  }
}

// Close connections
export async function disconnectFromMongoDB() {
  if (cached.conn && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    cached.conn = null;
    cached.promise = null;
  }

  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}
