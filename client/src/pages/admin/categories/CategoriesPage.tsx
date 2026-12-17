import { useState, type FormEvent } from "react";
import {
  BookOpen,
  FolderKanban,
  Plus,
  Search,
  Star,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import {
  useAdminCategories,
  useCreateAdminCategory,
} from "@/features/admin/useAdminQueries";
import { cn } from "@/lib/utils";

export function CategoriesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newStatus, setNewStatus] = useState<"active" | "inactive">("active");

  const { data, isLoading, isError, refetch } = useAdminCategories({
    search: appliedSearch || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    sort: sortBy,
    page,
  });

  const createMutation = useCreateAdminCategory();

  const categories = data?.items ?? [];
  const stats = data?.stats;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleCreateCategory = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }

    createMutation.mutate(
      {
        name: newName.trim(),
        description: newDescription.trim(),
        status: newStatus,
      },
      {
        onSuccess: () => {
          toast.success(`Category "${newName.trim()}" created.`);
          setModalOpen(false);
          setNewName("");
          setNewDescription("");
        },
        onError: () => {
          toast.error("Failed to create category.");
        },
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Categories
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage course categories and organize your content.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Categories illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Categories"
          value={String(stats?.totalCategories ?? 0)}
          icon={FolderKanban}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Total Courses"
          value={String(stats?.totalCourses ?? 0)}
          icon={BookOpen}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Total Enrollments"
          value={stats ? stats.totalEnrollments.toLocaleString() : "0"}
          icon={Users}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Average Rating"
          value={stats ? stats.averageRating.toFixed(1) : "0.0"}
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-500"
        />
      </div>

      {/* Controls Bar */}
      <form
        onSubmit={handleSearch}
        className="grid gap-2.5 border border-border bg-white p-3 sm:grid-cols-12"
      >
        <div className="sm:col-span-3">
          <Button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus className="size-4" />
            <span>Add Category</span>
          </Button>
        </div>

        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search categories..."
            className="h-10 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <select
            aria-label="Status filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <select
            aria-label="Sort categories"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground"
          >
            <option value="name">Sort: Name</option>
            <option value="courses">Sort: Courses</option>
          </select>
        </div>
      </form>

      {/* Table / States */}
      {isLoading ? (
        <LoadingState message="Loading categories..." />
      ) : isError ? (
        <ErrorState
          title="Unable to load categories"
          description="Connect GET /api/v1/admin/categories on the backend to manage course categories."
          onRetry={() => void refetch()}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create your first course category to organize the catalog."
          action={
            <Button
              type="button"
              onClick={() => setModalOpen(true)}
              className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              <Plus className="size-3.5" />
              <span>Add Category</span>
            </Button>
          }
        />
      ) : (
        <>
          <div className="overflow-x-auto border border-border bg-white">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/60 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-4">#</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Courses</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {categories.map((cat, idx) => (
                  <tr key={cat.id} className="hover:bg-muted/30">
                    <td className="p-4 text-muted-foreground">{idx + 1}</td>
                    <td className="p-4 font-bold text-foreground">
                      {cat.name}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {cat.description}
                    </td>
                    <td className="p-4 font-semibold">{cat.coursesCount}</td>
                    <td className="p-4">
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase",
                          cat.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        )}
                      >
                        {cat.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {cat.createdAt}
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

      {/* Add Category Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreateCategory}
            className="w-full max-w-md space-y-4 border border-border bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-sm font-semibold text-foreground">
                Add New Category
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="cat-name"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Category Name *
              </label>
              <input
                id="cat-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Cloud & DevOps"
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cat-desc"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Description
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief category description..."
                className="w-full border border-input bg-surface-subtle p-3 text-xs focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cat-status"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Status
              </label>
              <select
                id="cat-status"
                value={newStatus}
                onChange={(e) =>
                  setNewStatus(e.target.value as "active" | "inactive")
                }
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              {createMutation.isPending ? "Creating..." : "Create Category"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
