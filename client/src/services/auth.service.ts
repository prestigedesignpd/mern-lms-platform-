import { apiClient } from "@/services/api/axios";

export type AuthUserRole = "student" | "educator" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthUserRole;
  avatarUrl?: string;
  isVerified?: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "student" | "educator";
}

export interface AuthResponse {
  user: AuthUser;
  message?: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>(
      "/auth/register",
      payload
    );
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
  },

  async getCurrentUser(): Promise<AuthUser> {
    const { data } = await apiClient.get<{ user: AuthUser }>("/users/me");
    return data.user;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      "/auth/forgot-password",
      { email }
    );
    return data;
  },

  async resetPassword(
    token: string,
    password: string
  ): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      "/auth/reset-password",
      { token, password }
    );
    return data;
  },

  async verifyEmail(token: string): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      "/auth/verify-email",
      { token }
    );
    return data;
  },
};
