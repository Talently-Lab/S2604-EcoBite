export type Currency = "ARS";

export interface GeneralSettings {
  platformName: string;
  supportEmail: string;
  currency: Currency;
}

export interface PlatformMetrics {
  monthlySales: number;
  monthlyOrders: number;
  co2SavedKg: number;
}

export interface AdminProfile {
  name: string;
  role: string;
}
