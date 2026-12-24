import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { z } from 'zod';
import { Payment } from '../models/Payment.js';
import { User } from '../models/User.js';

const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error('Razorpay credentials are not configured on the server');
  }
  return new Razorpay({ key_id, key_secret });
};

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
});

/**
 * POST /api/payments/create-order
 * Computes price strictly on the backend and creates a Razorpay order.
 */
export const createOrder = async (req, res, next) => {
  try {
    const razorpay = getRazorpayInstance();
    const priceInr = Number(process.env.PREMIUM_SCAN_PRICE_INR || 99);
    const amount = Math.round(priceInr * 100);
    const creditsGranted = Number(process.env.PREMIUM_SCAN_CREDITS_PER_PACK || 1);

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `scan_${req.user._id}_${Date.now()}`,
    });

    await Payment.create({
      userId: req.user._id,
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      creditsGranted,
      status: 'created',
    });

    return res.status(201).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/payments/verify
 * Verifies Razorpay checkout signature and atomically credits user (idempotent).
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Invalid payment verification payload',
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({ message: 'Razorpay secret not configured' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    if (payment.status === 'paid') {
      const currentUser = await User.findById(req.user._id).select('premiumScanCredits');
      return res.json({
        message: 'Payment already verified',
        premiumScanCredits: currentUser?.premiumScanCredits ?? 0,
      });
    }

    const updatedPayment = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $ne: 'paid' } },
      { $set: { status: 'paid', razorpayPaymentId: razorpay_payment_id } },
      { new: true }
    );

    if (!updatedPayment) {
      const currentUser = await User.findById(req.user._id).select('premiumScanCredits');
      return res.json({
        message: 'Payment already verified',
        premiumScanCredits: currentUser?.premiumScanCredits ?? 0,
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { premiumScanCredits: payment.creditsGranted } },
      { new: true }
    ).select('premiumScanCredits');

    return res.json({
      message: 'Payment verified and credits added',
      premiumScanCredits: updatedUser?.premiumScanCredits ?? 0,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/payments/webhook
 * Public endpoint receiving raw JSON body to verify Razorpay webhook signature.
 */
export const handleWebhook = async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret || !signature) {
      return res.status(400).json({ message: 'Missing webhook signature or secret' });
    }

    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body));
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid webhook signature' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));

    if (event.event === 'payment.captured') {
      const entity = event.payload?.payment?.entity;
      const orderId = entity?.order_id;
      const paymentId = entity?.id;

      if (orderId) {
        const payment = await Payment.findOneAndUpdate(
          { razorpayOrderId: orderId, status: { $ne: 'paid' } },
          { $set: { status: 'paid', razorpayPaymentId: paymentId || '' } },
          { new: true }
        );

        if (payment) {
          await User.findByIdAndUpdate(payment.userId, {
            $inc: { premiumScanCredits: payment.creditsGranted },
          });
        }
      }
    }

    return res.json({ received: true });
  } catch (err) {
    return next(err);
  }
};
