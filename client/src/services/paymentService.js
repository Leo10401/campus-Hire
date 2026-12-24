import api from './api.js';

/**
 * Create a Razorpay order on the backend (amount computed strictly server-side).
 */
export const createOrder = async () => {
  const { data } = await api.post('/payments/create-order');
  return data;
};

/**
 * Verify Razorpay checkout signature on the backend and credit the user's account.
 */
export const verifyPayment = async (payload) => {
  const { data } = await api.post('/payments/verify', payload);
  return data;
};
