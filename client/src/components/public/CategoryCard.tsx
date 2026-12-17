import {
  BarChart3,
  Bot,
  Cloud,
  Code2,
  Database,
  Megaphone,
  Palette,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import type { CategoryItem, CategoryTone } from "@/types/public.types";

const CATEGORY_STYLE_MAP: Record<
  CategoryTone,
  { icon: LucideIcon; cardBg: string; iconColor: string }
> = {
  programming: {
    icon: Code2,
    cardBg: "bg-[#F1F5FF] hover:bg-[#E7EEFF]",
    iconColor: "text-[#3B82F6]",
  },
  design: {
    icon: Palette,
    cardBg: "bg-[#F4F1FF] hover:bg-[#EAE4FF]",
    iconColor: "text-[#6366F1]",
  },
  business: {
    icon: BarChart3,
    cardBg: "bg-[#ECFDF5] hover:bg-[#DFFAEF]",
    iconColor: "text-[#10B981]",
  },
  marketing: {
    icon: Megaphone,
    cardBg: "bg-[#FFF5EE] hover:bg-[#FFEBDD]",
    iconColor: "text-[#F97316]",
  },
  "data-science": {
    icon: Database,
    cardBg: "bg-[#EFF6FF] hover:bg-[#E1EFFE]",
    iconColor: "text-[#2563EB]",
  },
  "personal-development": {
    icon: UserRound,
    cardBg: "bg-[#EFFBF5] hover:bg-[#E1F7EC]",
    iconColor: "text-[#10B981]",
  },
  "cloud-devops": {
    icon: Cloud,
    cardBg: "bg-[#F0F9FF] hover:bg-[#E0F2FE]",
    iconColor: "text-[#0284C7]",
  },
  "ai-ml": {
    icon: Bot,
    cardBg: "bg-[#FAF5FF] hover:bg-[#F3E8FF]",
    iconColor: "text-[#7C3AED]",
  },
};

interface CategoryCardProps {
  category: CategoryItem;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const { icon: Icon, cardBg, iconColor } = CATEGORY_STYLE_MAP[category.tone];

  return (
    <Link
      to={`/courses?category=${encodeURIComponent(category.slug)}`}
      className={cn(
        "group flex items-center gap-3 rounded-none border border-border/70 px-3.5 py-2.5 text-left transition-all duration-150 hover:border-foreground/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        cardBg
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center bg-white/80 transition-transform duration-150 group-hover:scale-105",
          iconColor
        )}
      >
        <Icon className="size-4 stroke-[2.2]" />
      </div>
      <div className="min-w-0">
        <span className="block truncate text-xs font-bold text-foreground">
          {category.name}
        </span>
        {category.courseCount !== undefined && (
          <span className="block text-[11px] font-medium text-muted-foreground">
            {category.courseCount} courses
          </span>
        )}
      </div>
    </Link>
  );
}
