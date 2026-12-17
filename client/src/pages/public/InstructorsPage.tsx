import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, ArrowRight, Search, SearchX, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { InstructorCard } from "@/components/public/InstructorCard";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/Pagination";
import { courseService } from "@/services/course.service";

type ExperienceFilter = "all" | "5plus" | "8plus";

const INSTRUCTORS_PER_PAGE = 8;

const INSTRUCTOR_SPECIALIZATIONS = [
  "Programming",
  "Design",
  "Business",
  "Marketing",
  "Data Science",
  "Cloud & DevOps",
  "AI & ML",
];

export function InstructorsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [specialization, setSpecialization] = useState<string>("all");
  const [experience, setExperience] = useState<ExperienceFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const instructorsQuery = useQuery({
    queryKey: ["public-instructors"],
    queryFn: () => courseService.getInstructors(),
  });

  const allInstructors = useMemo(
    () => instructorsQuery.data ?? [],
    [instructorsQuery.data]
  );

  const filteredInstructors = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();

    return allInstructors.filter((inst) => {
      if (
        specialization !== "all" &&
        inst.specializationGroup !== specialization
      ) {
        return false;
      }
      if (experience === "5plus" && (inst.experienceYears ?? 0) < 5) {
        return false;
      }
      if (experience === "8plus" && (inst.experienceYears ?? 0) < 8) {
        return false;
      }
      if (query) {
        const matchesName = inst.name.toLowerCase().includes(query);
        const matchesRole = inst.role.toLowerCase().includes(query);
        const matchesSpecialty = inst.specialty.toLowerCase().includes(query);
        if (!matchesName && !matchesRole && !matchesSpecialty) {
          return false;
        }
      }
      return true;
    });
  }, [allInstructors, appliedSearch, specialization, experience]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredInstructors.length / INSTRUCTORS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedInstructors = useMemo(() => {
    const start = (safePage - 1) * INSTRUCTORS_PER_PAGE;
    return filteredInstructors.slice(start, start + INSTRUCTORS_PER_PAGE);
  }, [filteredInstructors, safePage]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearch(searchInput);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setSpecialization("all");
    setExperience("all");
    setCurrentPage(1);
  };

  return (
    <>
      {/* Hero Banner */}
      <section className="bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="inline-flex items-center gap-2 border border-primary/15 bg-primary-soft/75 px-3 py-1 text-[11px] font-bold text-primary">
              <Award className="size-3.5" />
              <span>Our Expert Instructors</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              All <span className="text-primary">Instructors</span>
            </h1>

            <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
              Learn from industry experts and experienced professionals.
            </p>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Instructor presenting to students"
              className="h-36 w-auto select-none object-contain sm:h-44 lg:h-48"
            />
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="py-6 sm:py-8">
        <div className="lms-container">
          <form
            onSubmit={handleSearchSubmit}
            className="mb-6 grid gap-2.5 border border-border bg-card p-3 sm:grid-cols-2 lg:grid-cols-12"
          >
            <div className="relative lg:col-span-5">
              <label htmlFor="instructors-search" className="sr-only">
                Search instructors
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="instructors-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search instructors..."
                className="h-11 w-full border border-input bg-surface-subtle pl-9.5 pr-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none sm:h-10 sm:text-sm"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="instructors-specialization" className="sr-only">
                Specialization
              </label>
              <select
                id="instructors-specialization"
                value={specialization}
                onChange={(e) => {
                  setSpecialization(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-11 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:bg-background focus:outline-none sm:h-10"
              >
                <option value="all">All Specializations</option>
                {INSTRUCTOR_SPECIALIZATIONS.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="instructors-experience" className="sr-only">
                Experience
              </label>
              <select
                id="instructors-experience"
                value={experience}
                onChange={(e) => {
                  setExperience(e.target.value as ExperienceFilter);
                  setCurrentPage(1);
                }}
                className="h-11 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold text-foreground focus:border-primary focus:bg-background focus:outline-none sm:h-10"
              >
                <option value="all">All Experience</option>
                <option value="5plus">5+ Years</option>
                <option value="8plus">8+ Years</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <Button
                type="submit"
                className="h-11 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Instructors Grid reusing HomePage's InstructorCard */}
          {instructorsQuery.isLoading ? (
            <LoadingState message="Loading live instructors..." />
          ) : instructorsQuery.isError ? (
            <ErrorState
              description="Unable to load instructors from the server."
              onRetry={() => instructorsQuery.refetch()}
            />
          ) : paginatedInstructors.length === 0 ? (
            <div className="flex flex-col items-center justify-center border border-border bg-card px-6 py-14 text-center">
              <div className="mb-3 flex size-12 items-center justify-center bg-primary-soft text-primary">
                <SearchX className="size-6" />
              </div>
              <h2 className="text-base font-bold text-foreground">
                No instructors found
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Try clearing your filters or searching with a different keyword.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="mt-4 h-9 rounded-none text-xs font-semibold"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {paginatedInstructors.map((instructor) => (
                <InstructorCard key={instructor.id} instructor={instructor} />
              ))}
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </section>

      {/* Become an Instructor CTA */}
      <section className="py-8 sm:py-10">
        <div className="lms-container">
          <div className="lms-cta-gradient flex flex-col items-start justify-between gap-5 px-6 py-7 text-white sm:flex-row sm:items-center sm:px-10">
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center bg-white/15 text-amber-300">
                <Trophy className="size-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">
                  Become an Instructor
                </h2>
                <p className="mt-0.5 text-xs text-indigo-100 sm:text-sm">
                  Share your knowledge and inspire learners worldwide.
                </p>
              </div>
            </div>

            <Button
              render={<Link to="/register" />}
              className="h-11 w-full shrink-0 rounded-none bg-white px-6 text-xs font-bold text-primary hover:bg-indigo-50 sm:h-10 sm:w-auto"
            >
              <span>Apply Now</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
