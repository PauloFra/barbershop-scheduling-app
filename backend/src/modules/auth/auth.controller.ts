import { Request, Response } from 'express';
import { registerSchema, loginSchema, refreshSchema } from './auth.schema';
import { registerUser, loginUser, refreshTokens, logoutUser } from './auth.service';
import { AuthRequest } from '../../middleware/auth';
import { prisma } from '../../config/prisma';

export async function register(req: Request, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);
  res.status(201).json({
    message: 'Conta criada com sucesso.',
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);
  res.json({
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    user: result.user,
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await refreshTokens(refreshToken);
  res.json({
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  const authHeader = req.headers.authorization!;
  const token = authHeader.slice(7);
  await logoutUser(req.user!.id, req.user!.jti, token);
  res.json({ message: 'Logout realizado com sucesso.' });
}

export async function me(req: AuthRequest, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });
  if (!user) {
    res.status(404).json({ error: 'Usuário não encontrado.' });
    return;
  }
  res.json(user);
}
