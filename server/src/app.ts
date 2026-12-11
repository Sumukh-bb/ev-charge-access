import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import stationRoutes from './routes/stationRoutes.js';
import favouriteRoutes from './routes/favouriteRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import costRoutes from './routes/costRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { store } from './data/store.js';

dotenv.config();

const app = express();

// Trust proxy for Render / Vercel reverse proxies
app.set('trust proxy', 1);

// Security Headers (CSP disabled so Leaflet OpenStreetMap tiles & inline styles load cleanly)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);

// Logging
app.use(morgan('dev'));

// Body Parser
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Optional MongoDB connection (only connects when MONGODB_URI is explicitly provided)
let dbConnectionPromise: Promise<void> | null = null;
export async function ensureDatabase(): Promise<void> {
  if (store.isMongoConnected || !process.env.MONGODB_URI) {
    return;
  }
  if (!dbConnectionPromise) {
    dbConnectionPromise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 })
      .then(async () => {
        store.setMongoConnected(true);
        await store.seedMongoIfEmpty();
      })
      .catch(() => {
        store.setMongoConnected(false);
      });
  }
  return dbConnectionPromise;
}

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  await ensureDatabase();
  next();
});

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api', apiLimiter);

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'EV Charge Access API',
    version: '1.0.0',
    database: store.isMongoConnected ? 'MongoDB (Connected)' : 'High-Performance Embedded Store (Active)',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/stations', stationRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/charging', costRoutes);
app.use('/api/cost', costRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React frontend when running as a standalone Node server
const clientDistPath =
  !process.env.VERCEL && typeof import.meta?.url === 'string'
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist')
    : '';

if (clientDistPath && fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDistPath, 'index.html'));
      return;
    }
    next();
  });
}

// 404 handler for API routes
app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

export default app;
