import type { Quadrant, AssessmentMode } from '../enums/index.js';

export interface Assessment {
  id: string;
  userId: string;
  version: string;
  mode: AssessmentMode;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssessmentRequest {
  mode: AssessmentMode;
}

export interface CreateAssessmentResponse {
  assessmentId: string;
  mode: AssessmentMode;
  createdAt: string;
}

export interface SubmitStatementRequest {
  statementId: string;
  proficiency: 1 | 2 | 3 | 4 | 5;
  enjoyment: 1 | 2 | 3 | 4 | 5;
}

export interface SubmitStatementResponse {
  answered: number;
  total: number;
}

export interface SubmitSkillRatingRequest {
  skillId: string;
  proficiency: number;
  enjoyment: number;
}

export interface SkillRating {
  skillId: string;
  skillName: string;
  categoryName: string;
  proficiency: number;
  enjoyment: number;
  quadrant: Quadrant;
  source: 'computed' | 'manual';
}

export interface AssessmentReport {
  assessment: Assessment;
  ratings: SkillRating[];
  recommendations: CareerRecommendation[];
  quadrantSummary: QuadrantSummary;
}

export interface CareerRecommendation {
  careerId: string;
  careerName: string;
  category: string;
  description: string;
  matchScore: number;
  matchedCoreSkills: string[];
  matchedPotentialSkills: string[];
}

export interface QuadrantSummary {
  core: number;
  earn: number;
  grow: number;
  avoid: number;
}

export interface AnswerEntry {
  statementId: string;
  proficiency: number;
  enjoyment: number;
}

export interface AssessmentProgress {
  answered: number;
  total: number;
  answers: AnswerEntry[];
}
