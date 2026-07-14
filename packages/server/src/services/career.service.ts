import db from '../config/database.js';
import type { CareerPath } from '@growthpath/shared';

export async function list(): Promise<CareerPath[]> {
  return db('career_paths')
    .select(
      'id',
      'name',
      'category',
      'description',
      'avg_salary as avgSalary',
      'growth_potential as growthPotential',
      'is_active as isActive',
    )
    .where('is_active', true)
    .orderBy('name', 'asc');
}

export async function getById(id: string): Promise<CareerPath | undefined> {
  const row = await db('career_paths')
    .select(
      'id',
      'name',
      'category',
      'description',
      'avg_salary as avgSalary',
      'growth_potential as growthPotential',
      'is_active as isActive',
    )
    .where({ id, is_active: true })
    .first();

  return row || undefined;
}
