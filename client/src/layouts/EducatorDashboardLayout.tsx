import {
  Bell,
  BookOpen,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { Outlet } from "react-router-dom";

import { EDUCATOR_DASHBOARD_MOCK } from "@/assets/mocks/educator-dashboard.mock";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import type { DashboardNavItem } from "@/components/dashboard/DashboardSidebar";
import { useAuthStore } from "@/store";

export function EducatorDashboardLayout() {
  const { educator, notifications, unreadMessagesCount } =
    EDUCATOR_DASHBOARD_MOCK;
  const authUser = useAuthStore((state) => state.user);
  const unreadNotificationsCount = notifications.filter((n) => n.unread).length;

  const navItems: DashboardNavItem[] = [
    {
      label: "Dashboard",
      href: "/educator/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Courses",
      href: "/educator/courses",
      icon: BookOpen,
    },
    {
      label: "My Students",
      href: "/educator/students",
      icon: Users,
    },
    {
      label: "Earnings",
      href: "/educator/earnings",
      icon: Wallet,
    },
    {
      label: "Messages",
      href: "/educator/messages",
      icon: MessageSquare,
      badgeCount: unreadMessagesCount,
    },
    {
      label: "Notifications",
      href: "/educator/notifications",
      icon: Bell,
      badgeCount: unreadNotificationsCount,
    },
    {
      label: "Profile Settings",
      href: "/educator/settings",
      icon: Settings,
    },
  ];

  return (
    <DashboardLayout
      navItems={navItems}
      promoCard={{
        title: "Create Impact",
        description: "Share your knowledge and help more learners grow.",
        ctaLabel: "Create Course",
        ctaHref: "/educator/courses/new",
      }}
      userName={authUser?.name ?? educator.name}
      userRoleLabel={educator.roleLabel}
      userAvatarUrl={authUser?.avatarUrl ?? educator.avatarUrl}
      settingsHref="/educator/settings"
      notifications={notifications}
      notificationsViewAllHref="/educator/notifications"
    >
      <Outlet />
    </DashboardLayout>
  );
}
