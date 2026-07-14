import apiClient from './client';
import type {
  ApiResponse,
  SkillCategory,
  Skill,
  BehavioralStatement,
} from '@growthpath/shared';

export const skillApi = {
  getCategories() {
    return apiClient.get<ApiResponse<SkillCategory[]>>('/skills/categories');
  },

  getSkills(categoryId?: string) {
    return apiClient.get<ApiResponse<Skill[]>>('/skills', {
      params: categoryId ? { category_id: categoryId } : {},
    });
  },

  getStatements(categoryId?: string) {
    return apiClient.get<ApiResponse<BehavioralStatement[]>>('/skills/statements', {
      params: categoryId ? { category_id: categoryId } : {},
    });
  },
};
