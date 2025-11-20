import express, { Application, Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import cors from 'cors';
import session from 'express-session';
import dotenv from 'dotenv';
import { sanitizeInput, preventParameterPollution } from './middleware/security';

// Import utilities
import AppError from './utils/appError';
import globalErrorHandler from './controllers/errorController';

// Import routes
import authRoutes from './routes/auth.routes';
import petRoutes from './routes/pet.routes';
import healthRoutes from './routes/health.routes';
import deviceRoutes from './routes/device.routes';
import appointmentRoutes from './routes/appointment.routes';

// Load environment variables
dotenv.config();

/**
 * App Configuration - Event-Driven Architecture Backend
 * 
 * This is the main Express application that brings all routes together.
 * Following event-driven principles with enterprise-grade security:
 * - Modular route organization
 * - Comprehensive security middleware
 * - Advanced error handling
 * - Performance optimization
 */

const app: Application = express();

// ============ CORS CONFIGURATION ============

// Allow specific origins to connect
const allowedOrigins = [
  process.env.CORS_ORIGIN || 'http://localhost:3000',
  'http://localhost:3000',
  'http://localhost:8080',
  process.env.NODE_ENV === 'development' ? '*' : undefined,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

// ============ SECURITY MIDDLEWARE ============

// Set security HTTP headers
app.use(helmet());

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(sanitizeInput);

// Prevent parameter pollution
app.use(preventParameterPollution(['species', 'type', 'status', 'role']));

// Compression middleware
app.use(compression());

// Configure session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// ============ ROUTES ============

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'PetSmart API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes - organized by feature (event-driven modularity)
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/appointments', appointmentRoutes);

// ============ ERROR HANDLING ============

// 404 handler - must be after all routes
app.all('*', (req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handler - must be last
app.use(globalErrorHandler);

export default app;
