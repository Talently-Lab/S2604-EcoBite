import {
  buildOrder,
  type BuildOrderInput,
  type OrderLineInput,
} from "@/shared/lib/orderFactory";
import type { Order } from "@/shared/types/order";
import { mockCatalogRestaurants } from "./restaurants";
import { mockDishes } from "./dishes";

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();
const daysAgo = (days: number, hour = 13) => {
  const date = new Date(Date.now() - days * 86_400_000);
  date.setHours(hour, 20, 0, 0);
  return date.toISOString();
};

function line(productId: number, quantity: number): OrderLineInput {
  const dish = mockDishes.find((item) => item.id === productId);
  if (!dish) throw new Error(`Unknown mock dish ${productId}`);
  return {
    productId,
    name: dish.name,
    quantity,
    unitPrice: dish.price,
    packagingType: dish.packagingType,
  };
}

const restaurantName = (id: number) =>
  mockCatalogRestaurants.find((restaurant) => restaurant.id === id)?.name ??
  "Restaurante";

type SeedOrder = Omit<BuildOrderInput, "restaurantName" | "customer"> & {
  customer?: BuildOrderInput["customer"];
};

const seed = (order: SeedOrder, customer: BuildOrderInput["customer"]) =>
  buildOrder({
    ...order,
    customer: order.customer ?? customer,
    restaurantName: restaurantName(order.restaurantId),
  });

/** Orders of other customers at the portal's restaurant (id 1), so the portal has data. */
const restaurantSeeds: (SeedOrder & {
  customer: BuildOrderInput["customer"];
})[] = [
  {
    id: "EB-2048",
    groupId: "G-2048",
    restaurantId: 1,
    customer: {
      id: "USR-235",
      name: "Valentina Suárez",
      phone: "11 5555-1234",
    },
    street: "Av. Cabildo 1820, 3º B",
    zone: "Belgrano",
    transport: "bicicleta",
    createdAt: minutesAgo(4),
    status: "pending",
    paymentMethod: "card",
    notes: "Sin cebolla, por favor.",
    lines: [line(11, 2), line(16, 1)],
  },
  {
    id: "EB-2047",
    groupId: "G-2047",
    restaurantId: 1,
    customer: { id: "USR-236", name: "Tomás Aguirre", phone: "11 5555-8890" },
    street: "Gurruchaga 1650",
    zone: "Palermo",
    transport: "moto_electrica",
    createdAt: minutesAgo(11),
    status: "pending",
    paymentMethod: "cash",
    lines: [line(13, 1)],
  },
  {
    id: "EB-2046",
    groupId: "G-2046",
    restaurantId: 1,
    customer: { id: "USR-231", name: "Camila Rojas", phone: "11 5555-4410" },
    street: "Juramento 2455, PB",
    zone: "Belgrano",
    transport: "bicicleta",
    createdAt: minutesAgo(23),
    status: "preparing",
    paymentMethod: "mercadopago",
    lines: [line(12, 1), line(15, 1)],
  },
  {
    id: "EB-2045",
    groupId: "G-2045",
    restaurantId: 1,
    customer: { id: "USR-232", name: "Mateo Fernández", phone: "11 5555-3021" },
    street: "Mendoza 2210, 7º A",
    zone: "Belgrano",
    transport: "auto_electrico",
    createdAt: minutesAgo(38),
    status: "ready",
    paymentMethod: "card",
    lines: [line(11, 1)],
  },
  {
    id: "EB-2044",
    groupId: "G-2044",
    restaurantId: 1,
    customer: { id: "USR-233", name: "Lucía Benítez", phone: "11 5555-7766" },
    street: "Echeverría 1500, 2º C",
    zone: "Belgrano",
    transport: "bicicleta",
    createdAt: minutesAgo(72),
    status: "delivered",
    paymentMethod: "card",
    lines: [line(14, 1), line(15, 2)],
  },
  {
    id: "EB-2043",
    groupId: "G-2043",
    restaurantId: 1,
    customer: { id: "USR-234", name: "Joaquín Paz", phone: "11 5555-0912" },
    street: "Sucre 2080",
    zone: "Belgrano",
    transport: "moto_electrica",
    createdAt: minutesAgo(95),
    status: "cancelled",
    paymentMethod: "cash",
    notes: "Cancelado por el cliente.",
    lines: [line(13, 2)],
  },
  {
    id: "EB-2042",
    groupId: "G-2042",
    restaurantId: 1,
    customer: { id: "USR-237", name: "Martina López", phone: "11 5555-6650" },
    street: "Charcas 4400, 5º D",
    zone: "Palermo",
    transport: "bicicleta",
    createdAt: minutesAgo(130),
    status: "delivered",
    paymentMethod: "mercadopago",
    lines: [line(12, 2)],
  },
];

export const mockRestaurantOrders: Order[] = restaurantSeeds.map((order) =>
  seed(order, order.customer),
);

/**
 * Example history for a mock customer: delivered, cancelled, multi-restaurant
 * and in-progress purchases (one still pending, so it can be cancelled).
 * `ids` must have 7 free order ids.
 */
export function buildCustomerSeedOrders(
  customer: BuildOrderInput["customer"],
  ids: string[],
): Order[] {
  const street = "Av. Cabildo 1820, 3º B";
  const orders: SeedOrder[] = [
    {
      id: ids[0],
      groupId: `G-${ids[0]}`,
      restaurantId: 2,
      street,
      zone: "Belgrano",
      transport: "bicicleta",
      createdAt: daysAgo(21, 21),
      status: "delivered",
      paymentMethod: "card",
      lines: [line(201, 2), line(204, 1)],
    },
    {
      id: ids[1],
      groupId: `G-${ids[1]}`,
      restaurantId: 1,
      street,
      zone: "Belgrano",
      transport: "moto_electrica",
      createdAt: daysAgo(12),
      status: "delivered",
      paymentMethod: "mercadopago",
      lines: [line(11, 1), line(16, 1)],
    },
    {
      id: ids[2],
      groupId: `G-${ids[1]}`,
      restaurantId: 3,
      street,
      zone: "Belgrano",
      transport: "moto_electrica",
      createdAt: daysAgo(12),
      status: "delivered",
      paymentMethod: "mercadopago",
      lines: [line(301, 1)],
    },
    {
      id: ids[3],
      groupId: `G-${ids[3]}`,
      restaurantId: 8,
      street,
      zone: "Belgrano",
      transport: "auto_electrico",
      createdAt: daysAgo(5, 20),
      status: "cancelled",
      paymentMethod: "cash",
      lines: [line(802, 1), line(803, 1)],
    },
    {
      id: ids[4],
      groupId: `G-${ids[4]}`,
      restaurantId: 9,
      street,
      zone: "Belgrano",
      transport: "bicicleta",
      createdAt: daysAgo(2),
      status: "delivered",
      paymentMethod: "card",
      lines: [line(901, 1), line(903, 2)],
    },
    {
      id: ids[5],
      groupId: `G-${ids[5]}`,
      restaurantId: 3,
      street,
      zone: "Belgrano",
      transport: "bicicleta",
      createdAt: minutesAgo(40),
      status: "preparing",
      paymentMethod: "card",
      lines: [line(303, 1)],
    },
    {
      id: ids[6],
      groupId: `G-${ids[6]}`,
      restaurantId: 1,
      street,
      zone: "Belgrano",
      transport: "bicicleta",
      createdAt: minutesAgo(6),
      status: "pending",
      paymentMethod: "cash",
      notes: "Tocar timbre 3B.",
      lines: [line(13, 2)],
    },
  ];
  return orders.map((order) => seed(order, customer));
}

export const CUSTOMER_SEED_ORDER_COUNT = 7;
