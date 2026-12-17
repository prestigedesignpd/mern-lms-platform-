import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  compact?: boolean;
  align?: "start" | "end";
  placement?: "top" | "bottom";
  className?: string;
}

export function LanguageSwitcher({
  compact = false,
  align = "end",
  placement = "bottom",
  className,
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeCode = (i18n.language?.split("-")[0] ?? "en") as SupportedLanguage;
  const activeLang =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === activeCode) ??
    SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleSelect = (code: SupportedLanguage) => {
    void i18n.changeLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("language.label")}
        className="inline-flex h-9 items-center gap-1.5 border border-border bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
      >
        <Globe className="size-3.5 text-primary" />
        <span>{compact ? activeLang.shortLabel : activeLang.nativeLabel}</span>
        <ChevronDown className="size-3.5 text-slate-400" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("language.label")}
          className={cn(
            "absolute z-50 min-w-[148px] border border-border bg-white py-1 shadow-md",
            align === "end" ? "end-0" : "start-0",
            placement === "top" ? "bottom-11" : "top-11"
          )}
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const selected = lang.code === activeLang.code;
            return (
              <li key={lang.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3 py-2 text-start text-xs transition-colors",
                    selected
                      ? "bg-indigo-50 font-semibold text-primary"
                      : "text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <span>{lang.nativeLabel}</span>
                  {selected && <Check className="size-3.5 text-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
