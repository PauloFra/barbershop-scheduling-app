import express from 'express';
import 'express-async-errors';
import helmet from 'helmet';
import cors from 'cors';

import authRouter from './modules/auth/auth.router';
import barbersRouter from './modules/barbers/barbers.router';
import appointmentsRouter from './modules/appointments/appointments.router';
import adminRouter from './modules/admin/admin.router';
import servicesRouter from './modules/services/services.router';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Routes
app.use('/api/auth', authRouter);
app.use('/api/barbers', barbersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/services', servicesRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
