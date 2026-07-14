import db from '../config/database.js';
import { config } from '../config/index.js';
import type { SkillCategory, Skill, BehavioralStatement } from '@growthpath/shared';
import { getJson, setJson, SkillCacheKeys } from '../utils/cache.js';

const ttl = () => config.redis.skillsTtlSeconds;

export async function getCategories(): Promise<SkillCategory[]> {
  const cached = await getJson<SkillCategory[]>(SkillCacheKeys.categories);
  console.log('+++++++++++++cached+++++', cached);;
  if (cached) return cached;

  const rows = await db('skill_categories')
    .select('id', 'name', 'sort_order as sortOrder', 'description')
    .orderBy('sort_order', 'asc');

  await setJson(SkillCacheKeys.categories, rows, ttl());
  return rows;
}

export async function getSkills(categoryId?: string): Promise<Skill[]> {
  // Intentionally uncached — not used by current frontend hot path
  let query = db('skills')
    .select(
      'id',
      'category_id as categoryId',
      'name',
      'description',
      'sort_order as sortOrder',
      'is_active as isActive',
    )
    .where('is_active', true)
    .orderBy('sort_order', 'asc');

  if (categoryId) {
    query = query.where('category_id', categoryId);
  }

  return query;
}

export async function getStatements(categoryId?: string): Promise<BehavioralStatement[]> {
  const cacheKey = categoryId
    ? SkillCacheKeys.statementsByCategory(categoryId)
    : SkillCacheKeys.statementsAll;

  const cached = await getJson<BehavioralStatement[]>(cacheKey);
  if (cached) return cached;

  let query = db('behavioral_statements as bs')
    .select('bs.id', 'bs.category_id as categoryId', 'bs.text', 'bs.sort_order as sortOrder')
    .where('bs.is_active', true)
    .orderBy('bs.sort_order', 'asc');

  if (categoryId) {
    query = query.where('bs.category_id', categoryId);
  }

  const statements = await query;

  let result: BehavioralStatement[];

  // Batch-fetch mapped skills for all statements in one query
  if (statements.length > 0) {
    const statementIds = statements.map((s: any) => s.id);
    const mappings = await db('statement_skill_mapping as ssm')
      .join('skills as s', 's.id', 'ssm.skill_id')
      .select(
        'ssm.statement_id as statementId',
        's.id',
        's.name',
      )
      .whereIn('ssm.statement_id', statementIds);

    const skillMap = new Map<string, { id: string; name: string }[]>();
    for (const m of mappings as any[]) {
      const list = skillMap.get(m.statementId) || [];
      list.push({ id: m.id, name: m.name });
      skillMap.set(m.statementId, list);
    }

    result = statements.map((s: any) => ({
      ...s,
      mappedSkills: skillMap.get(s.id) || [],
    }));
  } else {
    result = statements.map((s: any) => ({ ...s, mappedSkills: [] }));
  }

  await setJson(cacheKey, result, ttl());
  return result;
}
