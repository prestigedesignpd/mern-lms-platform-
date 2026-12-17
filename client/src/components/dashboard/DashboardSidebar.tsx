import { ArrowRight, LogOut, Trophy, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface DashboardSidebarProps {
  navItems: DashboardNavItem[];
  promoCard?: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

export function DashboardSidebar({
  navItems,
  promoCard,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: DashboardSidebarProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const handleLogout = () => {
    void authService.logout().catch(() => {});
    clearAuth();
    onNavigate?.();
    toast.success("Logged out.");
    navigate("/login");
  };

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between bg-white py-5",
        collapsed ? "px-2.5" : "px-4"
      )}
    >
      <div>
        <div
          className={cn(
            "mb-6 flex items-center",
            collapsed
              ? "flex-col gap-3 px-0"
              : "justify-between px-2"
          )}
        >
          <Logo showText={!collapsed} />
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden size-8 shrink-0 items-center justify-center text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:inline-flex"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-5"
              >
                <path
                  fill="currentColor"
                  d="M13.5 9V4H20v5zM4 12V4h6.5v8zm9.5 8v-8H20v8zM4 20v-5h6.5v5z"
                />
              </svg>
            </button>
          )}
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center py-2.5 text-xs transition-colors",
                    collapsed ? "justify-center px-2" : "justify-between px-3",
                    isActive
                      ? "bg-primary-soft font-semibold text-primary before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-primary"
                      : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  )
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed &&
                  item.badgeCount !== undefined &&
                  item.badgeCount > 0 && (
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-semibold text-white">
                      {item.badgeCount}
                    </span>
                  )}
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? t("nav.logout") : undefined}
            className={cn(
              "flex w-full items-center gap-3 py-2.5 text-start text-xs font-medium text-slate-600 transition-colors hover:bg-destructive/10 hover:text-destructive",
              collapsed ? "justify-center px-2" : "px-3"
            )}
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && <span>{t("nav.logout")}</span>}
          </button>
        </nav>
      </div>

      {promoCard && !collapsed && (
        <div className="mt-6 border border-primary/15 bg-surface-lavender p-4 text-center">
          <div className="mx-auto mb-2.5 flex size-10 items-center justify-center bg-white text-amber-500 shadow-2xs">
            <Trophy className="size-5" />
          </div>
          <h3 className="text-xs font-semibold text-slate-900">
            {promoCard.title}
          </h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            {promoCard.description}
          </p>
          <Button
            render={<Link to={promoCard.ctaHref} onClick={onNavigate} />}
            className="mt-3 h-9 w-full rounded-none bg-primary text-xs font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <span>{promoCard.ctaLabel}</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
