/** 四象限分类 */
export enum Quadrant {
  /** 核心竞争力：擅长 + 喜欢 */
  CORE = 'core',
  /** 谋生技能：擅长 + 不喜欢 */
  EARN = 'earn',
  /** 潜力发展：喜欢 + 不擅长 */
  GROW = 'grow',
  /** 规避区：不擅长 + 不喜欢 */
  AVOID = 'avoid',
}

/** 技能分类枚举 */
export enum SkillCategoryEnum {
  COGNITIVE = '认知思维',
  TECHNICAL = '技术工具',
  INTERPERSONAL = '人际协作',
  CREATIVE = '创意表达',
  EXECUTION = '执行行动',
}

/** 评测模式 */
export enum AssessmentMode {
  QUICK = 'quick',
  MODE2 = 'mode2',
}

/** 评分来源 */
export enum RatingSource {
  COMPUTED = 'computed',
  MANUAL = 'manual',
}

/** 不适合项类型 */
export enum AvoidType {
  SKILL = 'skill',
  CAREER = 'career',
}

/** 用户角色 */
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

/**
 * 根据擅长度和喜好度判断所属象限
 */
export function getQuadrant(proficiency: number, enjoyment: number): Quadrant {
  if (proficiency >= 6 && enjoyment >= 6) return Quadrant.CORE;
  if (proficiency >= 6 && enjoyment < 6) return Quadrant.EARN;
  if (proficiency < 6 && enjoyment >= 6) return Quadrant.GROW;
  return Quadrant.AVOID;
}
