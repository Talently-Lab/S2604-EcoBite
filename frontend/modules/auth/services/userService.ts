import { API_URL } from "@/shared/config/env";
import type { SessionUser, UserRole } from "@/shared/types/session";

/** Raw response of `GET /auth/me`. */
interface MeApiResponse {
  id: string | number;
  name: string;
  email: string;
  rol: UserRole;
}

export async function getCurrentUser(): Promise<SessionUser> {
  const response = await fetch(`${API_URL}/auth/me`, {
    credentials: "include",
  });
  if (!response.ok) throw new Error("Failed to fetch the current user");
  const data: MeApiResponse = await response.json();

  return {
    id: String(data.id),
    name: data.name,
    email: data.email,
    role: data.rol,
  };
}
