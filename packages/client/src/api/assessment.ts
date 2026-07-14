import apiClient from './client';
import type {
  ApiResponse,
  CreateAssessmentRequest,
  CreateAssessmentResponse,
  SubmitStatementRequest,
  SubmitStatementResponse,
  AssessmentReport,
  AssessmentProgress,
  Assessment,
  SubmitSkillRatingRequest,
} from '@growthpath/shared';

export const assessmentApi = {
  create(data: CreateAssessmentRequest) {
    return apiClient.post<ApiResponse<CreateAssessmentResponse>>('/assessments', data);
  },

  submitStatement(assessmentId: string, data: SubmitStatementRequest) {
    return apiClient.post<ApiResponse<SubmitStatementResponse>>(
      `/assessments/${assessmentId}/statements`,
      data,
    );
  },

  submitRating(assessmentId: string, data: SubmitSkillRatingRequest) {
    return apiClient.post<ApiResponse<{ message: string }>>(
      `/assessments/${assessmentId}/ratings`,
      data,
    );
  },

  complete(assessmentId: string) {
    return apiClient.post<ApiResponse<AssessmentReport>>(`/assessments/${assessmentId}/complete`);
  },

  getReport(assessmentId: string) {
    return apiClient.get<ApiResponse<AssessmentReport>>(`/assessments/${assessmentId}/report`);
  },

  getProgress(assessmentId: string) {
    return apiClient.get<ApiResponse<AssessmentProgress>>(
      `/assessments/${assessmentId}/statements`,
    );
  },

  listMine() {
    return apiClient.get<ApiResponse<Assessment[]>>('/assessments');
  },
};
