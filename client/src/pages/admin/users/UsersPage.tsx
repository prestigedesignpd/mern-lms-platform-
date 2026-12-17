import { useState, type FormEvent } from "react";
import {
  Download,
  Eye,
  GraduationCap,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { useAdminUsers } from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";

type RoleTab = "all" | "student" | "educator" | "admin";

export function UsersPage() {
  const [roleTab, setRoleTab] = useState<RoleTab>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useAdminUsers({
    role: roleTab === "all" ? undefined : roleTab,
    status: statusFilter === "all" ? undefined : statusFilter,
    search: appliedSearch || undefined,
    page,
  });

  const users = data?.items ?? [];
  const counts = data?.counts ?? { all: 0, students: 0, educators: 0, admins: 0 };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Manage Users
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              View, manage, and control all users on the platform.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Manage users illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Users"
          value={counts.all.toLocaleString()}
          icon={Users}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Students"
          value={counts.students.toLocaleString()}
          icon={GraduationCap}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Educators"
          value={counts.educators.toLocaleString()}
          icon={UserCheck}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Admins"
          value={counts.admins.toLocaleString()}
          icon={ShieldCheck}
          iconBgClass="bg-emerald-50"
          iconColorClass="text-emerald-600"
        />
      </div>

      {/* Role Tabs + Export */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All Users (${counts.all})` },
              { id: "student", label: `Students (${counts.students})` },
              { id: "educator", label: `Educators (${counts.educators})` },
              { id: "admin", label: `Admins (${counts.admins})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={roleTab === tab.id}
              onClick={() => {
                setRoleTab(tab.id);
                setPage(1);
              }}
              className={cn(
                "border px-3.5 py-2 text-xs font-semibold transition-colors",
                roleTab === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-white text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={users.length === 0}
          className="h-9 rounded-none px-4 text-xs font-semibold"
        >
          <Download className="size-3.5" />
          <span>Export Users</span>
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="grid gap-2.5 border border-border bg-white p-3 sm:grid-cols-12"
      >
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search users by name, email, or ID..."
            className="h-10 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <Button
            type="submit"
            className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Filter
          </Button>
        </div>
      </form>

      {/* Data Table / States */}
      {isLoading ? (
        <LoadingState message="Loading users..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load users"
          description="Connect GET /api/v1/admin/users on the backend to list and manage platform users."
          onRetry={() => void refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="No user records match the current filter criteria."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-2.5 md:hidden">
            {users.map((user) => (
              <div
                key={user.id}
                className="space-y-2 border border-border bg-white p-4 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="text-muted-foreground">{user.email}</p>
                  </div>
                  <span
                    className={cn(
                      "px-2 py-0.5 text-[10px] font-bold uppercase",
                      user.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    )}
                  >
                    {user.status}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="capitalize text-muted-foreground">
                    Role: {user.role}
                  </span>
                  <Link
                    to={`/admin/users/${user.id}`}
                    className="font-bold text-primary"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto border border-border bg-white md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Last Login</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/30">
                    <td className="p-4 font-bold text-foreground">
                      {user.name}
                    </td>
                    <td className="p-4 text-muted-foreground">{user.email}</td>
                    <td className="p-4 capitalize">{user.role}</td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase",
                          user.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        )}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {user.joinedAt}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {user.lastLoginAt}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        to={`/admin/users/${user.id}`}
                        aria-label={`View ${user.name}`}
                        className="inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-primary"
                      >
                        <Eye className="size-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={data?.page ?? 1}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
