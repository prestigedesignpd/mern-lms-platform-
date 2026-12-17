import { Navigate, Outlet, useLocation } from "react-router-dom";

import type { AuthUserRole } from "@/services/auth.service";
import { useAuthStore } from "@/store";

interface ProtectedRouteProps {
  allowedRoles: AuthUserRole[];
}

/**
 * UX route guard for authenticated role portals.
 * Note: Server-side middleware still enforces real authorization on every API request.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
