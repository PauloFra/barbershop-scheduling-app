import { Request, Response, NextFunction } from 'express';
import { getRedis } from '../config/redis';

interface RateLimitOptions {
  keyPrefix: string;
  max: number;
  windowSeconds: number;
  keyExtractor?: (req: Request) => string;
}

export function rateLimiter(options: RateLimitOptions) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const redis = getRedis();
    const key = options.keyExtractor
      ? `rate_limit:${options.keyPrefix}:${options.keyExtractor(req)}`
      : `rate_limit:${options.keyPrefix}:${req.ip}`;

    try {
      const current = await redis.incr(key);
      if (current === 1) {
        await redis.expire(key, options.windowSeconds);
      }

      if (current > options.max) {
        res.status(429).json({
          error: 'Muitas tentativas. Tente novamente em alguns instantes.',
          retryAfter: options.windowSeconds,
        });
        return;
      }

      next();
    } catch {
      // If Redis fails, allow the request through
      next();
    }
  };
}
