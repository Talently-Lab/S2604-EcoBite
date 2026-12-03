import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProfileValues, SessionUser } from "@/shared/types/session";

type SessionState = {
  user: SessionUser | null;
  knownUsers: Record<string, SessionUser>;
  endedByUser: boolean;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
  updateProfile: (values: ProfileValues) => void;
};

const emailKey = (email: string) => email.trim().toLowerCase();

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      knownUsers: {},
      endedByUser: false,
      signIn: (user) =>
        set(({ knownUsers }) => ({
          user,
          endedByUser: false,
          knownUsers: { ...knownUsers, [emailKey(user.email)]: user },
        })),
      signOut: () => set({ user: null, endedByUser: true }),
      updateProfile: (values) =>
        set(({ user, knownUsers }) => {
          if (!user) return {};
          const updated = { ...user, ...values };
          const rest = { ...knownUsers };
          delete rest[emailKey(user.email)];
          return {
            user: updated,
            knownUsers: { ...rest, [emailKey(updated.email)]: updated },
          };
        }),
    }),
    {
      name: "ecobite-session",
      version: 1,
      partialize: ({ user, knownUsers }) => ({ user, knownUsers }),
      skipHydration: true,
    },
  ),
);

export const findKnownUser = (email: string) =>
  useSessionStore.getState().knownUsers[emailKey(email)];
