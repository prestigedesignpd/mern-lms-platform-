import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Award,
  Download,
  Info,
  Printer,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { courseService } from "@/services/course.service";
import { useAuthStore } from "@/store";

export function CertificateDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const userName = useAuthStore((state) => state.user?.name);

  const certQuery = useQuery({
    queryKey: ["student-certificate", id],
    queryFn: () => courseService.getCertificateById(id ?? ""),
    enabled: Boolean(id),
  });

  if (certQuery.isLoading) {
    return <LoadingState message="Loading certificate..." />;
  }

  const certificate = certQuery.data;
  if (certQuery.isError || !certificate) {
    return (
      <ErrorState
        description="Certificate not found or unable to load."
        onRetry={() => certQuery.refetch()}
      />
    );
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Certificate verification link copied!");
    } catch {
      toast.info("Copy the URL from your browser address bar to share.");
    }
  };

  return (
    <div className="w-full space-y-5">
      <div>
        <Link
          to="/student/certificates"
          className="inline-flex items-center gap-1.5 border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Certificates</span>
        </Link>
      </div>

      {/* Header Banner */}
      <section className="border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-7">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Certificate of Completion
        </h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Your achievement is a testament to your hard work and dedication.
        </p>
      </section>

      {/* Main Split: Certificate Frame + Details/Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ornamental Certificate Preview */}
        <div className="lg:col-span-8">
          <div className="border-4 border-[#1E293B] bg-white p-2 shadow-sm sm:p-3">
            <div className="relative border-2 border-amber-500/70 bg-[#FDFCF8] px-5 py-8 text-center sm:px-10 sm:py-12">
              <div className="flex justify-center">
                <Logo />
              </div>

              <h2 className="mt-5 text-xl font-semibold tracking-[0.18em] text-[#0F172A] sm:text-3xl">
                CERTIFICATE
              </h2>
              <p className="mt-1 text-xs font-bold tracking-[0.22em] text-slate-600 sm:text-sm">
                OF COMPLETION
              </p>

              <p className="mt-6 text-xs text-muted-foreground sm:text-sm">
                This is to certify that
              </p>

              <p className="mt-2 font-serif text-3xl font-bold italic text-primary sm:text-4xl">
                {certificate.studentName || userName || "Student"}
              </p>

              <p className="mt-4 text-xs text-muted-foreground sm:text-sm">
                has successfully completed the course
              </p>

              <h3 className="mt-1.5 text-lg font-semibold text-foreground sm:text-xl">
                {certificate.courseTitle}
              </h3>

              <p className="mx-auto mt-3 max-w-md text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                Demonstrating dedication, practical mastery, and commitment to
                continuous learning and professional growth.
              </p>

              <div className="mt-8 grid items-end gap-6 border-t border-amber-500/30 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Completion Date
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-foreground">
                    {certificate.issuedDate}
                  </p>
                </div>

                <div className="flex justify-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-amber-400/20 text-amber-600 ring-2 ring-amber-500">
                    <Award className="size-7" />
                  </div>
                </div>

                <div>
                  <p className="font-serif text-sm italic text-foreground">
                    {certificate.instructorName}
                  </p>
                  <p className="mt-0.5 border-t border-border pt-1 text-[11px] text-muted-foreground">
                    Course Instructor
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Details & Actions */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-border bg-white p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Award className="size-4 text-primary" />
              <span>Certificate Details</span>
            </div>

            <dl className="divide-y divide-border/70 text-xs">
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-muted-foreground">Course</dt>
                <dd className="text-right font-bold text-foreground">
                  {certificate.courseTitle}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-muted-foreground">Instructor</dt>
                <dd className="font-semibold text-foreground">
                  {certificate.instructorName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-muted-foreground">Completion Date</dt>
                <dd className="font-semibold text-foreground">
                  {certificate.issuedDate}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-muted-foreground">Certificate ID</dt>
                <dd className="font-mono font-semibold text-foreground">
                  {certificate.credentialId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="inline-flex items-center gap-1 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <ShieldCheck className="size-3" />
                  <span>Verified</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-border bg-white p-5 space-y-2.5">
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-wider text-foreground">
              Actions
            </h2>

            <Button
              type="button"
              onClick={() =>
                toast.success(`Downloading ${certificate.credentialId}.pdf...`)
              }
              className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Download className="size-3.5" />
              <span>Download Certificate</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="h-10 w-full rounded-none text-xs font-semibold"
            >
              <Printer className="size-3.5" />
              <span>View Printable Version</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleShare}
              className="h-10 w-full rounded-none text-xs font-semibold"
            >
              <Share2 className="size-3.5" />
              <span>Share Certificate</span>
            </Button>
          </div>

          <div className="flex items-start gap-2.5 border border-primary/15 bg-primary-soft/60 p-4 text-xs text-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed text-muted-foreground">
              This certificate is verifiable and can be shared with employers
              and institutions.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
