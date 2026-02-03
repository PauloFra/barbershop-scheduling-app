import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma';
import { getRedis } from '../../config/redis';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getAccessTokenRemainingSeconds,
} from '../../utils/jwt';
import { hashPassword } from '../../utils/password';
import { RegisterInput, LoginInput } from './auth.schema';

const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error('E-mail já cadastrado.');

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: 'CLIENT',
    },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });

  return issueTokens(user.id, user.email, user.role);
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new Error('E-mail ou senha incorretos.');

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) throw new Error('E-mail ou senha incorretos.');

  return {
    ...(await issueTokens(user.id, user.email, user.role)),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
}

export async function refreshTokens(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new Error('Refresh token inválido ou expirado.');
  }

  const redis = getRedis();
  const key = `refresh_token:${payload.sub}:${payload.tokenId}`;
  const storedHash = await redis.get(key);

  if (!storedHash) throw new Error('Sessão expirada. Faça login novamente.');

  const valid = await bcrypt.compare(refreshToken, storedHash);
  if (!valid) throw new Error('Refresh token inválido.');

  // Rotate: delete old, issue new
  await redis.del(key);

  const user = await prisma.user.findUnique({
    where: { id: payload.sub as string },
    select: { id: true, email: true, role: true },
  });
  if (!user) throw new Error('Usuário não encontrado.');

  return issueTokens(user.id, user.email, user.role);
}

export async function logoutUser(userId: string, jti: string, accessToken: string) {
  const redis = getRedis();

  // Blacklist the current access token
  const remaining = getAccessTokenRemainingSeconds(accessToken);
  if (remaining > 0) {
    await redis.set(`blacklist:jti:${jti}`, '1', 'EX', remaining);
  }

  // Delete all refresh tokens for the user
  const keys = await redis.keys(`refresh_token:${userId}:*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}

async function issueTokens(userId: string, email: string, role: string) {
  const redis = getRedis();

  const { token: accessToken, jti } = signAccessToken(userId, email, role);
  const { token: refreshToken, tokenId } = signRefreshToken(userId);

  // Store hashed refresh token
  const refreshHash = await bcrypt.hash(refreshToken, 10);
  await redis.set(`refresh_token:${userId}:${tokenId}`, refreshHash, 'EX', REFRESH_TOKEN_TTL);

  return { accessToken, refreshToken, jti };
}
