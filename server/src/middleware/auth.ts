import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { store } from '../data/store.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ev_charge_access_secret_super_key_2025';

export interface AuthRequest extends Request {
  user?: {
    _id: string;
    email: string;
    role: 'user' | 'admin';
    name: string;
  };
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: 'user' | 'admin' };

    const user = await store.findUserById(decoded.id);
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid session or user not found.' });
      return;
    }

    req.user = {
      _id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
      const user = await store.findUserById(decoded.id);
      if (user) {
        req.user = {
          _id: user._id,
          email: user.email,
          role: user.role,
          name: user.name,
        };
      }
    }
  } catch (err) {
    // silently continue unauthenticated
  }
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ success: false, message: 'Access denied: Administrator privileges required.' });
    return;
  }
  next();
};
