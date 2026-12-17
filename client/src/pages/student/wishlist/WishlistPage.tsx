import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart2,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  Play,
  PlayCircle,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WishlistCourseItem } from "@/types/student.types";

type WishlistTab = "all" | "course" | "bundle";
const WISHLIST_STORAGE_KEY = "lms_wishlist_courses";

function loadSavedWishlist(): WishlistCourseItem[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as WishlistCourseItem[]) : [];
  } catch {
    return [];
  }
}

export function WishlistPage() {
  const [items, setItems] = useState<WishlistCourseItem[]>(loadSavedWishlist);
  const [activeTab, setActiveTab] = useState<WishlistTab>("all");
  const [sortBy, setSortBy] = useState<"recent" | "title">("recent");

  const filtered = useMemo(() => {
    const list =
      activeTab === "all"
        ? items
        : items.filter((item) => item.itemType === activeTab);

    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [items, activeTab, sortBy]);

  const handleRemove = (id: string, title: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
    toast.success(`Removed "${title}" from wishlist.`);
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="flex items-center gap-4 md:col-span-8">
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white sm:flex">
              <Heart className="size-6 fill-current" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                My Wishlist
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Your saved courses are right here.
              </p>
            </div>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Wishlist illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs & Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "all",
                label: `All Wishlist (${items.length})`,
                icon: Heart,
              },
              {
                id: "course",
                label: `Courses (${
                  items.filter((i) => i.itemType === "course").length
                })`,
                icon: Play,
              },
              {
                id: "bundle",
                label: `Bundles (${
                  items.filter((i) => i.itemType === "bundle").length
                })`,
                icon: Layers,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <select
          aria-label="Sort wishlist"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "recent" | "title")}
          className="h-9 border border-border bg-white px-3 text-xs font-semibold text-foreground focus:border-primary focus:outline-none"
        >
          <option value="recent">Sort by: Recently Added</option>
          <option value="title">Sort by: Title</option>
        </select>
      </div>

      {/* 2-Column Wishlist Cards */}
      {filtered.length === 0 ? (
        <div className="border border-border bg-white p-10 text-center">
          <p className="text-sm font-bold text-foreground">
            Your wishlist is empty.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Explore our catalog and save courses you want to take later.
          </p>
          <Button
            render={<Link to="/courses" />}
            className="mt-4 h-9 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground"
          >
            Browse Courses
          </Button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filtered.map((course) => (
            <article
              key={course.id}
              className="relative flex flex-col gap-4 border border-border bg-white p-4 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={() => handleRemove(course.id, course.title)}
                aria-label={`Remove ${course.title} from wishlist`}
                className="absolute right-3 top-3 inline-flex size-7 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>

              <Link
                to={`/courses/${course.slug}`}
                className="aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted sm:w-32"
              >
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </Link>

              <div className="min-w-0 flex-1 space-y-2 pr-6 sm:pr-0">
                <span className="inline-block bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                  {course.category}
                </span>

                <h2 className="truncate text-sm font-semibold text-foreground sm:text-base">
                  <Link
                    to={`/courses/${course.slug}`}
                    className="hover:text-primary"
                  >
                    {course.title}
                  </Link>
                </h2>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <img
                    src={course.instructorAvatarUrl}
                    alt={course.instructorName}
                    className="size-5 rounded-full bg-secondary object-cover"
                  />
                  <span>{course.instructorName}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle className="size-3 text-primary" />
                      {course.lessonsCount} Lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {course.durationLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BarChart2 className="size-3" />
                      {course.level}
                    </span>
                  </div>

                  <Button
                    render={<Link to={`/courses/${course.slug}`} />}
                    className="h-8 rounded-none bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    <Play className="size-3 fill-current" />
                    <span>View Course</span>
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Bottom CTA */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <GraduationCap className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Find more courses to add to your wishlist.
            </h2>
            <p className="text-xs text-muted-foreground">
              Explore our complete course library and discover more skills.
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/courses" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Browse Courses</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    </div>
  );
}
