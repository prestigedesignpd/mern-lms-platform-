import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  Bell,
  Camera,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroInstructorsIllustration from "@/assets/illustrations/hero-instructors.svg";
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

const NOTIFICATION_PREFS = [
  "Course enrollments",
  "Student messages",
  "Course reviews",
  "Payment updates",
  "Platform announcements",
] as const;

export function EducatorSettingsPage() {
  const authUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const analyticsQuery = useQuery({
    queryKey: ["educator-analytics"],
    queryFn: () => courseService.getEducatorAnalytics(),
  });
  const educatorName = authUser?.name ?? "Educator";
  const educatorEmail = authUser?.email ?? "";
  const educatorAvatar =
    authUser?.avatarUrl ??
    `https://ui-avatars.com/api/?name=${encodeURIComponent(educatorName)}&background=6D28D9&color=fff`;

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [checkedNotifs, setCheckedNotifs] = useState<string[]>([
    ...NOTIFICATION_PREFS,
  ]);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors, isSubmitting: isSavingProfile },
  } = useForm<ProfileInfoValues>({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: {
      fullName: educatorName,
      email: educatorEmail,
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

  const toggleNotifPref = (item: string) => {
    setCheckedNotifs((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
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
              Manage your profile information, preferences, and security
              settings.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroInstructorsIllustration}
              alt="Educator profile settings"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Top 3-Column Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Profile Overview */}
        <div className="border border-border bg-white p-5 text-center lg:col-span-4">
          <div className="mb-3 flex items-center gap-2 text-left text-sm font-semibold text-foreground">
            <User className="size-4 text-primary" />
            <span>Profile Overview</span>
          </div>

          <div className="relative mx-auto mt-2 size-24">
            <img
              src={educatorAvatar}
              alt={educatorName}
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

          <div className="mt-3 flex items-center justify-center gap-1.5">
            <h2 className="text-lg font-semibold text-foreground">
              {educatorName}
            </h2>
            <BadgeCheck className="size-4 text-primary" />
          </div>
          <p className="text-xs font-semibold text-muted-foreground">
            Instructor
          </p>

          <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-4 text-left text-xs text-muted-foreground">
            <li className="flex items-center gap-2">
              <Mail className="size-3.5 text-primary" />
              <span className="truncate">{educatorEmail}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-3.5 text-primary" />
              <span>Not set</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-3.5 text-primary" />
              <span>Not set</span>
            </li>
          </ul>

          <div className="mt-4 grid grid-cols-3 divide-x divide-border border border-border bg-surface-subtle/60 py-2.5">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {analyticsQuery.data?.stats.totalCourses ?? 0}
              </p>
              <p className="text-[10px] text-muted-foreground">Courses</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {analyticsQuery.data?.stats.totalStudents ?? 0}
              </p>
              <p className="text-[10px] text-muted-foreground">Students</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {analyticsQuery.data?.stats.averageRating ?? 0}
              </p>
              <p className="text-[10px] text-muted-foreground">Rating</p>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <form
          onSubmit={handleProfileSubmit(async (values) => {
            try {
              const updated = await userService.updateProfile({
                name: values.fullName,
                phone: values.phone,
                location: values.location,
              });
              setUser(updated);
              toast.success("Personal information updated.");
            } catch (error) {
              toast.error(
                getApiErrorMessage(error, "Could not update profile.")
              );
            }
          })}
          noValidate
          className="border border-border bg-white p-5 lg:col-span-4"
        >
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <User className="size-4 text-primary" />
            <span>Personal Information</span>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="ed-name"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Full Name *
              </label>
              <input
                id="ed-name"
                type="text"
                {...registerProfile("fullName")}
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm focus:border-primary focus:bg-white focus:outline-none"
              />
              {profileErrors.fullName && (
                <p className="mt-1 text-xs text-destructive">
                  {profileErrors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ed-email"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Email Address *
              </label>
              <input
                id="ed-email"
                type="email"
                {...registerProfile("email")}
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-sm focus:border-primary focus:bg-white focus:outline-none"
              />
              {profileErrors.email && (
                <p className="mt-1 text-xs text-destructive">
                  {profileErrors.email.message}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ed-phone"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Phone
                </label>
                <input
                  id="ed-phone"
                  type="tel"
                  {...registerProfile("phone")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-location"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Location
                </label>
                <input
                  id="ed-location"
                  type="text"
                  {...registerProfile("location")}
                  className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSavingProfile}
              className="h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Save className="size-3.5" />
              <span>{isSavingProfile ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordSubmit(async (values) => {
            try {
              await userService.changePassword({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
              });
              toast.success("Password updated.");
              resetPasswordForm();
            } catch (error) {
              toast.error(
                getApiErrorMessage(error, "Could not update password.")
              );
            }
          })}
          noValidate
          className="border border-border bg-white p-5 lg:col-span-4"
        >
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Lock className="size-4 text-primary" />
            <span>Change Password</span>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="ed-pwd-cur"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Current Password *
              </label>
              <div className="relative">
                <input
                  id="ed-pwd-cur"
                  type={showCurrent ? "text" : "password"}
                  placeholder="Enter current password"
                  {...registerPassword("currentPassword")}
                  className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs focus:border-primary focus:bg-white focus:outline-none"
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
                htmlFor="ed-pwd-new"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                New Password *
              </label>
              <div className="relative">
                <input
                  id="ed-pwd-new"
                  type={showNew ? "text" : "password"}
                  placeholder="Enter new password"
                  {...registerPassword("newPassword")}
                  className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs focus:border-primary focus:bg-white focus:outline-none"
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
                htmlFor="ed-pwd-conf"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  id="ed-pwd-conf"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm new password"
                  {...registerPassword("confirmPassword")}
                  className="h-10 w-full border border-input bg-surface-subtle pl-3 pr-9 text-xs focus:border-primary focus:bg-white focus:outline-none"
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
      </div>

      {/* Bottom 2-Column Row: Preferences + Notification Settings */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="border border-border bg-white p-5 lg:col-span-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Settings className="size-4 text-primary" />
            <span>Preferences</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ed-lang"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Language
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-primary" />
                <select
                  id="ed-lang"
                  className="h-10 w-full border border-input bg-surface-subtle pl-8.5 pr-3 text-xs font-semibold"
                >
                  <option>English</option>
                  <option>French</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ed-tz"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Timezone
              </label>
              <select
                id="ed-tz"
                className="h-10 w-full border border-input bg-surface-subtle px-3 text-xs font-semibold"
              >
                <option>(GMT+1) West Africa Time</option>
                <option>(GMT+0) UTC</option>
              </select>
            </div>
          </div>

          <div className="mt-4 space-y-3 border-t border-border/70 pt-4 text-xs">
            <label className="flex cursor-pointer items-center justify-between">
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

        <div className="border border-border bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Bell className="size-4 text-primary" />
            <span>Notification Settings</span>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            Choose what notifications you want to receive.
          </p>

          <div className="space-y-2.5 text-xs">
            {NOTIFICATION_PREFS.map((pref) => (
              <label
                key={pref}
                className="flex cursor-pointer items-center gap-2.5 font-medium text-foreground"
              >
                <input
                  type="checkbox"
                  checked={checkedNotifs.includes(pref)}
                  onChange={() => toggleNotifPref(pref)}
                  className="size-4 accent-primary"
                />
                <span>{pref}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Security Banner */}
      <section className="flex flex-col items-start justify-between gap-4 border border-primary/15 bg-surface-lavender/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center bg-white text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Your account is secure
            </h2>
            <p className="text-xs text-muted-foreground">
              We use industry-standard security measures to protect your
              educator account.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          render={<Link to="/contact" />}
          className="h-9 w-full shrink-0 rounded-none bg-white px-4 text-xs font-semibold sm:w-auto"
        >
          <Headphones className="size-3.5 text-primary" />
          <span>Contact Support</span>
        </Button>
      </section>
    </div>
  );
}
