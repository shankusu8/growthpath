/** 统一 API 响应格式 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  pagination?: PaginationMeta;
  error?: ApiError;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiError {
  code: string;
  message: string;
}

/** 认证相关 DTO */
export interface RegisterRequest {
  email: string;
  password: string;
  nickname: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserPublicInfo;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken: string;
}

export interface UserPublicInfo {
  id: string;
  email: string;
  nickname: string;
  avatarUrl: string | null;
  role: 'user' | 'admin';
  createdAt: string;
  assessmentsCount: number;
}

export interface UpdateUserRequest {
  nickname?: string;
}
