import type { UserRole } from "@/shared/types/session";

export type { UserRole };

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  /** Required by the backend for restaurant accounts. */
  address?: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export type ApiResult = { success: true } | { success: false; error: string };
