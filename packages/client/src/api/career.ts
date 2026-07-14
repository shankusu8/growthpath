import apiClient from './client';
import type { ApiResponse, CareerPath } from '@growthpath/shared';

export const careerApi = {
  list(category?: string) {
    return apiClient.get<ApiResponse<CareerPath[]>>('/careers', {
      params: category ? { category } : {},
    });
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<CareerPath>>(`/careers/${id}`);
  },
};
