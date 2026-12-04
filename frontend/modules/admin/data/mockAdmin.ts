import type {
  AdminProfile,
  GeneralSettings,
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
