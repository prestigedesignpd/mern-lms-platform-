import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  adminService,
  type AdminCategoriesQueryParams,
  type AdminCoursesQueryParams,
  type AdminUsersQueryParams,
} from "@/services/admin.service";
import type {
  AdminPlatformSettings,
  AdminReportsResponse,
} from "@/types/admin.types";

export function useAdminOverview(timeframe: "7d" | "30d" | "90d") {
  return useQuery({
    queryKey: ["admin", "overview", timeframe],
    queryFn: () => adminService.getDashboardOverview(timeframe),
    retry: false,
  });
}

export function useAdminUsers(params: AdminUsersQueryParams) {
  return useQuery({
    queryKey: ["admin", "users", params],
    queryFn: () => adminService.getUsers(params),
    retry: false,
  });
}

export function useAdminUserDetails(userId: string | undefined) {
  return useQuery({
    queryKey: ["admin", "user", userId],
    queryFn: () => adminService.getUserById(userId ?? ""),
    enabled: Boolean(userId),
    retry: false,
  });
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      status,
    }: {
      userId: string;
      status: "active" | "suspended";
    }) => adminService.updateUserStatus(userId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "user"] });
    },
  });
}

export function useAdminCourses(params: AdminCoursesQueryParams) {
  return useQuery({
    queryKey: ["admin", "courses", params],
    queryFn: () => adminService.getCourses(params),
    retry: false,
  });
}

export function useAdminApprovals(params: {
  search?: string;
  status?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["admin", "approvals", params],
    queryFn: () => adminService.getCourseApprovals(params),
    retry: false,
  });
}

export function useReviewCourseApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      courseId,
      decision,
      reason,
    }: {
      courseId: string;
      decision: "approved" | "rejected";
      reason?: string;
    }) => adminService.reviewCourseApproval(courseId, decision, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "approvals"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    },
  });
}

export function useAdminCategories(params: AdminCategoriesQueryParams) {
  return useQuery({
    queryKey: ["admin", "categories", params],
    queryFn: () => adminService.getCategories(params),
    retry: false,
  });
}

export function useCreateAdminCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      description: string;
      status: "active" | "inactive";
    }) => adminService.createCategory(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
    },
  });
}

export function useAdminWithdrawals(params: {
  status?: string;
  dateRange?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["admin", "withdrawals", params],
    queryFn: () => adminService.getWithdrawals(params),
    retry: false,
  });
}

export function useReviewAdminWithdrawal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      withdrawalId,
      decision,
    }: {
      withdrawalId: string;
      decision: "completed" | "rejected";
    }) => adminService.reviewWithdrawal(withdrawalId, decision),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin", "withdrawals"],
      });
    },
  });
}

export function useAdminTransactions(params: {
  type?: string;
  dateRange?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["admin", "transactions", params],
    queryFn: () => adminService.getTransactions(params),
    retry: false,
  });
}

export function useAdminNotifications(params: {
  filter?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: ["admin", "notifications", params],
    queryFn: () => adminService.getNotifications(params),
    retry: false,
  });
}

export function useMarkAllAdminNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminService.markAllNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin", "notifications"],
      });
    },
  });
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => adminService.getSettings(),
    retry: false,
  });
}

export function useUpdateAdminSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<AdminPlatformSettings, "updatedAt">) =>
      adminService.updateSettings(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
  });
}

export function useAdminReports(timeframe: AdminReportsResponse["timeframe"]) {
  return useQuery({
    queryKey: ["admin", "reports", timeframe],
    queryFn: () => adminService.getReports(timeframe),
    retry: false,
  });
}
