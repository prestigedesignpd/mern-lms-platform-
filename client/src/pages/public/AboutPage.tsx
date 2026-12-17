import {
  ArrowRight,
  Award,
  BookOpen,
  Globe,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

const VALUES = [
  {
    icon: BookOpen,
    title: "Practical Curriculum",
    description:
      "Every course is structured around hands-on projects and real-world workflows instead of passive theory.",
  },
  {
    icon: Users,
    title: "Expert Instructors",
    description:
      "Learn directly from engineers, designers, marketers, and analysts actively working in their fields.",
  },
  {
    icon: Award,
    title: "Verified Completion",
    description:
      "Earn shareable completion certificates as you finish structured learning tracks and assessments.",
  },
  {
    icon: ShieldCheck,
    title: "Accessible & Secure",
    description:
      "Learn on your schedule across mobile and desktop with protected video lessons and transparent pricing.",
  },
];

const HIGHLIGHTS = [
  { value: "50K+", label: "Active Learners" },
  { value: "34+", label: "Career Programs" },
  { value: "120+", label: "Industry Mentors" },
  { value: "94%", label: "Completion Satisfaction" },
];

export function AboutPage() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-[#EEF2FF] via-[#F6F7FF] to-white py-14 sm:py-20">
        <div className="lms-container mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 border border-primary/20 bg-white px-3 py-1 text-[11px] font-medium text-primary">
            <Globe className="size-3.5" />
            Our Mission
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Making practical, career-ready education accessible to everyone
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            We connect ambitious learners with vetted educators across software
            engineering, design, data science, business, and digital marketing.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              render={<Link to="/courses" />}
              className="h-10 rounded-none bg-primary px-5 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
            >
              <span>Explore Courses</span>
              <ArrowRight className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              render={<Link to="/instructors" />}
              className="h-10 rounded-none border-border bg-white px-5 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              Meet Our Instructors
            </Button>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="border-b border-border bg-white py-10">
        <div className="lms-container grid grid-cols-2 gap-6 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="bg-slate-50/70 py-14 sm:py-16">
        <div className="lms-container">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              How We Build Better Learning
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Focused on clarity, real skill growth, and measurable outcomes.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border border-border bg-white p-5 transition-colors hover:border-slate-300"
                >
                  <div className="mb-3 flex size-10 items-center justify-center bg-indigo-50 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-white py-12 sm:py-14">
        <div className="lms-container flex flex-col items-start justify-between gap-4 border border-primary/15 bg-indigo-50/60 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Ready to start learning or teaching?
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Join thousands of students building skills or share your expertise
              as an educator.
            </p>
          </div>
          <Button
            render={<Link to="/register" />}
            className="h-10 shrink-0 rounded-none bg-primary px-5 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <span>Get Started</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </section>
    </div>
  );
}
