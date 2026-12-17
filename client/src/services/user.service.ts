import { apiClient } from "@/services/api/axios";
import type { AuthUser } from "@/services/auth.service";

export interface UpdateProfilePayload {
  name?: string;
  bio?: string;
  phone?: string;
  location?: string;
  avatarUrl?: string;
  preferredLanguage?: "en" | "fr" | "es" | "ar";
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UserNotificationPreferences {
  emailNotifications: boolean;
  courseUpdates: boolean;
  marketingEmails: boolean;
}

export const userService = {
  async getProfile(): Promise<AuthUser> {
    const { data } = await apiClient.get<{ user: AuthUser }>("/users/me");
    return data.user;
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
    const { data } = await apiClient.patch<{ user: AuthUser }>(
      "/users/me",
      payload
    );
    return data.user;
  },

  async changePassword(
    payload: ChangePasswordPayload
  ): Promise<{ message: string }> {
    const { data } = await apiClient.patch<{ message: string }>(
      "/users/me/password",
      payload
    );
    return data;
  },

  async updateNotificationPreferences(
    payload: UserNotificationPreferences
  ): Promise<UserNotificationPreferences> {
    const { data } = await apiClient.patch<UserNotificationPreferences>(
      "/users/me/notifications",
      payload
    );
    return data;
  },
};
