import mongoose from 'mongoose';

let isConnected = false;

/**
 * Connect to MongoDB Atlas using MONGODB_URI (cached for serverless).
 */
export const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables');
  }

  const conn = await mongoose.connect(uri);
  isConnected = true;
  console.log(`MongoDB connected: ${conn.connection.host}`);
};
