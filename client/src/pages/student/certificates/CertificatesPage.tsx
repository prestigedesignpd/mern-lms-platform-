import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Star,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";

export function CertificatesPage() {
  const certificatesQuery = useQuery({
    queryKey: ["student-certificates"],
    queryFn: () => courseService.getCertificates(),
  });
  const certificates = certificatesQuery.data ?? [];

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              My Certificates
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Your earned certificates and achievements.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Certificates illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Total Certificates"
          value={String(certificates.length)}
          icon={Award}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-primary"
        />
        <StatsCard
          label="Completion Rate"
          value="100%"
          icon={Trophy}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
        />
        <StatsCard
          label="Total Learning Time"
          value="48h 30m"
          icon={Clock}
          iconBgClass="bg-sky-50"
          iconColorClass="text-sky-600"
        />
        <StatsCard
          label="Achievements"
          value="6"
          icon={Star}
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-600"
        />
      </div>

      {/* 2-Column Certificate Cards */}
      {certificatesQuery.isLoading ? (
        <LoadingState message="Loading your certificates..." />
      ) : certificatesQuery.isError ? (
        <ErrorState
          description="Unable to load your certificates."
          onRetry={() => certificatesQuery.refetch()}
        />
      ) : certificates.length === 0 ? (
        <EmptyState
          title="No certificates earned yet"
          description="Complete all lessons and quizzes in an enrolled course to automatically unlock your verified certificate."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certificates.map((cert) => (
          <article
            key={cert.id}
            className="flex flex-col gap-4 border border-border bg-white p-4 sm:flex-row sm:items-center"
          >
            {/* Mini Certificate Preview */}
            <Link
              to={`/student/certificates/${cert.id}`}
              className="flex aspect-[4/3] w-full shrink-0 flex-col items-center justify-center border-2 border-[#1E293B] bg-[#FDFCF8] p-3 text-center transition-opacity hover:opacity-90 sm:w-44"
            >
              <span className="text-[9px] font-semibold tracking-[0.18em] text-primary">
                LMS
              </span>
              <span className="mt-1 text-[10px] font-semibold tracking-wider text-slate-900">
                CERTIFICATE
              </span>
              <span className="text-[8px] tracking-widest text-slate-500">
                OF COMPLETION
              </span>
              <div className="mt-2 flex size-6 items-center justify-center rounded-full bg-amber-400/25 text-amber-600 ring-1 ring-amber-500">
                <Award className="size-3.5" />
              </div>
            </Link>

            <div className="min-w-0 flex-1 space-y-2">
              <span className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                <CheckCircle2 className="size-3" />
                Completed
              </span>

              <h2 className="truncate text-sm font-semibold text-foreground sm:text-base">
                <Link
                  to={`/student/certificates/${cert.id}`}
                  className="hover:text-primary"
                >
                  {cert.courseTitle}
                </Link>
              </h2>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <img
                  src={cert.instructorAvatarUrl}
                  alt={cert.instructorName}
                  className="size-5 rounded-full bg-secondary object-cover"
                />
                <span>{cert.instructorName}</span>
              </div>

              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <Calendar className="size-3 text-primary" />
                <span>Completed: {cert.issuedDate}</span>
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  type="button"
                  onClick={() =>
                    toast.success(`Downloading ${cert.credentialId}.pdf...`)
                  }
                  className="h-9 rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Download className="size-3.5" />
                  <span>Download</span>
                </Button>

                <Button
                  variant="outline"
                  render={<Link to={`/student/certificates/${cert.id}`} />}
                  className="h-9 rounded-none text-xs font-semibold"
                >
                  <Eye className="size-3.5" />
                  <span>View Certificate</span>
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
            <Award className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Keep Learning, Earn More Certificates!
            </h2>
            <p className="text-xs text-muted-foreground">
              Complete more courses and showcase your verified skills.
            </p>
          </div>
        </div>
        <Button
          render={<Link to="/courses" />}
          className="h-9 w-full shrink-0 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:w-auto"
        >
          <span>Browse More Courses</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </section>
    </div>
  );
}
