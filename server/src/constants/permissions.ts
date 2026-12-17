import { ROLES, type UserRole } from "./roles";

export const PERMISSIONS = {
  COURSE_READ_PUBLIC: "course:read:public",
  COURSE_ENROLL: "course:enroll",
  COURSE_CREATE: "course:create",
  COURSE_UPDATE_OWN: "course:update:own",
  COURSE_MODERATE: "course:moderate",
  MEDIA_UPLOAD: "media:upload",
  PROGRESS_UPDATE: "progress:update",
  CERTIFICATE_READ_OWN: "certificate:read:own",
  WITHDRAWAL_REQUEST: "withdrawal:request",
  WITHDRAWAL_REVIEW: "withdrawal:review",
  ADMIN_USERS_MANAGE: "admin:users:manage",
  ADMIN_SETTINGS_MANAGE: "admin:settings:manage",
  ADMIN_REPORTS_VIEW: "admin:reports:view",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  [ROLES.STUDENT]: [
    PERMISSIONS.COURSE_READ_PUBLIC,
    PERMISSIONS.COURSE_ENROLL,
    PERMISSIONS.PROGRESS_UPDATE,
    PERMISSIONS.CERTIFICATE_READ_OWN,
  ],
  [ROLES.EDUCATOR]: [
    PERMISSIONS.COURSE_READ_PUBLIC,
    PERMISSIONS.COURSE_CREATE,
    PERMISSIONS.COURSE_UPDATE_OWN,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.WITHDRAWAL_REQUEST,
  ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
