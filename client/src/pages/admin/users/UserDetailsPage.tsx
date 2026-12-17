import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldAlert,
  Star,
  Trash2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import avatarJohn from "@/assets/images/avatar-john.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import {
  useAdminUserDetails,
  useUpdateAdminUserStatus,
} from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";

export function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading, isError, refetch } = useAdminUserDetails(id);
  const statusMutation = useUpdateAdminUserStatus();

  const handleToggleSuspend = () => {
    if (!user) {
      return;
    }
    const nextStatus = user.status === "active" ? "suspended" : "active";
    statusMutation.mutate(
      { userId: user.id, status: nextStatus },
      {
        onSuccess: () => {
          toast.success(
            nextStatus === "suspended"
              ? "User account suspended."
              : "User account reactivated."
          );
        },
        onError: () => {
          toast.error("Failed to update user status.");
        },
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Users</span>
        </Link>
      </div>

      {/* Header */}
      <section className="border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          User Details
        </h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          View and manage user information.
        </p>
      </section>

      {isLoading ? (
        <LoadingState message="Loading user profile..." />
      ) : isError || !user ? (
        <ErrorState
          title="Unable to load user details"
          description="Connect GET /api/v1/admin/users/:id on the backend to inspect user activity and account controls."
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Profile Card */}
            <aside className="border border-border bg-white p-5 text-center lg:col-span-4">
              <div className="flex justify-end">
                <span
                  className={cn(
                    "px-2.5 py-0.5 text-[10px] font-bold uppercase",
                    user.status === "active"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  )}
                >
                  {user.status}
                </span>
              </div>

              <img
                src={user.avatarUrl || avatarJohn}
                alt={user.name}
                className="mx-auto mt-2 size-24 rounded-full bg-secondary object-cover ring-4 ring-primary/10"
              />

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <h2 className="text-lg font-semibold text-foreground">
                  {user.name}
                </h2>
                <BadgeCheck className="size-4 text-primary" />
              </div>
              <span className="mt-1 inline-block bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold capitalize text-primary">
                {user.role}
              </span>

              <ul className="mt-4 space-y-2 border-t border-border/70 pt-4 text-left text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Mail className="size-3.5 text-primary" />
                  <span className="truncate">{user.email}</span>
                </li>
                {user.phone && (
                  <li className="flex items-center gap-2">
                    <Phone className="size-3.5 text-primary" />
                    <span>{user.phone}</span>
                  </li>
                )}
                {user.location && (
                  <li className="flex items-center gap-2">
                    <MapPin className="size-3.5 text-primary" />
                    <span>{user.location}</span>
                  </li>
                )}
              </ul>

              <Button
                type="button"
                onClick={() => toast.info(`Opening message to ${user.name}`)}
                className="mt-5 h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <MessageSquare className="size-3.5" />
                <span>Send Message</span>
              </Button>
            </aside>

            {/* Right Stats + Bio + Enrolled Courses */}
            <div className="space-y-5 lg:col-span-8">
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatsCard
                  label="Enrolled Courses"
                  value={String(user.enrolledCoursesCount)}
                  icon={BookOpen}
                />
                <StatsCard
                  label="Completed Courses"
                  value={String(user.completedCoursesCount)}
                  icon={CheckCircle2}
                  iconBgClass="bg-emerald-50"
                  iconColorClass="text-emerald-600"
                />
                <StatsCard
                  label="Learning Time"
                  value={`${user.learningHours}h`}
                  icon={Clock}
                  iconBgClass="bg-violet-50"
                  iconColorClass="text-violet-600"
                />
                <StatsCard
                  label="Average Rating"
                  value={user.averageRating.toFixed(1)}
                  icon={Star}
                  iconBgClass="bg-amber-50"
                  iconColorClass="text-amber-500"
                />
              </div>

              <div className="grid gap-5 border border-border bg-white p-5 md:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    About This User
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {user.bio || "No bio provided."}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Learning Interests
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {user.interests.length > 0 ? (
                        user.interests.map((tag) => (
                          <span
                            key={tag}
                            className="bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary"
                          >
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          None listed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border border-border bg-white p-5">
                <h3 className="mb-3 text-sm font-semibold text-foreground">
                  Enrolled Courses
                </h3>
                {user.enrolledCourses.length === 0 ? (
                  <EmptyState
                    title="No enrolled courses"
                    description="This user has not enrolled in any courses yet."
                  />
                ) : (
                  <ul className="divide-y divide-border/70">
                    {user.enrolledCourses.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between gap-3 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-foreground">{c.title}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {c.instructorName}
                          </p>
                        </div>
                        <span className="font-semibold text-primary">
                          {c.progressPercent}%
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Account Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-white p-5">
                <div className="text-xs">
                  <p className="font-semibold text-foreground">
                    Account Information
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    ID: <span className="font-mono">{user.id}</span> · Joined{" "}
                    {user.joinedAt}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={statusMutation.isPending}
                    onClick={handleToggleSuspend}
                    className="h-9 rounded-none text-xs font-semibold"
                  >
                    <ShieldAlert className="size-3.5 text-amber-600" />
                    <span>
                      {user.status === "active"
                        ? "Suspend Account"
                        : "Reactivate Account"}
                    </span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      toast.info("User deletion requires confirmation.")
                    }
                    className="h-9 rounded-none border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Delete User</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
