import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { PUBLIC_NAV_LINKS } from "@/assets/mocks/home.mock";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store";

export type NavbarUserRole = "guest" | "student" | "educator" | "admin";

interface NavbarProps {
  /** Optional override until the real auth store is connected to the backend. */
  role?: NavbarUserRole;
  userName?: string;
}

const ROLE_MENU_CONFIG: Record<
  Exclude<NavbarUserRole, "guest">,
  {
    quickLinkLabel: string;
    quickLinkHref: string;
    dashboardHref: string;
    settingsHref: string;
    roleLabel: string;
    items: { label: string; href: string }[];
  }
> = {
  student: {
    quickLinkLabel: "My Learning",
    quickLinkHref: "/student/courses",
    dashboardHref: "/student/dashboard",
    settingsHref: "/student/settings",
    roleLabel: "Student",
    items: [
      { label: "My Courses", href: "/student/courses" },
      { label: "Wishlist", href: "/student/wishlist" },
      { label: "Certificates", href: "/student/certificates" },
    ],
  },
  educator: {
    quickLinkLabel: "Instructor Studio",
    quickLinkHref: "/educator/dashboard",
    dashboardHref: "/educator/dashboard",
    settingsHref: "/educator/settings",
    roleLabel: "Educator",
    items: [
      { label: "My Courses", href: "/educator/courses" },
      { label: "Create Course", href: "/educator/courses/new" },
      { label: "Earnings", href: "/educator/earnings" },
    ],
  },
  admin: {
    quickLinkLabel: "Admin Panel",
    quickLinkHref: "/admin/dashboard",
    dashboardHref: "/admin/dashboard",
    settingsHref: "/admin/settings",
    roleLabel: "Admin",
    items: [
      { label: "Users", href: "/admin/users" },
      { label: "Course Approvals", href: "/admin/approvals" },
      { label: "Reports", href: "/admin/reports" },
    ],
  },
};

export function Navbar({ role, userName }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const navLabel = (href: string, fallback: string) => {
    if (href === "/courses") return t("nav.courses");
    if (href === "/instructors") return t("nav.instructors");
    if (href === "/pricing") return t("nav.pricing");
    return fallback;
  };

  const effectiveRole: NavbarUserRole = role ?? authUser?.role ?? "guest";
  const effectiveUserName = userName ?? authUser?.name ?? "Account";
  const roleConfig =
    effectiveRole === "guest" ? null : ROLE_MENU_CONFIG[effectiveRole];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate("/courses");
      return;
    }
    navigate(`/courses?q=${encodeURIComponent(trimmed)}`);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    void authService.logout().catch(() => {});
    clearAuth();
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    toast.success("Logged out.");
    navigate("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      {/* Subtle top announcement strip */}
      <div className="bg-primary-soft/60 py-1.5 text-center text-[11px] font-medium text-slate-700">
        <div className="lms-container flex items-center justify-center gap-2">
          <Sparkles className="size-3.5 text-primary" />
          <span>
            {t("nav.announcementPrefix")}{" "}
            <span className="font-semibold text-primary">AI &amp; ML</span>{" "}
            {t("nav.announcementMiddle")}{" "}
            <span className="font-semibold text-primary">
              Cloud &amp; DevOps
            </span>{" "}
            {t("nav.announcementSuffix")}
          </span>
          <Link
            to="/courses"
            className="hidden font-semibold text-primary underline underline-offset-2 hover:text-primary-hover sm:inline"
          >
            {t("nav.browsePrograms")}
          </Link>
        </div>
      </div>

      {/* 3-Zone Desktop Header: Logo left | Centered navlinks | Search + Auth right */}
      <div className="lms-container grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:gap-8">
        <Logo />

        {/* Centered Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-2 lg:flex"
        >
          {PUBLIC_NAV_LINKS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "relative px-4 py-2 text-[13.5px] font-medium transition-colors",
                  isActive
                    ? "font-semibold text-primary after:absolute after:inset-x-4 after:bottom-0.5 after:h-0.5 after:bg-primary"
                    : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                )
              }
            >
              {navLabel(item.href, item.label)}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center justify-end gap-2.5">
          <div className="hidden items-center gap-2.5 md:flex">
            <form onSubmit={handleSearchSubmit} className="relative">
              <label htmlFor="navbar-course-search" className="sr-only">
                {t("nav.searchPlaceholder")}
              </label>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
              <input
                id="navbar-course-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("nav.searchPlaceholder")}
                className="h-9 w-44 border border-input bg-slate-50 ps-8.5 pe-3 text-xs font-normal text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none lg:w-52"
              />
            </form>

            <LanguageSwitcher compact />

            {roleConfig ? (
              <div className="flex items-center gap-2">
                <Link
                  to={roleConfig.quickLinkHref}
                  className="inline-flex h-9 items-center gap-1.5 border border-primary/25 bg-indigo-50 px-3 text-xs font-medium text-primary transition-colors hover:bg-indigo-100"
                >
                  <BookOpen className="size-3.5" />
                  <span>{roleConfig.quickLinkLabel}</span>
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                    aria-expanded={accountMenuOpen}
                    className="inline-flex h-9 items-center gap-2 border border-border bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span className="max-w-[96px] truncate">
                      {effectiveUserName}
                    </span>
                    <ChevronDown className="size-3.5 text-slate-400" />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 top-11 z-50 w-48 border border-border bg-white py-1 shadow-md">
                      <div className="border-b border-border px-3 py-2">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {effectiveUserName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {roleConfig.roleLabel}
                        </p>
                      </div>
                      <Link
                        to={roleConfig.dashboardHref}
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        <LayoutDashboard className="size-3.5 text-slate-400" />
                        Dashboard
                      </Link>
                      {roleConfig.items.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setAccountMenuOpen(false)}
                          className="block px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          {item.label}
                        </Link>
                      ))}
                      <Link
                        to={roleConfig.settingsHref}
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        <Settings className="size-3.5 text-slate-400" />
                        Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 border-t border-border px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="size-3.5" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[13.5px] font-medium text-slate-700 transition-colors hover:text-primary"
                >
                  {t("nav.login")}
                </Link>

                <Button
                  render={<Link to="/register" />}
                  className="h-9 rounded-none bg-primary px-4 text-[13px] font-medium text-primary-foreground shadow-xs hover:bg-primary-hover"
                >
                  <span>{t("nav.signUp")}</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-label="Open navigation menu"
            className="inline-flex size-9 items-center justify-center border border-border text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>
    </header>

    {/* Modern Animated Mobile Slide-Over Drawer (outside header so backdrop-blur doesn't trap fixed positioning) */}
    <div
      className={cn(
        "fixed inset-0 z-50 lg:hidden",
        mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
      )}
      aria-hidden={!mobileMenuOpen}
    >
      {/* Backdrop */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        className={cn(
          "fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out",
          mobileMenuOpen ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={cn(
          "fixed inset-y-0 right-0 flex h-dvh w-full max-w-[320px] flex-col justify-between overflow-y-auto border-l border-border bg-white shadow-2xl transition-transform duration-300 ease-out",
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
          {/* Drawer Header */}
          <div className="flex flex-col">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex size-8 items-center justify-center border border-border text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Search */}
            <div className="border-b border-border/70 p-4">
              <form onSubmit={handleSearchSubmit} className="relative">
                <label htmlFor="mobile-course-search" className="sr-only">
                  Search courses
                </label>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="mobile-course-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  className="h-10 w-full border border-input bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary focus:bg-white focus:outline-none"
                />
              </form>
            </div>

            {/* Navigation Links */}
            <nav className="space-y-1 p-3">
              <p className="px-3 pb-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Explore
              </p>
              {PUBLIC_NAV_LINKS.map((item, idx) => (
                <NavLink
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    transitionDelay: mobileMenuOpen ? `${(idx + 1) * 40}ms` : "0ms",
                  }}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center justify-between px-3 py-3 text-sm font-medium transition-all duration-200",
                      mobileMenuOpen
                        ? "translate-x-0 opacity-100"
                        : "translate-x-4 opacity-0",
                      isActive
                        ? "bg-indigo-50 font-semibold text-primary"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    )
                  }
                >
                  <span>{navLabel(item.href, item.label)}</span>
                  <ChevronRight className="size-4 text-slate-400" />
                </NavLink>
              ))}

              {roleConfig && (
                <>
                  <p className="px-3 pb-1.5 pt-4 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    {roleConfig.roleLabel}
                  </p>
                  <Link
                    to={roleConfig.dashboardHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <span>Dashboard</span>
                    <ChevronRight className="size-4 text-slate-400" />
                  </Link>
                  {roleConfig.items.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="size-4 text-slate-400" />
                    </Link>
                  ))}
                </>
              )}
            </nav>
          </div>

          {/* Drawer Footer */}
          <div className="space-y-3 border-t border-border bg-slate-50/70 p-4">
            {roleConfig ? (
              <div className="space-y-2">
                <Button
                  render={
                    <Link
                      to={roleConfig.quickLinkHref}
                      onClick={() => setMobileMenuOpen(false)}
                    />
                  }
                  className="h-10 w-full rounded-none bg-primary text-xs font-medium text-primary-foreground hover:bg-primary-hover"
                >
                  {roleConfig.quickLinkLabel}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="h-10 w-full rounded-none border-border bg-white text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  Log Out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  render={
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} />
                  }
                  className="h-10 rounded-none border-border bg-white text-xs font-medium text-slate-800 hover:bg-slate-100"
                >
                  Login
                </Button>
                <Button
                  render={
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                    />
                  }
                  className="h-10 rounded-none bg-primary text-xs font-medium text-primary-foreground hover:bg-primary-hover"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-500">
                {t("language.label")}
              </span>
              <LanguageSwitcher placement="top" />
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>{t("nav.trustedLearners")}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
