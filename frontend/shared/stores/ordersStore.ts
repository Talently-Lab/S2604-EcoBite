import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextOrderIds } from "@/shared/lib/orderFactory";
import {
  buildCustomerSeedOrders,
  CUSTOMER_SEED_ORDER_COUNT,
  mockRestaurantOrders,
} from "@/shared/mocks/orders";
import type { Order, OrderStatus } from "@/shared/types/order";

type OrdersState = {
  orders: Order[];
  seededCustomerIds: string[];
  addOrders: (orders: Order[]) => void;
  setStatus: (id: string, status: OrderStatus) => void;
  seedCustomer: (customer: {
    id: string;
    name: string;
    phone?: string;
  }) => void;
};

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: mockRestaurantOrders,
      seededCustomerIds: [],
      addOrders: (orders) =>
        set((state) => ({ orders: [...orders, ...state.orders] })),
      setStatus: (id, status) =>
        set(({ orders }) => ({
          orders: orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  status,
                  co2SavedKg: status === "cancelled" ? 0 : order.co2SavedKg,
                }
              : order,
          ),
        })),
      seedCustomer: (customer) =>
        set((state) => {
          if (state.seededCustomerIds.includes(customer.id)) return state;
          const ids = nextOrderIds(state.orders, CUSTOMER_SEED_ORDER_COUNT);
          return {
            orders: [
              ...buildCustomerSeedOrders(customer, ids),
              ...state.orders,
            ],
            seededCustomerIds: [...state.seededCustomerIds, customer.id],
          };
        }),
    }),
    {
      name: "ecobite-orders",
      version: 1,
      partialize: ({ orders, seededCustomerIds }) => ({
        orders,
        seededCustomerIds,
      }),
      skipHydration: true,
    },
  ),
);
