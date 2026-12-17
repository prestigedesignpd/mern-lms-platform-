import { useState, type FormEvent } from "react";
import { Menu, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationDropdown } from "@/components/dashboard/NotificationDropdown";
import { ProfileDropdown } from "@/components/dashboard/ProfileDropdown";
import type { StudentNotificationItem } from "@/types/student.types";

interface DashboardHeaderProps {
  onOpenMobileMenu: () => void;
  userName: string;
  userRoleLabel: string;
  userAvatarUrl: string;
  settingsHref: string;
  notifications: StudentNotificationItem[];
  notificationsViewAllHref?: string;
  onMarkAllNotificationsRead?: () => void;
}

function formatRouteLabel(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "dashboard";
  return last
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function DashboardHeader({
  onOpenMobileMenu,
  userName,
  userRoleLabel,
  userAvatarUrl,
  settingsHref,
  notifications,
  notificationsViewAllHref,
  onMarkAllNotificationsRead,
}: DashboardHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = formatRouteLabel(location.pathname);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : "/courses");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex size-9 shrink-0 items-center justify-center border border-border text-slate-700 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="hidden items-center gap-2 border-r border-border pr-3 sm:flex">
          <span className="text-xs font-medium text-slate-400">
            {userRoleLabel}
          </span>
          <span className="text-xs text-slate-300">/</span>
          <span className="text-xs font-semibold text-slate-800">
            {pageTitle}
          </span>
        </div>

        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <label htmlFor="dashboard-course-search" className="sr-only">
            Search for courses
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            id="dashboard-course-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("dashboard.searchPlaceholder")}
            className="h-9 w-full border border-input bg-slate-50 ps-9 pe-3 text-xs font-normal text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none"
          />
        </form>
      </div>

      <div className="flex items-center gap-2.5">
        <LanguageSwitcher compact />
        <NotificationDropdown
          initialItems={notifications}
          viewAllHref={notificationsViewAllHref}
          onMarkAllRead={onMarkAllNotificationsRead}
        />
        <ProfileDropdown
          name={userName}
          roleLabel={userRoleLabel}
          avatarUrl={userAvatarUrl}
          settingsHref={settingsHref}
        />
      </div>
    </header>
  );
}
