import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';
import {
  getQuadrant,
  Quadrant,
} from '@growthpath/shared';
import type {
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  SubmitStatementRequest,
  SubmitStatementResponse,
  SubmitSkillRatingRequest,
  AssessmentReport,
  SkillRating,
  CareerRecommendation,
  QuadrantSummary,
  Assessment,
} from '@growthpath/shared';

const TOTAL_STATEMENTS = 120;

// ---- Create ----

export async function create(
  userId: string,
  data: CreateAssessmentRequest,
): Promise<CreateAssessmentResponse> {
  const id = uuidv4();
  const now = new Date();
  await db('user_assessments').insert({
    id,
    user_id: userId,
    mode: data.mode,
    version: 1,
    status: 'in_progress',
    created_at: now,
    updated_at: now,
  });

  return {
    assessmentId: id,
    mode: data.mode,
    createdAt: new Date().toISOString(),
  };
}

// ---- Submit Statement ----

export async function submitStatement(
  userId: string,
  assessmentId: string,
  data: SubmitStatementRequest,
): Promise<SubmitStatementResponse> {
  await verifyOwner(userId, assessmentId);

  // Upsert the answer
  await db('user_statement_answers')
    .onConflict(['assessment_id', 'statement_id'])
    .merge(['proficiency', 'enjoyment'])
    .insert({
      id: uuidv4(),
      assessment_id: assessmentId,
      statement_id: data.statementId,
      proficiency: data.proficiency,
      enjoyment: data.enjoyment,
    });

  // Count answered
  const [{ count }] = await db('user_statement_answers')
    .where({ assessment_id: assessmentId })
    .count('* as count');

  return {
    answered: Number(count),
    total: TOTAL_STATEMENTS,
  };
}

// ---- Submit Rating (expert mode) ----

export async function submitRating(
  userId: string,
  assessmentId: string,
  data: SubmitSkillRatingRequest,
): Promise<{ message: string }> {
  await verifyOwner(userId, assessmentId);

  await db('user_skill_ratings')
    .onConflict(['assessment_id', 'skill_id'])
    .merge(['proficiency', 'enjoyment'])
    .insert({
      id: uuidv4(),
      assessment_id: assessmentId,
      skill_id: data.skillId,
      proficiency: data.proficiency,
      enjoyment: data.enjoyment,
      source: 'manual',
    });

  return { message: 'ok' };
}

// ---- Complete Assessment ----

export async function complete(
  userId: string,
  assessmentId: string,
): Promise<AssessmentReport> {
  await verifyOwner(userId, assessmentId);

  // Aggregate statement answers into skill ratings (computed source)
  await computeSkillRatings(assessmentId);

  // Mark as completed
  await db('user_assessments')
    .where({ id: assessmentId })
    .update({ completed_at: new Date() });

  return getReport(userId, assessmentId);
}

// ---- Get Report ----

export async function getReport(
  userId: string,
  assessmentId: string,
): Promise<AssessmentReport> {
  const assessment = await db('user_assessments')
    .where({ id: assessmentId, user_id: userId })
    .first();

  if (!assessment) {
    throw Object.assign(new Error('评测不存在'), { code: 'NOT_FOUND' });
  }

  // Get ratings
  const ratingRows = await db('user_skill_ratings as sr')
    .join('skills as s', 's.id', 'sr.skill_id')
    .join('skill_categories as sc', 'sc.id', 's.category_id')
    .select(
      'sr.skill_id as skillId',
      's.name as skillName',
      'sc.name as categoryName',
      'sr.proficiency',
      'sr.enjoyment',
      'sr.source',
    )
    .where('sr.assessment_id', assessmentId);

  const ratings: SkillRating[] = ratingRows.map((r: any) => ({
    skillId: r.skillId,
    skillName: r.skillName,
    categoryName: r.categoryName,
    proficiency: r.proficiency,
    enjoyment: r.enjoyment,
    quadrant: getQuadrant(r.proficiency, r.enjoyment),
    source: r.source,
  }));

  // Get recommendations
  const recommendations = await getRecommendations(assessmentId);

  // Quadrant summary
  const quadrantSummary: QuadrantSummary = {
    core: ratings.filter((r) => r.quadrant === Quadrant.CORE).length,
    earn: ratings.filter((r) => r.quadrant === Quadrant.EARN).length,
    grow: ratings.filter((r) => r.quadrant === Quadrant.GROW).length,
    avoid: ratings.filter((r) => r.quadrant === Quadrant.AVOID).length,
  };

  return {
    assessment: {
      id: assessment.id,
      userId: assessment.user_id,
      version: assessment.version,
      mode: assessment.mode,
      completedAt: assessment.completed_at?.toISOString() || null,
      createdAt: assessment.created_at.toISOString(),
      updatedAt: assessment.updated_at.toISOString(),
    },
    ratings,
    recommendations,
    quadrantSummary,
  };
}

// ---- Get Progress ----

export async function getProgress(
  userId: string,
  assessmentId: string,
): Promise<{ answered: number; total: number; answers: { statementId: string; proficiency: number; enjoyment: number }[] }> {
  const assessment = await db('user_assessments')
    .where({ id: assessmentId, user_id: userId })
    .first();

  if (!assessment) {
    throw Object.assign(new Error('评测不存在'), { code: 'NOT_FOUND' });
  }

  const [{ count }] = await db('user_statement_answers')
    .where({ assessment_id: assessmentId })
    .count('* as count');

  const answerRows = await db('user_statement_answers')
    .where({ assessment_id: assessmentId })
    .select('statement_id as statementId', 'proficiency', 'enjoyment');

  return {
    answered: Number(count),
    total: TOTAL_STATEMENTS,
    answers: answerRows,
  };
}

// ---- List User Assessments ----

export async function listByUser(userId: string): Promise<Assessment[]> {
  const rows = await db('user_assessments')
    .select(
      'id',
      'user_id as userId',
      'version',
      'mode',
      'completed_at as completedAt',
      'created_at as createdAt',
      'updated_at as updatedAt',
    )
    .where('user_id', userId)
    .orderBy('created_at', 'desc');

  return rows;
}

// ---- Helpers ----

async function verifyOwner(userId: string, assessmentId: string): Promise<void> {
  const assessment = await db('user_assessments')
    .where({ id: assessmentId })
    .first();

  if (!assessment) {
    throw Object.assign(new Error('评测不存在'), { code: 'NOT_FOUND' });
  }
  if (assessment.user_id !== userId) {
    throw Object.assign(new Error('无权操作该评测'), { code: 'NOT_OWNER' });
  }
}

/**
 * Aggregate statement answers into skill ratings.
 * For quick mode: maps each answer back to skills via statement_skill_mapping
 * and computes weighted averages.
 */
async function computeSkillRatings(assessmentId: string): Promise<void> {
  // Get all answers for this assessment
  const answers = await db('user_statement_answers')
    .where('assessment_id', assessmentId)
    .select('statement_id as statementId', 'proficiency', 'enjoyment');

  if (answers.length === 0) return;

  // Get the statement-to-skill mappings with weights
  const statementIds = answers.map((a: any) => a.statementId);
  const mappings = await db('statement_skill_mapping')
    .whereIn('statement_id', statementIds)
    .select('statement_id as statementId', 'skill_id as skillId', 'weight');

  // Aggregate: skillId -> { profSum, enjoySum, weightSum }
  const skillAgg: Record<string, { profSum: number; enjoySum: number; weightSum: number }> = {};

  for (const answer of answers) {
    const relevantMappings = mappings.filter((m: any) => m.statementId === answer.statementId);
    for (const mapping of relevantMappings) {
      if (!skillAgg[mapping.skillId]) {
        skillAgg[mapping.skillId] = { profSum: 0, enjoySum: 0, weightSum: 0 };
      }
      const weight = Number(mapping.weight);
      // proficiency and enjoyment are 1-5, scale to 1-10
      skillAgg[mapping.skillId].profSum += answer.proficiency * 2 * weight;
      skillAgg[mapping.skillId].enjoySum += answer.enjoyment * 2 * weight;
      skillAgg[mapping.skillId].weightSum += weight;
    }
  }

  // Insert skill ratings
  const ratings = Object.entries(skillAgg).map(([skillId, agg]) => ({
    id: uuidv4(),
    assessment_id: assessmentId,
    skill_id: skillId,
    proficiency: Math.round(agg.profSum / agg.weightSum),
    enjoyment: Math.round(agg.enjoySum / agg.weightSum),
    source: 'computed',
  }));

  if (ratings.length > 0) {
    // Clear existing computed ratings
    await db('user_skill_ratings')
      .where({ assessment_id: assessmentId, source: 'computed' })
      .del();

    await db('user_skill_ratings').insert(ratings);
  }
}

/**
 * Career recommendation engine (v1: rule-based matching).
 * Core skills (prof >= 6 & enjoy >= 6): weight *= 2
 * Potential skills (enjoy >= 6): weight *= 1
 */
async function getRecommendations(assessmentId: string): Promise<CareerRecommendation[]> {
  const rows = await db.raw(
    `SELECT cp.id AS careerId, cp.name AS careerName, cp.category, cp.description,
            SUM(
              CASE WHEN sr.proficiency >= 6 AND sr.enjoyment >= 6 THEN csm.weight * 2 * 2
                   WHEN sr.enjoyment >= 6 THEN csm.weight * 2
                   ELSE 0 END
            ) AS matchScore
     FROM career_skill_mapping csm
     JOIN career_paths cp ON cp.id = csm.career_id
     JOIN user_skill_ratings sr ON sr.skill_id = csm.skill_id
     WHERE sr.assessment_id = ? AND cp.is_active = TRUE
     GROUP BY cp.id
     HAVING matchScore > 0
     ORDER BY matchScore DESC
     LIMIT 8`,
    [assessmentId],
  );

  if (!rows[0] || rows[0].length === 0) return [];

  const recommendations: CareerRecommendation[] = rows[0].map((r: any) => ({
    careerId: r.careerId,
    careerName: r.careerName,
    category: r.category,
    description: r.description,
    matchScore: Math.min(Math.round((Number(r.matchScore) / 20) * 100), 100),
    matchedCoreSkills: [],
    matchedPotentialSkills: [],
  }));

  // Fetch matched skill names for each career
  for (const rec of recommendations) {
    const skills = await db('career_skill_mapping as csm')
      .join('skills as s', 's.id', 'csm.skill_id')
      .join('user_skill_ratings as sr', 'sr.skill_id', 'csm.skill_id')
      .select('s.name', 'sr.proficiency', 'sr.enjoyment', 'csm.is_core')
      .where({
        'csm.career_id': rec.careerId,
        'sr.assessment_id': assessmentId,
      });

    rec.matchedCoreSkills = skills
      .filter((s: any) => s.proficiency >= 6 && s.enjoyment >= 6)
      .map((s: any) => s.name);
    rec.matchedPotentialSkills = skills
      .filter((s: any) => s.enjoyment >= 6 && s.proficiency < 6)
      .map((s: any) => s.name);
  }

  return recommendations;
}
