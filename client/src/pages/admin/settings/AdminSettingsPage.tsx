import { useState } from "react";
import {
  CreditCard,
  Globe,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";

import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { Button } from "@/components/ui/button";
import {
  useAdminSettings,
  useUpdateAdminSettings,
} from "@/features/admin/useAdminQueries";
import type { AdminPlatformSettings } from "@/types/admin.types";

type SettingsTab = "general" | "payments" | "policies" | "security";

const TABS: {
  id: SettingsTab;
  label: string;
  description: string;
  icon: typeof Globe;
}[] = [
  {
    id: "general",
    label: "General",
    description: "Branding, contact, and localization",
    icon: Globe,
  },
  {
    id: "payments",
    label: "Payments & Fees",
    description: "Commissions, payouts, and gateway mode",
    icon: CreditCard,
  },
  {
    id: "policies",
    label: "Course & Users",
    description: "Registration, reviews, and upload limits",
    icon: SlidersHorizontal,
  },
  {
    id: "security",
    label: "Security & Alerts",
    description: "2FA, session limits, and admin emails",
    icon: ShieldCheck,
  },
];

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ title, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 border border-border bg-slate-50/50 p-4">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-900">{title}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          checked ? "bg-primary" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block size-3.5 bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function AdminSettingsPage() {
  const { data, isLoading, isError, refetch } = useAdminSettings();
  const updateMutation = useUpdateAdminSettings();

  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [editedDraft, setEditedDraft] = useState<Omit<
    AdminPlatformSettings,
    "updatedAt"
  > | null>(null);

  const draft: Omit<AdminPlatformSettings, "updatedAt"> | null =
    editedDraft ??
    (data
      ? {
          general: data.general,
          payments: data.payments,
          policies: data.policies,
          security: data.security,
        }
      : null);

  const setDraft = (next: Omit<AdminPlatformSettings, "updatedAt">) => {
    setEditedDraft(next);
  };

  const handleReset = () => {
    setEditedDraft(null);
    toast.info("Changes reverted to last saved settings.");
  };

  const handleSave = () => {
    if (!draft) return;
    if (!draft.general.platformName.trim()) {
      toast.error("Platform name is required.");
      setActiveTab("general");
      return;
    }
    if (!draft.general.supportEmail.includes("@")) {
      toast.error("Enter a valid support email address.");
      setActiveTab("general");
      return;
    }
    if (
      draft.payments.commissionRatePercent < 0 ||
      draft.payments.commissionRatePercent > 80
    ) {
      toast.error("Commission rate must be between 0% and 80%.");
      setActiveTab("payments");
      return;
    }

    updateMutation.mutate(draft, {
      onSuccess: (saved) => {
        const { updatedAt: _updatedAt, ...rest } = saved;
        void _updatedAt;
        setDraft(rest);
        toast.success("Platform settings saved.");
      },
      onError: () => {
        toast.error("Could not save settings. Please try again.");
      },
    });
  };

  if (isLoading || (!draft && !isError)) {
    return <LoadingState message="Loading platform settings..." />;
  }

  if (isError || !draft) {
    return (
      <ErrorState
        title="Unable to load platform settings"
        description="Check your connection or backend /api/v1/admin/settings endpoint."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-4 border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F6F7FF] to-[#E8EEFF] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            Platform Settings
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Configure platform identity, payment commissions, policies, and
            security controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-500">
            Last saved: {data?.updatedAt ?? "—"}
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            disabled={updateMutation.isPending}
            className="h-9 rounded-none border-border bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="h-9 rounded-none bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary-hover"
          >
            <Save className="size-3.5" />
            <span>{updateMutation.isPending ? "Saving..." : "Save Changes"}</span>
          </Button>
        </div>
      </section>

      {/* Main Split: Tabs Navigation + Form Panel */}
      <section className="grid gap-5 lg:grid-cols-12">
        <nav
          aria-label="Settings sections"
          className="space-y-1 border border-border bg-white p-3 lg:col-span-3 lg:self-start"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="mt-0.5 size-4 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold">{tab.label}</p>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      active ? "text-primary/80" : "text-slate-500"
                    }`}
                  >
                    {tab.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border border-border bg-white p-5 sm:p-6 lg:col-span-9">
          {activeTab === "general" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  General Information
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Update public branding details and platform defaults.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="platform-name"
                    className="text-xs font-medium text-slate-700"
                  >
                    Platform Name
                  </label>
                  <input
                    id="platform-name"
                    type="text"
                    value={draft.general.platformName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          platformName: e.target.value,
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="support-email"
                    className="text-xs font-medium text-slate-700"
                  >
                    Support Email
                  </label>
                  <input
                    id="support-email"
                    type="email"
                    value={draft.general.supportEmail}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          supportEmail: e.target.value,
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="platform-tagline"
                    className="text-xs font-medium text-slate-700"
                  >
                    Platform Tagline
                  </label>
                  <input
                    id="platform-tagline"
                    type="text"
                    value={draft.general.tagline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: { ...draft.general, tagline: e.target.value },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="default-currency"
                    className="text-xs font-medium text-slate-700"
                  >
                    Default Currency
                  </label>
                  <select
                    id="default-currency"
                    value={draft.general.defaultCurrency}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          defaultCurrency: e.target
                            .value as AdminPlatformSettings["general"]["defaultCurrency"],
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="NGN">NGN (₦)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="default-language"
                    className="text-xs font-medium text-slate-700"
                  >
                    Default Language
                  </label>
                  <select
                    id="default-language"
                    value={draft.general.defaultLanguage}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        general: {
                          ...draft.general,
                          defaultLanguage: e.target.value,
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="French">French</option>
                    <option value="Spanish">Spanish</option>
                  </select>
                </div>
              </div>

              <ToggleRow
                title="Maintenance Mode"
                description="Temporarily disable public browsing and enrollments while keeping admin access active."
                checked={draft.general.maintenanceMode}
                onChange={(next) =>
                  setDraft({
                    ...draft,
                    general: { ...draft.general, maintenanceMode: next },
                  })
                }
              />
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Payments & Educator Fees
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Control platform commission, withdrawal thresholds, and
                  Paystack environment mode.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="commission-rate"
                    className="text-xs font-medium text-slate-700"
                  >
                    Platform Commission (%)
                  </label>
                  <input
                    id="commission-rate"
                    type="number"
                    min={0}
                    max={80}
                    value={draft.payments.commissionRatePercent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        payments: {
                          ...draft.payments,
                          commissionRatePercent: Number(e.target.value),
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="min-withdrawal"
                    className="text-xs font-medium text-slate-700"
                  >
                    Minimum Withdrawal Amount
                  </label>
                  <input
                    id="min-withdrawal"
                    type="number"
                    min={1}
                    value={draft.payments.minimumWithdrawalAmount}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        payments: {
                          ...draft.payments,
                          minimumWithdrawalAmount: Number(e.target.value),
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="payout-schedule"
                    className="text-xs font-medium text-slate-700"
                  >
                    Payout Schedule
                  </label>
                  <select
                    id="payout-schedule"
                    value={draft.payments.payoutSchedule}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        payments: {
                          ...draft.payments,
                          payoutSchedule: e.target
                            .value as AdminPlatformSettings["payments"]["payoutSchedule"],
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  >
                    <option value="instant">Instant (manual review)</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="paystack-mode"
                    className="text-xs font-medium text-slate-700"
                  >
                    Paystack Environment
                  </label>
                  <select
                    id="paystack-mode"
                    value={draft.payments.paystackMode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        payments: {
                          ...draft.payments,
                          paystackMode: e.target
                            .value as AdminPlatformSettings["payments"]["paystackMode"],
                        },
                      })
                    }
                    className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                  >
                    <option value="test">Test Mode</option>
                    <option value="live">Live Mode</option>
                  </select>
                </div>
              </div>

              <ToggleRow
                title="Auto-Approve Verified Educator Payouts"
                description="Automatically mark payout requests from verified educators as processing without manual review."
                checked={draft.payments.autoApproveVerifiedPayouts}
                onChange={(next) =>
                  setDraft({
                    ...draft,
                    payments: {
                      ...draft.payments,
                      autoApproveVerifiedPayouts: next,
                    },
                  })
                }
              />
            </div>
          )}

          {activeTab === "policies" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Course & User Policies
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Manage onboarding permissions, publication moderation, and
                  media upload limits.
                </p>
              </div>

              <div className="space-y-3">
                <ToggleRow
                  title="Allow Student Registration"
                  description="Permit new learners to create accounts directly from the signup page."
                  checked={draft.policies.allowStudentRegistration}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        allowStudentRegistration: next,
                      },
                    })
                  }
                />
                <ToggleRow
                  title="Auto-Approve Educators"
                  description="Grant educator publishing access immediately without manual admin review."
                  checked={draft.policies.autoApproveEducators}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        autoApproveEducators: next,
                      },
                    })
                  }
                />
                <ToggleRow
                  title="Require Course Review Before Publishing"
                  description="Route newly submitted courses through the Course Approvals queue before going live."
                  checked={draft.policies.requireCourseReview}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        requireCourseReview: next,
                      },
                    })
                  }
                />
                <ToggleRow
                  title="Allow Free Course Enrollment"
                  description="Enable students to enroll directly in courses priced at $0 without checkout."
                  checked={draft.policies.allowFreeEnrollment}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        allowFreeEnrollment: next,
                      },
                    })
                  }
                />
              </div>

              <div className="max-w-xs space-y-1.5">
                <label
                  htmlFor="max-upload-size"
                  className="text-xs font-medium text-slate-700"
                >
                  Max Video Upload Size (MB)
                </label>
                <input
                  id="max-upload-size"
                  type="number"
                  min={50}
                  max={5000}
                  value={draft.policies.maxUploadSizeMb}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      policies: {
                        ...draft.policies,
                        maxUploadSizeMb: Number(e.target.value),
                      },
                    })
                  }
                  className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Security & Admin Alerts
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Protect administrator accounts and choose which operational
                  events trigger email alerts.
                </p>
              </div>

              <div className="space-y-3">
                <ToggleRow
                  title="Enforce 2FA for Admin Accounts"
                  description="Require two-factor authentication for every administrator login."
                  checked={draft.security.enforceAdmin2FA}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      security: { ...draft.security, enforceAdmin2FA: next },
                    })
                  }
                />
                <ToggleRow
                  title="Alert on New Withdrawal Request"
                  description="Send an email when an educator submits a payout request."
                  checked={draft.security.alertOnNewWithdrawal}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      security: {
                        ...draft.security,
                        alertOnNewWithdrawal: next,
                      },
                    })
                  }
                />
                <ToggleRow
                  title="Alert on Course Submission"
                  description="Notify admins when a new course enters the approval queue."
                  checked={draft.security.alertOnCourseSubmission}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      security: {
                        ...draft.security,
                        alertOnCourseSubmission: next,
                      },
                    })
                  }
                />
                <ToggleRow
                  title="Send Daily Digest Summary"
                  description="Receive a daily email summary of signups, revenue, and pending tasks."
                  checked={draft.security.sendDailyDigest}
                  onChange={(next) =>
                    setDraft({
                      ...draft,
                      security: { ...draft.security, sendDailyDigest: next },
                    })
                  }
                />
              </div>

              <div className="max-w-xs space-y-1.5">
                <label
                  htmlFor="session-timeout"
                  className="text-xs font-medium text-slate-700"
                >
                  Admin Session Timeout (minutes)
                </label>
                <input
                  id="session-timeout"
                  type="number"
                  min={15}
                  max={480}
                  value={draft.security.sessionTimeoutMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      security: {
                        ...draft.security,
                        sessionTimeoutMinutes: Number(e.target.value),
                      },
                    })
                  }
                  className="h-9 w-full border border-input bg-white px-3 text-xs text-slate-900 focus:border-primary focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
