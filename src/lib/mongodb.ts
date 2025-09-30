import { MongoClient, Db } from 'mongodb';
import mongoose from 'mongoose';

// MongoDB Connection URL
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://jamesunicorn46:V6vDTrjgl04mzfi1@regintelx.vhaehff.mongodb.net/';
const DB_NAME = process.env.MONGODB_DB_NAME || 'regintelx';

// Mongoose connection
let isConnected = false;

export async function connectToMongoDB() {
  if (isConnected) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      dbName: DB_NAME,
      bufferCommands: false,
    });

    isConnected = true;
    console.log('✅ Connected to MongoDB with Mongoose');
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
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
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }

  if (cachedClient) {
    await cachedClient.close();
    cachedClient = null;
    cachedDb = null;
  }
}
