import { useState } from "react";
import { ChevronDown, Compass, LogOut, Settings, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface ProfileDropdownProps {
  name: string;
  roleLabel: string;
  avatarUrl: string;
  settingsHref: string;
}

export function ProfileDropdown({
  name,
  roleLabel,
  avatarUrl,
  settingsHref,
}: ProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setOpen(false);
    toast.success("Logged out.");
    navigate("/login");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex items-center gap-2.5 border border-transparent px-1.5 py-1 text-left transition-colors hover:border-border hover:bg-muted/50"
      >
        <img
          src={avatarUrl}
          alt={name}
          className="size-8 shrink-0 rounded-full bg-secondary object-cover ring-1 ring-border"
        />
        <div className="hidden leading-tight sm:block">
          <p className="text-xs font-bold text-foreground">{name}</p>
          <p className="text-[11px] text-muted-foreground">{roleLabel}</p>
        </div>
        <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute right-0 z-40 mt-2 w-48 border border-border bg-card py-1 shadow-lg">
            <Link
              to={settingsHref}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              <User className="size-3.5 text-muted-foreground" />
              <span>Profile</span>
            </Link>
            <Link
              to={settingsHref}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              <Settings className="size-3.5 text-muted-foreground" />
              <span>Settings</span>
            </Link>
            <Link
              to="/courses"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-muted"
            >
              <Compass className="size-3.5 text-muted-foreground" />
              <span>Browse Courses</span>
            </Link>
            <div className="my-1 border-t border-border" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold text-destructive hover:bg-destructive/10"
            >
              <LogOut className="size-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
