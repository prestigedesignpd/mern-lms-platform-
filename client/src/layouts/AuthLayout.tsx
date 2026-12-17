import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Logo } from "@/components/common/Logo";

const CURRENT_YEAR = new Date().getFullYear();

interface AuthLayoutProps {
  illustrationSrc: string;
  illustrationAlt: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({
  illustrationSrc,
  illustrationAlt,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F5F6FF] text-foreground">
      {/* Subtle organic background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-indigo-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 size-96 rounded-full bg-indigo-100/60 blur-3xl"
      />

      {/* Top brand bar */}
      <header className="relative z-10 w-full py-3.5 sm:py-5">
        <div className="lms-container flex items-center justify-between">
          <Logo />
          <Link
            to="/courses"
            className="inline-flex min-h-9 items-center text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            Browse Courses
          </Link>
        </div>
      </header>

      {/* Main split container (mobile-first) */}
      <main className="relative z-10 flex flex-1 items-start py-3 sm:items-center sm:py-8 lg:py-10">
        <div className="lms-container">
          <div className="mx-auto grid max-w-5xl items-center gap-5 lg:grid-cols-12 lg:gap-12">
            {/* Compact illustration on mobile, full panel on desktop */}
            <div className="flex justify-center lg:col-span-6">
              <img
                src={illustrationSrc}
                alt={illustrationAlt}
                className="h-28 w-auto select-none object-contain sm:h-36 lg:h-auto lg:w-full lg:max-w-md"
              />
            </div>

            {/* Auth card */}
            <div className="mx-auto w-full max-w-md lg:col-span-6">
              <div className="border border-border/80 bg-white p-5 shadow-sm sm:p-8">
                <div className="mb-5 text-center sm:mb-6">
                  <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl lg:text-[1.65rem]">
                    {title}
                  </h1>
                  <p className="mt-1 text-xs text-muted-foreground sm:mt-1.5 sm:text-sm">
                    {subtitle}
                  </p>
                </div>

                {children}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom legal bar */}
      <footer className="relative z-10 py-5 text-xs text-muted-foreground">
        <div className="lms-container flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p>© {CURRENT_YEAR} LMS. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/terms" className="transition-colors hover:text-foreground">
              Terms
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-foreground">
              Privacy
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-foreground">
              Cookies
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
