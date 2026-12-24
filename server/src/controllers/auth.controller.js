import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';

const getGoogleClient = () => new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || '',
  authProvider: user.authProvider || 'local',
  premiumScanCredits: user.premiumScanCredits ?? 0,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const issueAuthCookie = (res, user) => {
  const token = jwt.sign(
    { id: user._id.toString(), role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '7d' }
  );
  res.cookie('token', token, getCookieOptions());
};

/**
 * POST /api/auth/register
 * Always assigns default role 'student' to prevent privilege escalation.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      authProvider: 'local',
      role: 'student',
    });

    issueAuthCookie(res, user);
    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.passwordHash) {
      return res.status(401).json({
        message: 'This account uses Google Sign-In. Please continue with Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    issueAuthCookie(res, user);
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/google
 * Verifies Google ID token, upserts User, and issues HS256 JWT httpOnly cookie.
 */
export const googleAuth = async (req, res, next) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        message: 'Google OAuth is not configured on the server (missing GOOGLE_CLIENT_ID).',
      });
    }

    const { credential } = req.body;
    const client = getGoogleClient();

    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired Google credential' });
    }

    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({ message: 'Google account email is not verified' });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        avatar: payload.picture || '',
        authProvider: 'google',
        role: 'student',
      });
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
      }
      await user.save();
    }

    issueAuthCookie(res, user);
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/logout
 */
export const logout = (_req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  return res.json({ message: 'Logged out successfully' });
};

/**
 * GET /api/auth/me
 * Protected by verifyToken middleware.
 */
export const getMe = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};
