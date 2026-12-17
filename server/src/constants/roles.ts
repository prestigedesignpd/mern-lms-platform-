export const ROLES = {
  STUDENT: "student",
  EDUCATOR: "educator",
  ADMIN: "admin",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];
