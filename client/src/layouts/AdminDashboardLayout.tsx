import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  BookOpen,
  FolderKanban,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Outlet } from "react-router-dom";

import avatarJohn from "@/assets/images/avatar-john.svg";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import type { DashboardNavItem } from "@/components/dashboard/DashboardSidebar";
import {
  useAdminNotifications,
  useMarkAllAdminNotificationsRead,
} from "@/features/admin/useAdminQueries";
import { useAuthStore } from "@/store";

export function AdminDashboardLayout() {
  const authUser = useAuthStore((state) => state.user);
  const { data: notifData } = useAdminNotifications({ filter: "all", page: 1 });
  const markAllRead = useMarkAllAdminNotificationsRead();

  const headerNotifications = (notifData?.items ?? []).map((item) => ({
    id: item.id,
    category:
      item.category === "system" ? ("system" as const) : ("updates" as const),
    title: item.title,
    message: item.message,
    timeAgo: item.timeAgo,
    unread: item.unread,
    actionLabel: "View",
    actionHref: "/admin/notifications",
  }));
  const unreadCount = notifData?.stats.unread ?? 0;

  const navItems: DashboardNavItem[] = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: Users,
    },
    {
      label: "Courses",
      href: "/admin/courses",
      icon: BookOpen,
    },
    {
      label: "Course Approvals",
      href: "/admin/approvals",
      icon: ShieldCheck,
    },
    {
      label: "Categories",
      href: "/admin/categories",
      icon: FolderKanban,
    },
    {
      label: "Withdrawals",
      href: "/admin/withdrawals",
      icon: Wallet,
    },
    {
      label: "Transactions",
      href: "/admin/transactions",
      icon: ArrowLeftRight,
    },
    {
      label: "Reports",
      href: "/admin/reports",
      icon: BarChart3,
    },
    {
      label: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
      badgeCount: unreadCount,
    },
    {
      label: "Settings",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <DashboardLayout
      navItems={navItems}
      promoCard={{
        title: "Manage Your Platform",
        description: "Monitor operations and keep your LMS secure.",
        ctaLabel: "View Analytics",
        ctaHref: "/admin/reports",
      }}
      userName={authUser?.name ?? "Admin"}
      userRoleLabel="Super Admin"
      userAvatarUrl={authUser?.avatarUrl ?? avatarJohn}
      settingsHref="/admin/settings"
      notifications={headerNotifications}
      notificationsViewAllHref="/admin/notifications"
      onMarkAllNotificationsRead={() => markAllRead.mutate()}
    >
      <Outlet />
    </DashboardLayout>
  );
}
