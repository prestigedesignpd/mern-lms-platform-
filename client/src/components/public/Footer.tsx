import { useState, type FormEvent } from "react";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import {
  FOOTER_QUICK_LINKS,
  FOOTER_SUPPORT_LINKS,
} from "@/assets/mocks/home.mock";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_CATEGORIES = [
  { label: "Programming", href: "/courses?category=programming" },
  { label: "UI/UX Design", href: "/courses?category=design" },
  { label: "Data Science", href: "/courses?category=data-science" },
  { label: "Cloud & DevOps", href: "/courses?category=cloud-devops" },
  { label: "AI & ML", href: "/courses?category=ai-ml" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const { t } = useTranslation();

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter your email address.");
      return;
    }
    toast.success("Subscribed to LMS updates!");
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden border-t border-slate-200 bg-slate-50 text-slate-900">
      {/* Top subtle accent line */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-indigo-500 via-primary to-sky-500"
      />

      <div className="lms-container relative py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Trust */}
          <div className="space-y-4 lg:col-span-4">
            <Logo variant="dark" />
            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              {t("footer.tagline")}
            </p>
            <div className="inline-flex items-center gap-2 border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
              <ShieldCheck className="size-4 text-emerald-600" />
              <span>{t("footer.trusted")}</span>
            </div>

            {/* Social Icons: no background, real brand colors */}
            <div className="flex items-center gap-4 pt-1">
              <a
                href="#youtube"
                aria-label="YouTube"
                className="inline-flex items-center justify-center text-[#FF0000] transition-transform hover:scale-110"
              >
                <svg
                  className="size-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                </svg>
              </a>
              <a
                href="#x"
                aria-label="X"
                className="inline-flex items-center justify-center text-base font-bold text-[#0F172A] transition-transform hover:scale-110"
              >
                𝕏
              </a>
              <a
                href="#linkedin"
                aria-label="LinkedIn"
                className="inline-flex items-center justify-center text-[#0A66C2] transition-transform hover:scale-110"
              >
                <svg
                  className="size-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
              </a>
              <a
                href="#facebook"
                aria-label="Facebook"
                className="inline-flex items-center justify-center text-[#1877F2] transition-transform hover:scale-110"
              >
                <svg
                  className="size-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t("footer.quickLinks")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_QUICK_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-slate-600 transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Tracks */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t("footer.topTracks")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_CATEGORIES.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-slate-600 transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t("footer.support")}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SUPPORT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-slate-600 transition-colors hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Card */}
          <div className="lg:col-span-3">
            <div className="border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-900">
                <Mail className="size-4 text-primary" />
                <span>{t("footer.weeklyDigest")}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {t("footer.digestDescription")}
              </p>
              <form onSubmit={handleSubscribe} className="mt-3.5 space-y-2">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("footer.emailPlaceholder")}
                  className="h-9 w-full border border-slate-300 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none"
                />
                <Button
                  type="submit"
                  className="h-9 w-full rounded-none bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
                >
                  <span>{t("footer.subscribe")}</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {CURRENT_YEAR} LMS. {t("footer.rights")}</p>
          <div className="flex flex-wrap items-center gap-5">
            <LanguageSwitcher placement="top" />
            <Link to="/terms" className="transition-colors hover:text-primary">
              {t("footer.terms")}
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-primary">
              {t("footer.privacy")}
            </Link>
            <Link to="/faq" className="transition-colors hover:text-primary">
              {t("footer.helpCenter")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
