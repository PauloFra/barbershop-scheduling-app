import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { getRedis } from '../config/redis';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    jti: string;
  };
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token de acesso não fornecido.' });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);

    // Check JTI blacklist
    const redis = getRedis();
    const blacklisted = await redis.get(`blacklist:jti:${payload.jti}`);
    if (blacklisted) {
      res.status(401).json({ error: 'Token revogado. Faça login novamente.' });
      return;
    }

    req.user = {
      id: payload.sub as string,
      email: payload.email,
      role: payload.role,
      jti: payload.jti,
    };

    next();
  } catch {
    res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}
