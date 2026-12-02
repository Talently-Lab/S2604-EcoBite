import type {
  AdminProfile,
  GeneralSettings,
  ManagedRestaurant,
  PlatformMetrics,
} from "../types";

export const mockAdminProfile: AdminProfile = {
  name: "Gabi Ríos",
  role: "Administradora",
};

export const mockGeneralSettings: GeneralSettings = {
  platformName: "EcoBite",
  supportEmail: "hola@ecobite.com",
  currency: "ARS",
};

export const mockCoverageZones = ["Palermo", "Recoleta", "Belgrano"];

export const mockPlatformMetrics: PlatformMetrics = {
  monthlySales: 1284500,
  monthlyOrders: 1248,
  co2SavedKg: 384,
};

export const mockRestaurants: ManagedRestaurant[] = [
  {
    id: 1,
    name: "Verde Oliva",
    category: "Plant-based",
    contactEmail: "hola@verdeoliva.com",
    zone: "Palermo",
    certified: true,
    status: "active",
    orders: 284,
    joinedAt: "2025-03-12",
  },
  {
    id: 2,
    name: "Pizzería Don Pepe",
    category: "Pizzería",
    contactEmail: "pedidos@donpepe.com",
    zone: "Belgrano",
    certified: true,
    status: "active",
    orders: 251,
    joinedAt: "2025-04-02",
  },
  {
    id: 3,
    name: "Raíz Cocina",
    category: "Cocina de estación",
    contactEmail: "contacto@raizcocina.com",
    zone: "Recoleta",
    certified: true,
    status: "active",
    orders: 198,
    joinedAt: "2025-05-20",
  },
  {
    id: 4,
    name: "La Esquina",
    category: "Comida casera",
    contactEmail: "laesquina@email.com",
    zone: "Belgrano",
    certified: false,
    status: "pending",
    orders: 0,
    joinedAt: "2026-11-24",
  },
  {
    id: 5,
    name: "Nómada Café",
    category: "Café y brunch",
    contactEmail: "nomada.cafe@email.com",
    zone: "Palermo",
    certified: true,
    status: "suspended",
    orders: 93,
    joinedAt: "2025-07-08",
  },
  {
    id: 6,
    name: "Huerta Urbana",
    category: "Ensaladas y bowls",
    contactEmail: "equipo@huertaurbana.com",
    zone: "Recoleta",
    certified: false,
    status: "pending",
    orders: 0,
    joinedAt: "2026-11-28",
  },
  {
    id: 7,
    name: "Sabores del Litoral",
    category: "Pescados de río",
    contactEmail: "litoral@email.com",
    zone: "Palermo",
    certified: true,
    status: "active",
    orders: 142,
    joinedAt: "2025-09-15",
  },
];
