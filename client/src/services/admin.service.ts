import { apiClient } from "@/services/api/axios";
import type {
  AdminApprovalsListResponse,
  AdminCategoriesListResponse,
  AdminCoursesListResponse,
  AdminDashboardOverviewResponse,
  AdminNotificationsListResponse,
  AdminPlatformSettings,
  AdminReportsResponse,
  AdminTransactionsListResponse,
  AdminUserDetailsResponse,
  AdminUsersListResponse,
  AdminWithdrawalsListResponse,
} from "@/types/admin.types";

export interface AdminUsersQueryParams {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
}

export interface AdminCoursesQueryParams {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
}

export interface AdminCategoriesQueryParams {
  search?: string;
  status?: string;
  sort?: string;
  page?: number;
}

export const adminService = {
  async getDashboardOverview(timeframe: "7d" | "30d" | "90d") {
    const { data } = await apiClient.get<AdminDashboardOverviewResponse>(
      "/admin/overview",
      { params: { timeframe } }
    );
    return data;
  },

  async getUsers(params: AdminUsersQueryParams) {
    const { data } = await apiClient.get<AdminUsersListResponse>(
      "/admin/users",
      { params }
    );
    return data;
  },

  async getUserById(userId: string) {
    const { data } = await apiClient.get<AdminUserDetailsResponse>(
      `/admin/users/${encodeURIComponent(userId)}`
    );
    return data;
  },

  async updateUserStatus(userId: string, status: "active" | "suspended") {
    const { data } = await apiClient.patch<{ status: string }>(
      `/admin/users/${encodeURIComponent(userId)}/status`,
      { status }
    );
    return data;
  },

  async getCourses(params: AdminCoursesQueryParams) {
    const { data } = await apiClient.get<AdminCoursesListResponse>(
      "/admin/courses",
      { params }
    );
    return data;
  },

  async getCourseApprovals(params: {
    search?: string;
    status?: string;
    page?: number;
  }) {
    const { data } = await apiClient.get<AdminApprovalsListResponse>(
      "/admin/courses/approvals",
      { params }
    );
    return data;
  },

  async reviewCourseApproval(
    courseId: string,
    decision: "approved" | "rejected",
    reason?: string
  ) {
    const { data } = await apiClient.patch<{ status: string }>(
      `/admin/courses/${encodeURIComponent(courseId)}/approval`,
      { decision, reason }
    );
    return data;
  },

  async getCategories(params: AdminCategoriesQueryParams) {
    const { data } = await apiClient.get<AdminCategoriesListResponse>(
      "/admin/categories",
      { params }
    );
    return data;
  },

  async createCategory(payload: {
    name: string;
    description: string;
    status: "active" | "inactive";
  }) {
    const { data } = await apiClient.post("/admin/categories", payload);
    return data;
  },

  async getWithdrawals(params: {
    status?: string;
    dateRange?: string;
    page?: number;
  }) {
    const { data } = await apiClient.get<AdminWithdrawalsListResponse>(
      "/admin/withdrawals",
      { params }
    );
    return data;
  },

  async reviewWithdrawal(
    withdrawalId: string,
    decision: "completed" | "rejected"
  ) {
    const { data } = await apiClient.patch<{ status: string }>(
      `/admin/withdrawals/${encodeURIComponent(withdrawalId)}`,
      { decision }
    );
    return data;
  },

  async getTransactions(params: {
    type?: string;
    dateRange?: string;
    page?: number;
  }) {
    const { data } = await apiClient.get<AdminTransactionsListResponse>(
      "/admin/transactions",
      { params }
    );
    return data;
  },

  async getNotifications(params: { filter?: string; page?: number }) {
    const { data } = await apiClient.get<AdminNotificationsListResponse>(
      "/admin/notifications",
      { params }
    );
    return data;
  },

  async markAllNotificationsRead() {
    const { data } = await apiClient.patch<{ updated: number }>(
      "/admin/notifications/read-all"
    );
    return data;
  },

  async getSettings() {
    const { data } =
      await apiClient.get<AdminPlatformSettings>("/admin/settings");
    return data;
  },

  async updateSettings(payload: Omit<AdminPlatformSettings, "updatedAt">) {
    const { data } = await apiClient.put<AdminPlatformSettings>(
      "/admin/settings",
      payload
    );
    return data;
  },

  async getReports(timeframe: AdminReportsResponse["timeframe"]) {
    const { data } = await apiClient.get<AdminReportsResponse>(
      "/admin/reports",
      { params: { timeframe } }
    );
    return data;
  },
};
