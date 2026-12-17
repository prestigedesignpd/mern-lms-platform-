import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Heart,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { Outlet } from "react-router-dom";

import { STUDENT_DASHBOARD_MOCK } from "@/assets/mocks/student-dashboard.mock";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import type { DashboardNavItem } from "@/components/dashboard/DashboardSidebar";
import { useAuthStore } from "@/store";

export function StudentDashboardLayout() {
  const { student, notifications } = STUDENT_DASHBOARD_MOCK;
  const authUser = useAuthStore((state) => state.user);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const navItems: DashboardNavItem[] = [
    {
      label: "Dashboard",
      href: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Courses",
      href: "/student/courses",
      icon: BookOpen,
    },
    {
      label: "Completed Courses",
      href: "/student/completed",
      icon: CheckCircle2,
    },
    {
      label: "Wishlist",
      href: "/student/wishlist",
      icon: Heart,
    },
    {
      label: "My Certificates",
      href: "/student/certificates",
      icon: Award,
    },
    {
      label: "Payment History",
      href: "/student/payments",
      icon: CreditCard,
    },
    {
      label: "Notifications",
      href: "/student/notifications",
      icon: Bell,
      badgeCount: unreadCount,
    },
    {
      label: "Settings",
      href: "/student/settings",
      icon: Settings,
    },
  ];

  return (
    <DashboardLayout
      navItems={navItems}
      promoCard={{
        title: "Keep Learning!",
        description: "Your future is brighter with every course.",
        ctaLabel: "Browse Courses",
        ctaHref: "/courses",
      }}
      userName={authUser?.name ?? student.name}
      userRoleLabel={student.roleLabel}
      userAvatarUrl={authUser?.avatarUrl ?? student.avatarUrl}
      settingsHref="/student/settings"
      notifications={notifications}
      notificationsViewAllHref="/student/notifications"
    >
      <Outlet />
    </DashboardLayout>
  );
}
