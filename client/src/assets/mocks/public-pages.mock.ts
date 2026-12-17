export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface PricingPlanItem {
  id: "free" | "pro" | "business";
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  popular?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
}

export interface PlanComparisonRow {
  feature: string;
  free: boolean;
  pro: boolean;
  business: boolean;
}

export interface TermsSectionItem {
  number: number;
  title: string;
  body: string;
  bullets?: string[];
}

export const CONTACT_INFO_ITEMS = [
  {
    id: "email",
    label: "Email Us",
    value: "hello@lms.com",
    href: "mailto:hello@lms.com",
  },
  {
    id: "phone",
    label: "Call Us",
    value: "+234 801 234 5678",
    href: "tel:+2348012345678",
  },
  {
    id: "location",
    label: "Our Location",
    value: "123 Learning Avenue, Abuja, Nigeria",
  },
  {
    id: "hours",
    label: "Working Hours",
    value: "Mon – Fri: 8AM – 6PM · Sat: 9AM – 3PM",
  },
] as const;

export const CONTACT_SUBJECTS = [
  "Course Enrollment & Access",
  "Billing & Refunds",
  "Becoming an Instructor",
  "Business & Team Plans",
  "Technical Support",
] as const;

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: "faq-1",
    question: "What is LMS?",
    answer:
      "LMS (Learning Management System) is an online platform that helps you learn new skills, take structured courses, and earn verified certificates from anywhere in the world.",
  },
  {
    id: "faq-2",
    question: "How do I enroll in a course?",
    answer:
      "Browse our catalog on the Courses page, open any course you like, and click Enroll Now. Free courses unlock immediately, and paid courses unlock right after verified Paystack checkout.",
  },
  {
    id: "faq-3",
    question: "Can I get a refund?",
    answer:
      "Yes. Eligible paid course purchases are covered by our 30-day money-back guarantee if you are not satisfied with the learning experience.",
  },
  {
    id: "faq-4",
    question: "Do you offer certificates?",
    answer:
      "Yes. Every qualifying course and Pro/Business track issues a verifiable Certificate of Completion once you finish all required lessons.",
  },
  {
    id: "faq-5",
    question: "Is there a free trial?",
    answer:
      "You can start immediately with our Free Plan to explore free courses, or preview sample lessons on any paid program before enrolling.",
  },
  {
    id: "faq-6",
    question: "How do I become an instructor?",
    answer:
      "Head to the Sign Up page, switch to the Instructor tab, and create your educator account to start building courses and uploading lessons.",
  },
  {
    id: "faq-7",
    question: "What payment methods do you accept?",
    answer:
      "We process payments securely through Paystack, supporting major debit/credit cards, bank transfers, and local payment channels.",
  },
  {
    id: "faq-8",
    question: "How can I contact support?",
    answer:
      "You can reach our team anytime via the Contact Us form or by emailing hello@lms.com.",
  },
];

export const PRICING_PLANS: PricingPlanItem[] = [
  {
    id: "free",
    name: "Free Plan",
    tagline: "Perfect for getting started",
    monthlyPrice: 0,
    yearlyPrice: 0,
    ctaLabel: "Get Started",
    ctaHref: "/register",
    features: [
      "Access to free courses",
      "Basic completion badges",
      "Community support",
      "Standard video playback",
    ],
  },
  {
    id: "pro",
    name: "Pro Plan",
    tagline: "For dedicated learners",
    monthlyPrice: 19,
    yearlyPrice: 15,
    popular: true,
    ctaLabel: "Choose Pro Plan",
    ctaHref: "/register",
    features: [
      "Unlimited course access",
      "Verified certificates of completion",
      "Priority support",
      "Downloadable resources & starter files",
      "Full learning progress tracking",
    ],
  },
  {
    id: "business",
    name: "Business Plan",
    tagline: "For teams and organizations",
    monthlyPrice: 49,
    yearlyPrice: 39,
    ctaLabel: "Contact Sales",
    ctaHref: "/contact",
    features: [
      "Everything in Pro Plan",
      "Team & group management",
      "Advanced learning analytics",
      "Dedicated account manager",
      "Custom integrations",
    ],
  },
];

export const PLAN_COMPARISON_ROWS: PlanComparisonRow[] = [
  { feature: "Access to all courses", free: true, pro: true, business: true },
  { feature: "Verified Certificates", free: false, pro: true, business: true },
  { feature: "Priority Support", free: false, pro: true, business: true },
  { feature: "Advanced Analytics", free: false, pro: false, business: true },
  { feature: "Team Management", free: false, pro: false, business: true },
];

export const TERMS_SECTIONS: TermsSectionItem[] = [
  {
    number: 1,
    title: "Acceptance of Terms",
    body: "By accessing and using the LMS platform, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our services.",
  },
  {
    number: 2,
    title: "Use of Our Platform",
    body: "You agree to use our platform only for lawful purposes and in accordance with these Terms. You must not:",
    bullets: [
      "Share your account credentials with others.",
      "Engage in any activity that may harm the platform or other users.",
      "Upload or share inappropriate, harmful, or illegal content.",
    ],
  },
  {
    number: 3,
    title: "Accounts",
    body: "Students and educators must create accurate and complete accounts. You are responsible for maintaining the confidentiality of your login credentials and all activities under your account.",
  },
  {
    number: 4,
    title: "Payments and Refunds",
    body: "Payments for courses or premium features are processed securely through our payment partners. Refunds are subject to our 30-day refund policy and verified server-side.",
  },
  {
    number: 5,
    title: "Intellectual Property",
    body: "All content on the LMS platform, including courses, videos, text, and graphics, is the property of LMS or its licensors and is protected by copyright and other intellectual property laws.",
  },
  {
    number: 6,
    title: "Limitation of Liability",
    body: "LMS shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of our platform.",
  },
  {
    number: 7,
    title: "Changes to These Terms",
    body: "We may update these Terms at any time. Continued use of the platform after changes means you accept the updated terms.",
  },
];
