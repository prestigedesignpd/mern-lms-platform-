import type { UserRole } from "../constants/roles";

export type UserStatus = "active" | "suspended";
export type SupportedLanguage = "en" | "fr" | "es" | "ar";

export interface PublicUserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  isVerified: boolean;
  avatarUrl?: string;
  bio?: string;
  phone?: string;
  location?: string;
  preferredLanguage: SupportedLanguage;
}
