import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "@/shared/types/cart";

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  replaceLines: (lines: CartLine[]) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      addItem: (line, quantity = 1) =>
        set(({ lines }) => {
          const existing = lines.find(
            (item) => item.productId === line.productId,
          );
          return {
            lines: existing
              ? lines.map((item) =>
                  item.productId === line.productId
                    ? { ...item, quantity: item.quantity + quantity }
                    : item,
                )
              : [...lines, { ...line, quantity }],
          };
        }),
      setQuantity: (productId, quantity) =>
        set(({ lines }) => ({
          lines:
            quantity <= 0
              ? lines.filter((item) => item.productId !== productId)
              : lines.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item,
                ),
        })),
      removeItem: (productId) =>
        set(({ lines }) => ({
          lines: lines.filter((item) => item.productId !== productId),
        })),
      replaceLines: (lines) => set({ lines }),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "ecobite-cart",
      version: 1,
      partialize: ({ lines }) => ({ lines }),
      skipHydration: true,
    },
  ),
);

export const selectCartCount = (state: CartState) =>
  state.lines.reduce((sum, line) => sum + line.quantity, 0);
