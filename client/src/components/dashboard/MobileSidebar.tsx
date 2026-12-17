import { X } from "lucide-react";

import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardSidebar";

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
  navItems: DashboardNavItem[];
  promoCard?: {
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
  };
}

export function MobileSidebar({
  open,
  onClose,
  navItems,
  promoCard,
}: MobileSidebarProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dashboard navigation drawer"
      className="fixed inset-0 z-50 flex lg:hidden"
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="absolute right-3 top-4 inline-flex size-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        <DashboardSidebar
          navItems={navItems}
          promoCard={promoCard}
          onNavigate={onClose}
        />
      </div>
    </div>
  );
}
