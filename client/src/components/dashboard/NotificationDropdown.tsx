import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import type { StudentNotificationItem } from "@/types/student.types";

interface NotificationDropdownProps {
  initialItems: StudentNotificationItem[];
  onMarkAllRead?: () => void;
  viewAllHref?: string;
}

export function NotificationDropdown({
  initialItems,
  onMarkAllRead,
  viewAllHref,
}: NotificationDropdownProps) {
  const [open, setOpen] = useState(false);
  const [locallyMarkedRead, setLocallyMarkedRead] = useState(false);

  const items = locallyMarkedRead
    ? initialItems.map((item) => ({ ...item, unread: false }))
    : initialItems;

  const unreadCount = items.filter((item) => item.unread).length;

  const handleMarkAllRead = () => {
    setLocallyMarkedRead(true);
    onMarkAllRead?.();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative inline-flex size-9 items-center justify-center border border-border bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute -end-1 -top-1 inline-flex size-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute end-0 z-40 mt-2 w-72 border border-border bg-white shadow-lg sm:w-80">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <span className="text-xs font-semibold text-slate-900">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:text-primary-hover"
                >
                  <CheckCheck className="size-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                You&apos;re all caught up!
              </div>
            ) : (
              <ul className="max-h-64 divide-y divide-border/70 overflow-y-auto">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "px-4 py-3 text-xs",
                      item.unread ? "bg-indigo-50/50" : "bg-white"
                    )}
                  >
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.timeAgo}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {viewAllHref && (
              <div className="border-t border-border px-4 py-2 text-center">
                <Link
                  to={viewAllHref}
                  onClick={() => setOpen(false)}
                  className="text-[11px] font-medium text-primary hover:text-primary-hover"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
