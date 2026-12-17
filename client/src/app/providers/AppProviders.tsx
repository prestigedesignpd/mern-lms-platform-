import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store";

interface AppProvidersProps {
  children: ReactNode;
}

function AuthSessionHydrator() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    authService
      .getCurrentUser()
      .then((user) => {
        if (active) setUser(user);
      })
      .catch((error: { response?: { status?: number } }) => {
        // Only clear session on explicit 401/403 from a live server, keeping offline preview intact
        const status = error?.response?.status;
        if (active && (status === 401 || status === 403)) {
          clearAuth();
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, setUser, clearAuth]);

  return null;
}

export function AppProviders({ children }: AppProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionHydrator />
      {children}
      <Toaster
        position="top-right"
        closeButton
        toastOptions={{
          duration: 4000,
          classNames: {
            toast:
              "!rounded-none !border !border-slate-200 !bg-white !text-slate-900 !shadow-lg !text-xs !font-medium !px-4 !py-3",
            title: "!text-xs !font-semibold !text-slate-900",
            description: "!text-[11px] !text-slate-600",
            closeButton:
              "!rounded-none !border !border-slate-200 !bg-white !text-slate-500 hover:!bg-slate-50 hover:!text-slate-900",
            success: "!border-l-4 !border-l-emerald-500",
            error: "!border-l-4 !border-l-rose-500",
            warning: "!border-l-4 !border-l-amber-500",
            info: "!border-l-4 !border-l-primary",
          },
        }}
      />
    </QueryClientProvider>
  );
}
