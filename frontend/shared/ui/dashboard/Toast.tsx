"use client";

import { create } from "zustand";
import { IconCheck } from "../icons";

const TOAST_DURATION_MS = 2600;

type ToastState = {
  toast: { id: number; message: string } | null;
  show: (message: string) => void;
};

let timer: ReturnType<typeof setTimeout> | undefined;

const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (message) => {
    clearTimeout(timer);
    set({ toast: { id: Date.now(), message } });
    timer = setTimeout(() => set({ toast: null }), TOAST_DURATION_MS);
  },
}));

export function useToast() {
  return useToastStore((state) => state.show);
}

export function Toaster() {
  const toast = useToastStore((state) => state.toast);
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      {toast && (
        <p
          key={toast.id}
          className="flex items-center gap-2 rounded-md bg-forest px-4 py-3 text-body-small text-white shadow-md"
        >
          <IconCheck size={18} className="text-mint" />
          {toast.message}
        </p>
      )}
    </div>
  );
}
