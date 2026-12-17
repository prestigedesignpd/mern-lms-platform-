export const MESSAGES = {
  AUTH: {
    REGISTERED: "Registration successful. Please verify your email.",
    LOGGED_IN: "Logged in successfully.",
    LOGGED_OUT: "Logged out successfully.",
    EMAIL_VERIFIED: "Email verified successfully.",
    PASSWORD_RESET_SENT:
      "If an account with that email exists, a reset link has been sent.",
    PASSWORD_RESET_SUCCESS: "Password reset successfully.",
    UNAUTHORIZED: "Authentication required.",
    FORBIDDEN: "You do not have permission to perform this action.",
    ACCOUNT_SUSPENDED: "Your account has been suspended.",
  },
  USER: {
    PROFILE_FETCHED: "Profile fetched.",
    PROFILE_UPDATED: "Profile updated.",
    PASSWORD_UPDATED: "Password updated.",
    PREFERENCES_UPDATED: "Notification preferences updated.",
  },
} as const;
