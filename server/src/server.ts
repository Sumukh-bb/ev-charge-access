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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ev_charge_access';

// Trust proxy for Render / reverse proxy rate limiting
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

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // 300 requests per 15 min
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
app.use('/api/cost', costRoutes); // alias for convenience
app.use('/api/admin', adminRoutes);

// Serve built React frontend in production (when client/dist exists)
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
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

// Database Connection & Server Startup
async function startServer() {
  try {
    console.log(`\n======================================================`);
    console.log(`🔌 EV CHARGE ACCESS — SMART CHARGING ACCESSIBILITY API`);
    console.log(`======================================================`);

    try {
      console.log(`Connecting to MongoDB at: ${MONGODB_URI}...`);
      await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 2000,
      });
      store.setMongoConnected(true);
      console.log(`✅ MongoDB Connected Successfully.`);
    } catch (dbErr) {
      console.warn(`⚠️ MongoDB not reachable at ${MONGODB_URI}.`);
      console.log(`🚀 Using High-Performance Embedded Store with full preloaded seed dataset.`);
      console.log(`ℹ️ To use MongoDB: Start MongoDB locally or set MONGODB_URI in server/.env`);
      store.setMongoConnected(false);
    }

    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`👉 API Health: http://localhost:${PORT}/api/health`);
      console.log(`👉 Stations:   http://localhost:${PORT}/api/stations`);
      console.log(`\nDemo Credentials:`);
      console.log(`  👤 User:  user@evchargeaccess.in  /  User@123`);
      console.log(`  🛡️ Admin: admin@evchargeaccess.in /  Admin@123`);
      console.log(`======================================================\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
