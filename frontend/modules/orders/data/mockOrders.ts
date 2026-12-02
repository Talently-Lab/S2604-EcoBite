import type { Order } from "../types";

/** Minutes ago → ISO date, so the mock always looks recent. */
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// TODO: replace with the orders service when the backend endpoint is ready.
export const mockRestaurantOrders: Order[] = [
  {
    id: "EB-2048",
    customerName: "Valentina Suárez",
    customerPhone: "11 5555-1234",
    address: "Av. Cabildo 1820, 3º B",
    createdAt: minutesAgo(4),
    status: "pending",
    deliveryMethod: "bike",
    notes: "Sin cebolla, por favor.",
    items: [
      { name: "Bowl de estación", quantity: 2, unitPrice: 8700 },
      { name: "Limonada de jengibre", quantity: 1, unitPrice: 2900 },
    ],
  },
  {
    id: "EB-2047",
    customerName: "Tomás Aguirre",
    customerPhone: "11 5555-8890",
    address: "Retiro en el local",
    createdAt: minutesAgo(11),
    status: "pending",
    deliveryMethod: "pickup",
    items: [{ name: "Wrap de falafel", quantity: 1, unitPrice: 7600 }],
  },
  {
    id: "EB-2046",
    customerName: "Camila Rojas",
    customerPhone: "11 5555-4410",
    address: "Juramento 2455, PB",
    createdAt: minutesAgo(23),
    status: "preparing",
    deliveryMethod: "bike",
    items: [
      { name: "Hamburguesa de lentejas", quantity: 1, unitPrice: 9800 },
      { name: "Papas rústicas", quantity: 1, unitPrice: 3800 },
    ],
  },
  {
    id: "EB-2045",
    customerName: "Mateo Fernández",
    customerPhone: "11 5555-3021",
    address: "Mendoza 2210, 7º A",
    createdAt: minutesAgo(38),
    status: "ready",
    deliveryMethod: "bike",
    items: [{ name: "Bowl de estación", quantity: 1, unitPrice: 8700 }],
  },
  {
    id: "EB-2044",
    customerName: "Lucía Benítez",
    customerPhone: "11 5555-7766",
    address: "Echeverría 1500, 2º C",
    createdAt: minutesAgo(72),
    status: "delivered",
    deliveryMethod: "bike",
    items: [
      { name: "Ensalada tibia de quinoa", quantity: 1, unitPrice: 8200 },
      { name: "Brownie de algarroba", quantity: 2, unitPrice: 3100 },
    ],
  },
  {
    id: "EB-2043",
    customerName: "Joaquín Paz",
    customerPhone: "11 5555-0912",
    address: "Sucre 2080",
    createdAt: minutesAgo(95),
    status: "cancelled",
    deliveryMethod: "bike",
    notes: "Cancelado por el cliente.",
    items: [{ name: "Wrap de falafel", quantity: 2, unitPrice: 7600 }],
  },
  {
    id: "EB-2042",
    customerName: "Martina López",
    customerPhone: "11 5555-6650",
    address: "Retiro en el local",
    createdAt: minutesAgo(130),
    status: "delivered",
    deliveryMethod: "pickup",
    items: [{ name: "Hamburguesa de lentejas", quantity: 2, unitPrice: 9800 }],
  },
];
