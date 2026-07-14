import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';
import type { AvoidItem, CreateAvoidRequest } from '@growthpath/shared';

export async function listByUser(userId: string): Promise<AvoidItem[]> {
  const rows = await db('user_avoid_items')
    .select('id', 'user_id as userId', 'name', 'reason', 'type', 'created_at as createdAt')
    .where({ user_id: userId })
    .whereNull('deleted_at')
    .orderBy('created_at', 'desc');

  return rows;
}

export async function create(
  userId: string,
  data: CreateAvoidRequest,
): Promise<AvoidItem> {
  const id = uuidv4();
  await db('user_avoid_items').insert({
    id,
    user_id: userId,
    name: data.name,
    reason: data.reason || null,
    type: data.type,
  });

  const row = await db('user_avoid_items').where({ id }).first();
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    reason: row.reason,
    type: row.type,
    createdAt: row.created_at,
  };
}

export async function remove(userId: string, itemId: string): Promise<void> {
  const item = await db('user_avoid_items')
    .where({ id: itemId, user_id: userId })
    .whereNull('deleted_at')
    .first();

  if (!item) {
    throw Object.assign(new Error('记录不存在'), { code: 'NOT_FOUND' });
  }

  await db('user_avoid_items')
    .where({ id: itemId })
    .update({ deleted_at: new Date() });
}
