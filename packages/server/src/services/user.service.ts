import db from '../config/database.js';
import type { UserPublicInfo } from '@growthpath/shared';

export async function getById(userId: string): Promise<UserPublicInfo> {
  const user = await db('users')
    .select(
      'id',
      'email',
      'nickname',
      'avatar_url as avatarUrl',
      'role',
      'created_at as createdAt',
    )
    .where({ id: userId })
    .whereNull('deleted_at')
    .first();

  if (!user) {
    throw Object.assign(new Error('用户不存在'), { code: 'NOT_FOUND' });
  }

  const [{ count }] = await db('user_assessments')
    .where({ user_id: userId })
    .whereNotNull('completed_at')
    .count('* as count');

  return {
    ...user,
    assessmentsCount: Number(count),
  };
}

export async function update(
  userId: string,
  data: { nickname?: string },
): Promise<UserPublicInfo> {
  if (data.nickname) {
    await db('users').where({ id: userId }).update({ nickname: data.nickname });
  }
  return getById(userId);
}
