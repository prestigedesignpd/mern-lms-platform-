import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { HOME_MOCK_DATA } from "@/assets/mocks/home.mock";
import {
  CONTACT_INFO_ITEMS,
  CONTACT_SUBJECTS,
  FAQ_ITEMS,
} from "@/assets/mocks/public-pages.mock";
import { CTASection } from "@/components/public/CTASection";
import { Button } from "@/components/ui/button";
import { contactSchema, type ContactFormValues } from "@/schemas/contact.schema";

const CONTACT_ICONS = {
  email: Mail,
  phone: Phone,
  location: MapPin,
  hours: Clock,
} as const;

export function ContactPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (_values: ContactFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    toast.success("Message sent! Our support team will get back to you shortly.");
    reset();
  };

  const previewFaqs = FAQ_ITEMS.slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="bg-surface-subtle/75 py-6 sm:py-8 lg:py-10">
        <div className="lms-container grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 border border-primary/15 bg-primary-soft/75 px-3 py-1 text-[11px] font-bold text-primary">
              <Send className="size-3" />
              <span>Get in Touch</span>
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
              Contact <span className="text-primary">Us</span>
            </h1>

            <p className="max-w-md text-sm text-muted-foreground sm:text-base">
              We&apos;d love to hear from you. Send us a message or reach out
              through any of our channels.
            </p>

            <div className="pt-1">
              <a
                href="#contact-form"
                className="inline-flex h-11 items-center gap-2 bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:h-10"
              >
                <span>Send a Message</span>
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Customer support illustration"
              className="h-36 w-auto select-none object-contain sm:h-44 lg:h-48"
            />
          </div>
        </div>
      </section>

      {/* Contact Info Strip */}
      <section className="border-y border-border bg-white">
        <div className="lms-container">
          <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
            {CONTACT_INFO_ITEMS.map((item) => {
              const Icon = CONTACT_ICONS[item.id];
              return (
                <div key={item.id} className="flex items-start gap-3 px-4 py-5">
                  <div className="flex size-9 shrink-0 items-center justify-center bg-primary-soft text-primary">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">
                      {item.label}
                    </p>
                    {"href" in item && item.href ? (
                      <a
                        href={item.href}
                        className="mt-0.5 block truncate text-xs text-muted-foreground hover:text-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Form + Map Split */}
      <section id="contact-form" className="scroll-mt-20 py-10 sm:py-12">
        <div className="lms-container grid gap-6 lg:grid-cols-12">
          {/* Form */}
          <div className="border border-border bg-card p-5 sm:p-7 lg:col-span-6">
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">
              Send Us a Message
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Fill out the form below and we&apos;ll get back to you shortly.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-5 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="Full Name *"
                    aria-invalid={Boolean(errors.fullName)}
                    {...register("fullName")}
                    className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="Email Address *"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email")}
                    className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10 sm:text-sm"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="sr-only">
                  Select Subject
                </label>
                <select
                  id="contact-subject"
                  aria-invalid={Boolean(errors.subject)}
                  {...register("subject")}
                  className="h-11 w-full border border-input bg-surface-subtle px-3.5 text-sm text-foreground focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:h-10"
                >
                  <option value="">Select Subject</option>
                  {CONTACT_SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
                {errors.subject && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.subject.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">
                  Your Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Your Message *"
                  aria-invalid={Boolean(errors.message)}
                  {...register("message")}
                  className="w-full border border-input bg-surface-subtle p-3.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none aria-invalid:border-destructive sm:text-sm"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full rounded-none bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:h-10 sm:w-auto"
              >
                <Send className="size-3.5" />
                <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
              </Button>
            </form>
          </div>

          {/* Office Map Card */}
          <div className="relative min-h-[280px] overflow-hidden border border-border bg-[#EEF2FF] lg:col-span-6">
            {/* Stylized geometric map pattern */}
            <svg
              aria-hidden="true"
              className="h-full w-full object-cover opacity-80"
              viewBox="0 0 600 420"
              fill="none"
            >
              <rect width="600" height="420" fill="#F1F5F9" />
              <path d="M0 90L600 180M120 0L240 420M420 0L340 420" stroke="#FDE68A" strokeWidth="10" />
              <path d="M0 240H600M0 330H600M280 0V420" stroke="#FFFFFF" strokeWidth="6" />
              <rect x="60" y="130" width="90" height="70" fill="#DCFCE7" />
              <rect x="400" y="210" width="120" height="80" fill="#DBEAFE" />
            </svg>

            <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary text-white shadow-lg ring-4 ring-primary/20">
                <MapPin className="size-5" />
              </div>
            </div>

            <div className="absolute bottom-4 left-4 right-4 border border-border bg-white p-4 shadow-md sm:right-auto sm:w-72">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-extrabold text-foreground">
                    Our Office
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    123 Learning Avenue, Abuja, Nigeria
                  </p>
                  <a
                    href="https://maps.google.com/?q=Abuja,Nigeria"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
                  >
                    <span>Get Directions</span>
                    <ArrowRight className="size-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="border-t border-border/70 bg-surface-subtle/60 py-10 sm:py-12">
        <div className="lms-container">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Find quick answers to common questions.
              </p>
            </div>
            <Link
              to="/faq"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
            >
              <span>View All FAQs</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {previewFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="border border-border bg-white">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold text-foreground hover:bg-muted/50 sm:text-sm"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="size-4 shrink-0 text-primary" />
                    ) : (
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="border-t border-border/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection data={HOME_MOCK_DATA.ctaBanner} />
    </>
  );
}
