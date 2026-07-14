import apiClient from './client';
import type { ApiResponse, AvoidItem, CreateAvoidRequest } from '@growthpath/shared';

export const avoidApi = {
  listMine() {
    return apiClient.get<ApiResponse<AvoidItem[]>>('/avoid');
  },

  create(data: CreateAvoidRequest) {
    return apiClient.post<ApiResponse<AvoidItem>>('/avoid', data);
  },

  remove(id: string) {
    return apiClient.delete<ApiResponse<{ message: string }>>(`/avoid/${id}`);
  },
};
