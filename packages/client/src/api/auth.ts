import apiClient from './client';
import type {
  RegisterRequest,
  LoginRequest,
  RefreshRequest,
  LogoutRequest,
  ApiResponse,
  AuthResponse,
} from '@growthpath/shared';

export const authApi = {
  register(data: RegisterRequest) {
    return apiClient.post<ApiResponse<AuthResponse>>('/auth/register', data);
  },
  login(data: LoginRequest) {
    return apiClient.post<ApiResponse<AuthResponse>>('/auth/login', data);
  },
  refresh(data: RefreshRequest) {
    return apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', data);
  },
  logout(data: LogoutRequest) {
    return apiClient.post<ApiResponse<unknown>>('/auth/logout', data);
  },
};
