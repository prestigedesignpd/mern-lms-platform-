import type { UserRole } from "../constants/roles";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "active" | "suspended";
  isVerified: boolean;
  avatarUrl?: string;
}

export interface JwtTokenPayload {
  sub: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
