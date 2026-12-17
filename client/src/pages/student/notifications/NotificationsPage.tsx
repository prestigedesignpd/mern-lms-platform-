import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  Info,
  Mail,
  Megaphone,
  Settings,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import heroLearningIllustration from "@/assets/illustrations/hero-learning.svg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { courseService } from "@/services/course.service";
import type { StudentNotificationItem } from "@/types/student.types";

type NotificationTab = "all" | StudentNotificationItem["category"];

const CATEGORY_ICONS = {
  messages: Mail,
  updates: Megaphone,
  system: Trophy,
} as const;

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const [readIds, setReadIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<NotificationTab>("all");

  const notificationsQuery = useQuery({
    queryKey: ["student-notifications"],
    queryFn: () => courseService.getNotifications(),
  });

  const markAllMutation = useMutation({
    mutationFn: () => courseService.markAllNotificationsRead(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["student-notifications"],
      });
      toast.success("All notifications marked as read.");
    },
  });

  const items = useMemo(
    () =>
      (notificationsQuery.data ?? []).map((item) => ({
        ...item,
        unread: item.unread && !readIds.includes(item.id),
      })),
    [notificationsQuery.data, readIds]
  );

  const counts = useMemo(
    () => ({
      all: items.length,
      messages: items.filter((i) => i.category === "messages").length,
      updates: items.filter((i) => i.category === "updates").length,
      system: items.filter((i) => i.category === "system").length,
    }),
    [items]
  );

  const filtered =
    activeTab === "all"
      ? items
      : items.filter((item) => item.category === activeTab);

  const handleMarkAllRead = () => {
    markAllMutation.mutate();
  };

  const handleMarkOneRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="w-full space-y-6">
      {/* Banner */}
      <section className="overflow-hidden border border-primary/15 bg-gradient-to-r from-[#EEF2FF] via-[#F4F3FF] to-[#E0E7FF] p-5 sm:p-6">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-8">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Notifications
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Stay updated with your courses, achievements, and platform
              updates.
            </p>
          </div>
          <div className="hidden md:col-span-4 md:flex md:justify-end">
            <img
              src={heroLearningIllustration}
              alt="Notifications illustration"
              className="h-28 w-auto select-none object-contain"
            />
          </div>
        </div>
      </section>

      {/* Filter Tabs + Mark All Read */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "all",
                label: `All Notifications (${counts.all})`,
                icon: Bell,
              },
              {
                id: "messages",
                label: `Messages (${counts.messages})`,
                icon: Mail,
              },
              {
                id: "updates",
                label: `Updates (${counts.updates})`,
                icon: Megaphone,
              },
              {
                id: "system",
                label: `System (${counts.system})`,
                icon: Settings,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleMarkAllRead}
          className="h-9 rounded-none px-4 text-xs font-semibold"
        >
          <CheckCheck className="size-3.5 text-primary" />
          <span>Mark All as Read</span>
        </Button>
      </div>

      {/* Main Split: List + Summary */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="divide-y divide-border border border-border bg-white lg:col-span-8">
          {filtered.map((item) => {
            const Icon = CATEGORY_ICONS[item.category];
            return (
              <div
                key={item.id}
                onClick={() => handleMarkOneRead(item.id)}
                className={cn(
                  "flex items-start gap-3.5 p-4 transition-colors sm:p-5",
                  item.unread
                    ? "border-l-4 border-l-primary bg-primary-soft/35"
                    : "bg-white hover:bg-muted/30"
                )}
              >
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    item.unread
                      ? "bg-primary text-white"
                      : "bg-primary-soft text-primary"
                  )}
                >
                  <Icon className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      {item.unread && (
                        <span className="size-2 rounded-full bg-primary" />
                      )}
                      {item.timeAgo}
                    </span>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {item.message}
                  </p>

                  <div className="mt-2.5 flex items-center gap-4">
                    <Link
                      to={item.actionHref}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight className="size-3" />
                    </Link>

                    {item.unread && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkOneRead(item.id);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                      >
                        <Check className="size-3" />
                        <span>Mark read</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Summary & Opt-In */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="border border-border bg-white p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Info className="size-4 text-primary" />
              <span>Notification Summary</span>
            </div>

            <dl className="divide-y divide-border/70 text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-3.5 text-primary" />
                  <span>Messages</span>
                </dt>
                <dd className="bg-primary-soft px-2 py-0.5 font-bold text-primary">
                  {counts.messages}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Megaphone className="size-3.5 text-primary" />
                  <span>Updates</span>
                </dt>
                <dd className="bg-primary-soft px-2 py-0.5 font-bold text-primary">
                  {counts.updates}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Settings className="size-3.5 text-primary" />
                  <span>System</span>
                </dt>
                <dd className="bg-primary-soft px-2 py-0.5 font-bold text-primary">
                  {counts.system}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-primary/15 bg-surface-lavender/75 p-5 text-center">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center bg-white text-primary">
              <Bell className="size-6" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">
              Never Miss an Update!
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Turn on notifications to get instant updates about your courses
              and achievements.
            </p>
            <Button
              type="button"
              onClick={() => toast.success("Browser notifications enabled!")}
              className="mt-4 h-10 w-full rounded-none bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Bell className="size-3.5" />
              <span>Enable Notifications</span>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
