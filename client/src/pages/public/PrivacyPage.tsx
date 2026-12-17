import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const PRIVACY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you create an account, enroll in a course, or contact support, we collect the information you provide such as your name, email address, role (student or educator), course progress, and payment reference metadata.",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use your information to deliver courses and certificates, verify payments, prevent fraud, maintain platform security, send essential account notifications, and improve our curriculum experience.",
  },
  {
    title: "3. Payments & Media Security",
    body: "Payments are processed through our trusted payment partner (Paystack). We never store raw card details on our servers. Private course videos and assets are protected with server-authorized delivery.",
  },
  {
    title: "4. Your Privacy Controls",
    body: "You can update your profile information, notification preferences, or request account deletion at any time through your Settings page or by contacting our support team.",
  },
];

export function PrivacyPage() {
  return (
    <div className="w-full bg-slate-50/70 py-12 sm:py-16">
      <div className="lms-container mx-auto max-w-3xl">
        <div className="border border-border bg-white p-6 sm:p-8">
          <div className="mb-6 border-b border-border pb-5">
            <span className="inline-flex items-center gap-1.5 bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-primary">
              <ShieldCheck className="size-3.5" />
              Legal
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Privacy Policy
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Last updated: December 2026
            </p>
          </div>

          <div className="space-y-6">
            {PRIVACY_SECTIONS.map((section) => (
              <section key={section.title}>
                <h2 className="text-sm font-semibold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-8 border-t border-border pt-5 text-xs text-slate-500">
            Have questions about this policy?{" "}
            <Link
              to="/contact"
              className="font-medium text-primary hover:underline"
            >
              Contact our support team
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
