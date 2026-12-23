import express from 'express';
import {
  register,
  login,
  googleAuth,
  logout,
  getMe,
} from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import {
  registerSchema,
  loginSchema,
  googleAuthSchema,
} from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', validate(registerSchema, 'body'), register);
router.post('/login', validate(loginSchema, 'body'), login);
router.post('/google', validate(googleAuthSchema, 'body'), googleAuth);
router.post('/logout', logout);
router.get('/me', verifyToken, getMe);

export default router;
