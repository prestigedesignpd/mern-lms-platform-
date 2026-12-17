import { useState, type ReactNode } from "react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardSidebar";
import { MobileSidebar } from "@/components/dashboard/MobileSidebar";
import { cn } from "@/lib/utils";
import type { StudentNotificationItem } from "@/types/student.types";

interface DashboardLayoutProps {
  navItems: DashboardNavItem[];
  promoCard?: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
  userName: string;
  userRoleLabel: string;
  userAvatarUrl: string;
  settingsHref: string;
  notifications: StudentNotificationItem[];
  notificationsViewAllHref?: string;
  onMarkAllNotificationsRead?: () => void;
  children: ReactNode;
}

export function DashboardLayout({
  navItems,
  promoCard,
  userName,
  userRoleLabel,
  userAvatarUrl,
  settingsHref,
  notifications,
  notificationsViewAllHref,
  onMarkAllNotificationsRead,
  children,
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50/70 text-slate-900">
      {/* Desktop Fixed / Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-white transition-all duration-200 lg:block",
          sidebarCollapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen overflow-y-auto">
          <DashboardSidebar
            navItems={navItems}
            promoCard={promoCard}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      <MobileSidebar
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={navItems}
        promoCard={promoCard}
      />

      {/* Full-Width Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userName={userName}
          userRoleLabel={userRoleLabel}
          userAvatarUrl={userAvatarUrl}
          settingsHref={settingsHref}
          notifications={notifications}
          notificationsViewAllHref={notificationsViewAllHref}
          onMarkAllNotificationsRead={onMarkAllNotificationsRead}
        />

        <main className="w-full flex-1 p-4 sm:p-6 lg:px-8 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
