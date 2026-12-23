import app from '../server/src/index.js';
import { connectDB } from '../server/src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.warn('MongoDB connection warning:', err.message);
  }
  return app(req, res);
}
