import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createAuthSlice, type AuthSlice } from "@/store/slices/auth.slice";

export const useAuthStore = create<AuthSlice>()(
  persist(
    (...args) => ({
      ...createAuthSlice(...args),
    }),
    {
      name: "lms-auth-session",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
