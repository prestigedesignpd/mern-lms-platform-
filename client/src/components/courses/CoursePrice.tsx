import { useState } from "react";
import {
  ArrowRight,
  Award,
  Heart,
  Infinity as InfinityIcon,
  MonitorSmartphone,
  Play,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CourseBadgeVariant } from "@/types/public.types";

const BADGE_CLASSES: Record<CourseBadgeVariant, string> = {
  bestseller: "bg-badge-bestseller-bg text-badge-bestseller-fg",
  new: "bg-badge-new-bg text-badge-new-fg",
  popular: "bg-badge-popular-bg text-badge-popular-fg",
  "top-rated": "bg-badge-top-rated-bg text-badge-top-rated-fg",
};

interface CoursePriceProps {
  title: string;
  thumbnailUrl: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  badge?: {
    label: string;
    variant: CourseBadgeVariant;
  };
  onEnroll: () => void;
  onPreview: () => void;
}

export function CoursePrice({
  title,
  thumbnailUrl,
  price,
  originalPrice,
  discountPercent,
  badge,
  onEnroll,
  onPreview,
}: CoursePriceProps) {
  const [wishlisted, setWishlisted] = useState(false);

  const handleToggleWishlist = () => {
    setWishlisted((prev) => {
      const next = !prev;
      toast.success(
        next ? "Saved to your wishlist." : "Removed from your wishlist."
      );
      return next;
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Course link copied to clipboard.");
    } catch {
      toast.info("Copy the URL from your browser address bar to share.");
    }
  };

  return (
    <div className="border border-border bg-white shadow-sm">
      {/* Interactive Course Preview Thumbnail */}
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Preview ${title}`}
        className="group relative block aspect-[16/9] w-full overflow-hidden bg-slate-900 text-left"
      >
        <img
          src={thumbnailUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] group-hover:opacity-85"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/30 transition-colors group-hover:bg-slate-950/45">
          <span className="flex size-12 items-center justify-center rounded-full bg-white text-primary shadow-lg transition-transform duration-200 group-hover:scale-105">
            <Play className="ml-0.5 size-5 fill-current" />
          </span>
          <span className="mt-2 bg-slate-950/75 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white">
            Preview this course
          </span>
        </div>

        {badge && (
          <span
            className={cn(
              "absolute left-3 top-3 inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              BADGE_CLASSES[badge.variant]
            )}
          >
            {badge.label}
          </span>
        )}
      </button>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="bg-primary-soft px-2.5 py-0.5 text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
            ${price.toFixed(2)}
          </span>
          <span className="text-sm font-medium text-muted-foreground line-through">
            ${originalPrice.toFixed(2)}
          </span>
          {discountPercent > 0 && (
            <span className="bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <Button
          type="button"
          onClick={onEnroll}
          className="mt-4 h-11 w-full rounded-none bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <span>Enroll Now</span>
          <ArrowRight className="size-4" />
        </Button>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleToggleWishlist}
            className={cn(
              "h-10 rounded-none text-xs font-semibold",
              wishlisted && "border-rose-300 bg-rose-50 text-rose-600"
            )}
          >
            <Heart
              className={cn("size-3.5", wishlisted && "fill-current")}
            />
            <span>{wishlisted ? "Wishlisted" : "Wishlist"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleShare}
            className="h-10 rounded-none text-xs font-semibold"
          >
            <Share2 className="size-3.5" />
            <span>Share</span>
          </Button>
        </div>

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          30-Day Money-Back Guarantee · Full Lifetime Access
        </p>

        <ul className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <li className="flex items-center gap-2.5">
            <InfinityIcon className="size-4 shrink-0 text-primary" />
            <span>Lifetime Access &amp; Updates</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Award className="size-4 shrink-0 text-primary" />
            <span>Verified Certificate of Completion</span>
          </li>
          <li className="flex items-center gap-2.5">
            <MonitorSmartphone className="size-4 shrink-0 text-primary" />
            <span>Access on Mobile, Tablet &amp; Desktop</span>
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="size-4 shrink-0 text-primary" />
            <span>30-Day Money-Back Guarantee</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
