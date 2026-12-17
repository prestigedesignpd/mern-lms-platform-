import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  Camera,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { Button } from "@/components/ui/button";
import {
  changePasswordSchema,
  profileInfoSchema,
  type ChangePasswordValues,
  type ProfileInfoValues,
} from "@/schemas/profile.schema";
import { getApiErrorMessage } from "@/services/api/axios";
import { courseService } from "@/services/course.service";
import { userService } from "@/services/user.service";
import { useAuthStore } from "@/store";

export function StudentSettingsPage() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const enrolledQuery = useQuery({
    queryKey: ["student-enrolled-courses"],
    queryFn: () => courseService.getEnrolledCourses(),
  });
  const certificatesQuery = useQuery({
    queryKey: ["student-certificates"],
    queryFn: () => courseService.getCertificates(),
  });

  const studentName = authUser?.name ?? "Learner";
  const studentEmail = authUser?.email ?? "";
  const studentAvatar =
    authUser?.avatarUrl ??
    `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}&background=6D28D9&color=fff`;

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [language, setLanguage] = useState<string>("en");
  const [timezone, setTimezone] = useState("UTC");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: isSavingProfile },
  } = useForm<ProfileInfoValues>({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: {
      fullName: studentName,
      email: studentEmail,
      phone: "",
      dateOfBirth: "",
      gender: "Prefer not to say",
      location: "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isUpdatingPassword },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSaveProfile = async (values: ProfileInfoValues) => {
    try {
      const updated = await userService.updateProfile({
        name: values.fullName,
        phone: values.phone,
        location: values.location,
      });
      setUser(updated);
      toast.success("Personal information updated.");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update profile."));
    }
  };

  const onChangePassword = async (values: ChangePasswordValues) => {
    try {
      await userService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password updated successfully.");
      resetPasswordForm();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update password."));
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Profile Settings
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Manage your profile information and account settings.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Profile settings illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Main Split: Left Profile Summary + Right Forms */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Profile Summary Card */}
        <aside className="lg:col-span-4">
          <div className="border border-border bg-white p-6 text-center">
            <div className="relative mx-auto size-24">
              <img
                src={studentAvatar}
                alt={studentName}
                className="size-24 rounded-full bg-secondary object-cover ring-4 ring-primary/10"
              />
              <button
                type="button"
                onClick={() =>
                  toast.info("Avatar upload will connect to ImageKit.")
                }
                aria-label="Edit profile picture"
                className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full bg-primary text-white shadow hover:bg-primary-hover"
              >
                <Camera className="size-4" />
              </button>
            </div>

            <h2 className="mt-4 text-lg font-semibold text-foreground">
              {studentName}
            </h2>
            <p className="text-xs font-semibold text-muted-foreground">
              Student
            </p>

            <ul className="mt-5 space-y-2 border-t border-border/70 pt-4 text-left text-xs text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Mail className="size-3.5 shrink-0 text-primary" />
                <span className="truncate">{studentEmail}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-3.5 shrink-0 text-primary" />
                <span>Not set</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-3.5 shrink-0 text-primary" />
                <span>Not set</span>
              </li>
            </ul>

            <div className="mt-4 inline-flex items-center gap-1.5 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
              <span className="size-2 rounded-full bg-emerald-500" />
              <span>Active Account</span>
            </div>

            <div className="mt-4 grid grid-cols-2 divide-x divide-border border border-border bg-surface-subtle/60 py-3">
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {enrolledQuery.data?.length ?? 0}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Courses Enrolled
                </p>
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {certificatesQuery.data?.length ?? 0}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Certificates Earned
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                toast.info("Avatar upload will connect to ImageKit.")
              }
              className="mt-4 h-10 w-full rounded-none text-xs font-semibold"
            >
              Edit Profile Picture
            </Button>
          </div>
        </aside>

        {/* Right Forms */}
        <div className="space-y-5 lg:col-span-8">
          {/* Personal Information Card */}
          <form
            onSubmit={handleProfileSubmit(onSaveProfile)}
            noValidate
            className="border border-border bg-white p-5 sm:p-6"
          >
            <div className="mb-5 flex flex-col justify-between gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <User className="size-4 text-primary" />
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Personal Information
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Update your personal details
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSavingProfile}
                className="h-9 rounded-none bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Save className="size-3.5" />
                <span>{isSavingProfile ? "Saving..." : "Save Changes"}</span>
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prof-name"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Full Name *
                </label>
                <input
                  id="prof-name"
                  type="text"
                  {...registerProfile("fullName")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
                {profileErrors.fullName && (
                  <p className="mt-1 text-xs text-destructive">
                    {profileErrors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prof-dob"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Date of Birth
                </label>
                <input
                  id="prof-dob"
                  type="date"
                  {...registerProfile("dateOfBirth")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-email"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Email Address *
                </label>
                <input
                  id="prof-email"
                  type="email"
                  {...registerProfile("email")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
                {profileErrors.email && (
                  <p className="mt-1 text-xs text-destructive">
                    {profileErrors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prof-gender"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Gender
                </label>
                <select
                  id="prof-gender"
                  {...registerProfile("gender")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="prof-phone"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Phone Number *
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  {...registerProfile("phone")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
                {profileErrors.phone && (
                  <p className="mt-1 text-xs text-destructive">
                    {profileErrors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="prof-location"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Location
                </label>
                <input
                  id="prof-location"
                  type="text"
                  {...registerProfile("location")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm text-foreground focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </form>

          {/* Bottom 2-Column Split: Change Password + Preferences */}
          <div className="grid gap-5 md:grid-cols-2">
            {/* Change Password */}
            <form
              onSubmit={handlePasswordSubmit(onChangePassword)}
              noValidate
              className="border border-border bg-white p-5"
            >
              <div className="mb-4 flex items-center gap-2">
                <Lock className="size-4 text-primary" />
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Change Password
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Keep your account secure
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="pwd-current"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      id="pwd-current"
                      type={showCurrent ? "text" : "password"}
                      placeholder="Enter current password"
                      {...registerPassword("currentPassword")}
                      className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((p) => !p)}
                      aria-label="Toggle current password"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showCurrent ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.currentPassword && (
                    <p className="mt-1 text-xs text-destructive">
                      {passwordErrors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pwd-new"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="pwd-new"
                      type={showNew ? "text" : "password"}
                      placeholder="Enter new password"
                      {...registerPassword("newPassword")}
                      className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((p) => !p)}
                      aria-label="Toggle new password"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showNew ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.newPassword && (
                    <p className="mt-1 text-xs text-destructive">
                      {passwordErrors.newPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="pwd-confirm"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <input
                      id="pwd-confirm"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Confirm new password"
                      {...registerPassword("confirmPassword")}
                      className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs text-foreground focus:border-primary focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((p) => !p)}
                      aria-label="Toggle confirm password"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showConfirm ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && (
                    <p className="mt-1 text-xs text-destructive">
                      {passwordErrors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Lock className="size-3.5" />
                  <span>
                    {isUpdatingPassword ? "Updating..." : "Update Password"}
                  </span>
                </Button>
              </div>
            </form>

            {/* Preferences + Notification Link */}
            <div className="space-y-4">
              <div className="border border-border bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Settings className="size-4 text-primary" />
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Preferences
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Customize your learning experience
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                      <Globe className="size-3.5 text-primary" />
                      <span>Language</span>
                    </span>
                    <select
                      aria-label="Language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="h-8 border border-border bg-surface-subtle px-2.5 text-xs font-medium"
                    >
                      <option value="English">English</option>
                      <option value="French">French</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-foreground">
                      Timezone
                    </span>
                    <select
                      aria-label="Timezone"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="h-8 max-w-[170px] border border-border bg-surface-subtle px-2 text-xs font-medium"
                    >
                      <option value="(GMT+1) West Africa Time">
                        (GMT+1) West Africa Time
                      </option>
                      <option value="(GMT+0) UTC">(GMT+0) UTC</option>
                    </select>
                  </div>

                  <label className="flex cursor-pointer items-center justify-between border-t border-border/70 pt-3">
                    <span className="font-semibold text-foreground">
                      Email Notifications
                    </span>
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      className="size-4 accent-primary"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between">
                    <span className="font-semibold text-foreground">
                      Marketing Emails
                    </span>
                    <input
                      type="checkbox"
                      checked={marketingEmails}
                      onChange={(e) => setMarketingEmails(e.target.checked)}
                      className="size-4 accent-primary"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border border-border bg-white p-4">
                <div className="flex items-center gap-2.5">
                  <Bell className="size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Notification Settings
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Choose what notifications you receive
                    </p>
                  </div>
                </div>
                <Link
                  to="/student/notifications"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
                >
                  <span>Manage</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
