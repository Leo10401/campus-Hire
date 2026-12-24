import { Router } from 'express';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { createOrder, verifyPayment } from '../controllers/payment.controller.js';

const router = Router();

router.post('/create-order', verifyToken, createOrder);
router.post('/verify', verifyToken, verifyPayment);

export default router;
