import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

/**
 * Strictly verify JWT from httpOnly cookie named 'token'.
 * Never reads Authorization header or localStorage-based tokens.
 * Attaches sanitized user document (without passwordHash) to req.user.
 */
export const verifyToken = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid session user' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
