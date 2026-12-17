import { Link } from "react-router-dom";

import logoImg from "@/assets/logo.png";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "dark" | "light";
  showText?: boolean;
  className?: string;
}

export function Logo({
  variant = "dark",
  showText = true,
  className,
}: LogoProps) {
  return (
    <Link
      to="/"
      className={cn(
        "inline-flex items-center gap-2 font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        variant === "dark" ? "text-slate-900" : "text-white",
        className
      )}
    >
      <img
        src={logoImg}
        alt="LMS logo"
        className="h-8 w-auto shrink-0 object-contain select-none"
      />
      {showText && (
        <span className="text-lg font-semibold tracking-tight">LMS</span>
      )}
    </Link>
  );
}
