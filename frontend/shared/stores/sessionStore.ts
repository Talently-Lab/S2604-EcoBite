import { create } from "zustand";
import type { ProfileValues, SessionUser } from "@/shared/types/session";

type SessionState = {
  user: SessionUser | null;
  /** The user just logged out (protected pages go home, not to the login). */
  endedByUser: boolean;
  /** `true` once the session was checked against the backend. */
  checked: boolean;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
  /** The backend has no valid session (missing, expired or invalid cookie). */
  expire: () => void;
  markChecked: () => void;
  updateProfile: (values: Partial<ProfileValues>) => void;
};

export const useSessionStore = create<SessionState>()((set) => ({
  user: null,
  endedByUser: false,
  checked: false,
  signIn: (user) => set({ user, endedByUser: false, checked: true }),
  signOut: () => set({ user: null, endedByUser: true, checked: true }),
  expire: () => set({ user: null, endedByUser: false, checked: true }),
  markChecked: () => set({ checked: true }),
  updateProfile: (values) =>
    set(({ user }) => (user ? { user: { ...user, ...values } } : {})),
}));
