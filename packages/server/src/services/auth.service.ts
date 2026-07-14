import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'node:crypto';
import db from '../config/database.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import type { RegisterRequest, LoginRequest, AuthResponse } from '@growthpath/shared';

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  // Check if email exists
  const existing = await db('users').where({ email: data.email }).first();
  if (existing) {
    throw Object.assign(new Error('该邮箱已注册'), { code: 'EMAIL_EXISTS' });
  }

  const id = uuidv4();
  const passwordHash = await hashPassword(data.password);

  await db('users').insert({
    id,
    email: data.email,
    password_hash: passwordHash,
    nickname: data.nickname,
  });

  return generateAuthResponse({ id, email: data.email, nickname: data.nickname, role: 'user' });
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const user = await db('users').where({ email: data.email }).whereNull('deleted_at').first();
  if (!user) {
    throw Object.assign(new Error('邮箱或密码错误'), { code: 'INVALID_CREDENTIALS' });
  }

  const valid = await comparePassword(data.password, user.password_hash);
  if (!valid) {
    throw Object.assign(new Error('邮箱或密码错误'), { code: 'INVALID_CREDENTIALS' });
  }

  return generateAuthResponse({
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
  });
}

export async function refresh(token: string): Promise<{ accessToken: string }> {
  if (!token) {
    throw Object.assign(new Error('缺少 refresh token'), { code: 'INVALID_REFRESH_TOKEN' });
  }

  const payload = verifyRefreshToken(token);
  const tokenHash = hashToken(token);

  // Verify token exists and not revoked
  const stored = await db('refresh_tokens')
    .where({ token_hash: tokenHash, user_id: payload.sub })
    .whereNull('revoked_at')
    .where('expires_at', '>', new Date())
    .first();

  if (!stored) {
    throw Object.assign(new Error('Token 无效或已过期'), { code: 'INVALID_REFRESH_TOKEN' });
  }

  // Get user
  const user = await db('users').where({ id: payload.sub }).first();
  if (!user) {
    throw Object.assign(new Error('用户不存在'), { code: 'INVALID_REFRESH_TOKEN' });
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return { accessToken };
}

export async function logout(token: string): Promise<void> {
  if (!token) return;
  const tokenHash = hashToken(token);
  await db('refresh_tokens').where({ token_hash: tokenHash }).update({ revoked_at: new Date() });
}

// ---- Helpers ----

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

async function generateAuthResponse(user: {
  id: string;
  email: string;
  nickname: string;
  role: string;
}): Promise<AuthResponse> {
  const jti = uuidv4();

  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, jti });

  // Store refresh token hash
  const tokenHash = hashToken(refreshToken);
  await db('refresh_tokens').insert({
    id: uuidv4(),
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      avatarUrl: null,
      role: user.role as 'user' | 'admin',
      createdAt: new Date().toISOString(),
      assessmentsCount: 0,
    },
    accessToken,
    refreshToken,
  };
}
