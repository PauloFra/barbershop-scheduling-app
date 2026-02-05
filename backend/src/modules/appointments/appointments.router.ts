import { Router } from 'express';
import { create, myAppointments, getOne, cancel, createGuest, byPhone } from './appointments.controller';
import { authenticate } from '../../middleware/auth';
import { rateLimiter } from '../../middleware/rateLimiter';
import {
  RATE_LIMIT_BOOKING_MAX,
  RATE_LIMIT_BOOKING_WINDOW_SECONDS,
} from '../../config/constants';

const router = Router();

// Public routes (no auth required)
router.post(
  '/guest',
  rateLimiter({
    keyPrefix: 'guest_booking',
    max: RATE_LIMIT_BOOKING_MAX,
    windowSeconds: RATE_LIMIT_BOOKING_WINDOW_SECONDS,
    keyExtractor: (req) => req.body?.guestPhone?.replace(/\D/g, '') || req.ip || 'unknown',
  }),
  createGuest
);
router.get('/by-phone', byPhone);

// Authenticated routes
router.use(authenticate);

router.post(
  '/',
  rateLimiter({
    keyPrefix: 'booking',
    max: RATE_LIMIT_BOOKING_MAX,
    windowSeconds: RATE_LIMIT_BOOKING_WINDOW_SECONDS,
    keyExtractor: (req) => (req as any).user?.id || req.ip,
  }),
  create
);
router.get('/my', myAppointments);
router.get('/:id', getOne);
router.patch('/:id/cancel', cancel);

export default router;
