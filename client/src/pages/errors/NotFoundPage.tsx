import { BookOpen, HelpCircle, Home, LayoutGrid, Mail, Search } from "lucide-react";
import { Link } from "react-router-dom";

import notFoundIllustration from "@/assets/illustrations/not-found.svg";
import { Button } from "@/components/ui/button";

const INTEREST_LINKS = [
  {
    icon: BookOpen,
    title: "Our Courses",
    description: "Explore our courses",
    href: "/courses",
  },
  {
    icon: LayoutGrid,
    title: "Categories",
    description: "Browse by category",
    href: "/courses",
  },
  {
    icon: HelpCircle,
    title: "Help Center",
    description: "Get help and support",
    href: "/faq",
  },
  {
    icon: Mail,
    title: "Contact Us",
    description: "Reach out to us",
    href: "/contact",
  },
] as const;

export function NotFoundPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="lms-container max-w-4xl space-y-8 text-center">
        <div className="mx-auto max-w-md">
          <img
            src={notFoundIllustration}
            alt="404 page not found illustration"
            className="h-auto w-full select-none object-contain"
          />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            404 Not Found
          </h1>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
            The page you are looking for might have been removed, had its name
            changed, or is temporarily unavailable.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            render={<Link to="/" />}
            className="h-11 rounded-none bg-primary px-6 text-xs font-bold text-primary-foreground hover:bg-primary-hover sm:h-10"
          >
            <Home className="size-3.5" />
            <span>Go Back Home</span>
          </Button>

          <Button
            variant="outline"
            render={<Link to="/courses" />}
            className="h-11 rounded-none px-6 text-xs font-bold sm:h-10"
          >
            <Search className="size-3.5" />
            <span>Browse Courses</span>
          </Button>
        </div>

        <div className="border border-primary/15 bg-surface-lavender/60 p-5 text-left sm:p-6">
          <h2 className="mb-4 text-sm font-extrabold text-foreground">
            You might be interested in:
          </h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {INTEREST_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.href}
                  className="flex flex-col items-center border border-border bg-white p-4 text-center transition-colors hover:border-primary"
                >
                  <div className="mb-2 flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon className="size-4" />
                  </div>
                  <p className="text-xs font-extrabold text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
