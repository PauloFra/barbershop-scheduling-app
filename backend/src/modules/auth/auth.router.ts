import { Router } from 'express';
import { register, login, refresh, logout, me } from './auth.controller';
import { authenticate } from '../../middleware/auth';
import { rateLimiter } from '../../middleware/rateLimiter';
import {
  RATE_LIMIT_LOGIN_MAX,
  RATE_LIMIT_LOGIN_WINDOW_SECONDS,
} from '../../config/constants';

const router = Router();

router.post('/register', register);
router.post(
  '/login',
  rateLimiter({
    keyPrefix: 'login',
    max: RATE_LIMIT_LOGIN_MAX,
    windowSeconds: RATE_LIMIT_LOGIN_WINDOW_SECONDS,
  }),
  login
);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
