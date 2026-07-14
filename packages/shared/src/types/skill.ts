export interface SkillCategory {
  id: string;
  name: string;
  sortOrder: number;
  description: string | null;
}

export interface Skill {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface BehavioralStatement {
  id: string;
  categoryId: string;
  text: string;
  sortOrder: number;
  mappedSkills: SkillBrief[];
}

export interface SkillBrief {
  id: string;
  name: string;
}

export interface StatementSkillMapping {
  statementId: string;
  skillId: string;
  weight: number;
}
