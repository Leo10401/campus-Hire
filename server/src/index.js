import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import jobRoutes from './routes/job.routes.js';
import interviewRoutes from './routes/interview.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import scanRoutes from './routes/scan.routes.js';
import { handleWebhook } from './controllers/payment.controller.js';
import { apiLimiter, authLimiter, aiLimiter } from './middlewares/rateLimit.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? [process.env.CLIENT_URL, 'http://localhost:5173']
      : true,
    credentials: true,
  })
);
// Mount Razorpay webhook BEFORE express.json() so signature verification receives the raw body
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  handleWebhook
);

app.use(express.json());
app.use(cookieParser());
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', pid: process.pid, timestamp: new Date().toISOString() });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/interviews', aiLimiter, interviewRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/scans', aiLimiter, scanRoutes);

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

const start = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export default app;
