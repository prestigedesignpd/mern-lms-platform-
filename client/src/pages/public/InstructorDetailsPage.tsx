import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Globe,
  Mail,
  MapPin,
  Star,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import { LoadingState } from "@/components/common/LoadingState";
import { CourseReviews } from "@/components/courses/CourseReviews";
import { CourseCard } from "@/components/public/CourseCard";
import { CTASection } from "@/components/public/CTASection";
import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";

export function InstructorDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const [isFollowing, setIsFollowing] = useState(false);

  const instructorQuery = useQuery({
    queryKey: ["public-instructor", slug],
    queryFn: () => courseService.getInstructorById(slug ?? ""),
    enabled: Boolean(slug),
  });

  if (instructorQuery.isLoading) {
    return (
      <section className="py-16">
        <div className="lms-container">
          <LoadingState message="Loading instructor profile..." />
        </div>
      </section>
    );
  }

  const instructor = instructorQuery.data;

  if (instructorQuery.isError || !instructor) {
    return (
      <section className="py-16">
        <div className="lms-container text-center">
          <h1 className="text-2xl font-extrabold text-foreground">
            Instructor Not Found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The instructor profile you are looking for is unavailable.
          </p>
          <Button
            render={<Link to="/instructors" />}
            className="mt-5 h-10 rounded-none bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Instructors</span>
          </Button>
        </div>
      </section>
    );
  }

  const handleToggleFollow = () => {
    setIsFollowing((prev) => {
      const next = !prev;
      toast.success(
        next
          ? `You are now following ${instructor.name}.`
          : `Unfollowed ${instructor.name}.`
      );
      return next;
    });
  };

  return (
    <>
      {/* Profile Hero */}
      <section className="border-b border-border/70 bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container">
          <Link
            to="/instructors"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Instructors</span>
          </Link>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Left Profile Overview */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start lg:col-span-8">
              <div className="relative w-36 shrink-0 border border-border bg-white p-1.5 sm:w-44">
                <img
                  src={instructor.avatarUrl}
                  alt={instructor.name}
                  className="aspect-square w-full bg-secondary object-cover"
                />
                <span className="mt-1.5 flex items-center justify-center gap-1 bg-primary px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  <Star className="size-3 fill-current" />
                  Top Instructor
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                      {instructor.name}
                    </h1>
                    <BadgeCheck
                      className="size-5 shrink-0 text-primary"
                      aria-label="Verified instructor"
                    />
                  </div>
                  <p className="text-sm font-semibold text-primary">
                    {instructor.role}
                  </p>
                </div>

                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  {instructor.bio}
                </p>

                {/* Metrics Strip */}
                <div className="grid max-w-md grid-cols-3 divide-x divide-border border border-border bg-white py-2.5 text-center">
                  <div className="px-2">
                    <p className="inline-flex items-center justify-center gap-1 text-sm font-extrabold text-foreground sm:text-base">
                      <Star className="size-3.5 fill-rating-star text-rating-star" />
                      {instructor.rating.toFixed(1)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      ({instructor.reviewsCountLabel})
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-sm font-extrabold text-foreground sm:text-base">
                      {instructor.studentsLabel.replace(" students", "")}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Students</p>
                  </div>
                  <div className="px-2">
                    <p className="text-sm font-extrabold text-foreground sm:text-base">
                      {instructor.coursesCount}
                    </p>
                    <p className="text-[11px] text-muted-foreground">Courses</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Follow + Instructor Details Card */}
            <div className="space-y-3 lg:col-span-4">
              <Button
                type="button"
                onClick={handleToggleFollow}
                variant={isFollowing ? "outline" : "default"}
                className="h-11 w-full rounded-none text-xs font-bold sm:h-10"
              >
                {isFollowing ? (
                  <>
                    <UserCheck className="size-4" />
                    <span>Following Instructor</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="size-4" />
                    <span>Follow Instructor</span>
                  </>
                )}
              </Button>

              <div className="border border-border bg-white p-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Instructor Details
                </h2>

                <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2.5">
                    <Mail className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{instructor.email}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MapPin className="size-3.5 shrink-0 text-primary" />
                    <span>{instructor.location}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Globe className="size-3.5 shrink-0 text-primary" />
                    <span className="truncate">{instructor.website}</span>
                  </li>
                </ul>

                <div className="mt-4 border-t border-border/70 pt-3">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Specializations
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {instructor.specializations.map((tag) => (
                      <span
                        key={tag}
                        className="border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Authored Courses + About/Stats */}
      <section className="py-8 sm:py-10">
        <div className="lms-container grid gap-8 lg:grid-cols-12">
          {/* Courses by Instructor (reusing CourseCard) */}
          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Courses by {instructor.name}
              </h2>
              <Link
                to="/courses"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
              >
                <span>View All Courses</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {instructor.courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>

          {/* Right About & Quick Stats */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="border border-border bg-card p-5">
              <h2 className="text-base font-extrabold text-foreground">
                About {instructor.name}
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {instructor.about}
              </p>
            </div>

            <div className="border border-border bg-surface-subtle p-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                Quick Stats
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="border border-border bg-white p-3">
                  <BookOpen className="mx-auto size-4 text-primary" />
                  <p className="mt-1.5 text-sm font-extrabold text-foreground">
                    {instructor.coursesCount}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Courses</p>
                </div>
                <div className="border border-border bg-white p-3">
                  <Users className="mx-auto size-4 text-primary" />
                  <p className="mt-1.5 text-sm font-extrabold text-foreground">
                    {instructor.studentsLabel.replace(" students", "")}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Students</p>
                </div>
                <div className="border border-border bg-white p-3">
                  <Star className="mx-auto size-4 fill-rating-star text-rating-star" />
                  <p className="mt-1.5 text-sm font-extrabold text-foreground">
                    {instructor.rating.toFixed(1)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Rating</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Reusing CourseReviews */}
      <div className="lms-container">
        <CourseReviews
          rating={instructor.rating}
          reviewCountLabel={instructor.reviewsCountLabel}
          ratingBreakdown={instructor.ratingBreakdown}
          reviews={instructor.reviews}
        />
      </div>

      <CTASection data={HOME_MOCK_DATA.ctaBanner} />
    </>
  );
}
