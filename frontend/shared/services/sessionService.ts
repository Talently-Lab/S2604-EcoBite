import { API_URL } from "@/shared/config/env";
import { useCartStore, useSessionStore } from "@/shared/stores";
import type {
  ProfileValues,
  SessionUser,
  UserRole,
} from "@/shared/types/session";

interface MeApiResponse {
  id: string | number;
  name: string;
  email: string;
  avatar_url?: string | null;
  rol: UserRole;
}

/** Raw response of `GET /users/me/address`. */
interface AddressApiResponse {
  direccion: string | null;
}

/** The request worked, but the backend has no valid session for this browser. */
export class NoSessionError extends Error {
  constructor() {
    super("No active session");
  }
}

function apiUrl(path: string) {
  if (!API_URL) throw new Error("Missing API URL (NEXT_PUBLIC_API_URL)");
  return `${API_URL}${path}`;
}

/** Saved delivery address of a customer, from the database. */
async function fetchCustomerAddress(): Promise<string | undefined> {
  try {
    const response = await fetch(apiUrl("/users/me/address"), {
      credentials: "include",
    });
    if (!response.ok) return undefined;
    const data: AddressApiResponse = await response.json();
    return data.direccion ?? undefined;
  } catch {
    return undefined;
  }
}

/**
 * Reads the logged-in user from the backend.
 *
 * Throws `NoSessionError` when the session cookie is missing, expired or
 * invalid. Any other failure (network, missing URL) throws a plain `Error`.
 */
export async function fetchCurrentUser(): Promise<SessionUser> {
  const response = await fetch(apiUrl("/auth/me"), {
    credentials: "include",
  });

  // TODO(back): an expired or invalid token answers 500 instead of 401, so
  // any error status means "no session" for now.
  if (!response.ok) throw new NoSessionError();

  // TODO(back): /auth/me reads the JWT, not the database: an edited name only
  // shows up after logging in again (pending 1.3).
  const data: MeApiResponse = await response.json();
  const id = String(data.id);

  // TODO(back): there is no endpoint to read the phone or the zone. They stay
  // in memory after saving them, until the page reloads.
  const current = useSessionStore.getState().user;
  const unsaved = current?.id === id ? current : undefined;

  return {
    id,
    name: data.name,
    email: data.email,
    role: data.rol,
    address: data.rol === "usuario" ? await fetchCustomerAddress() : undefined,
    phone: unsaved?.phone,
    zone: unsaved?.zone,
  };
}

let pendingSync: Promise<void> | null = null;

/**
 * Reads the session from the backend: sets the user if the cookie is valid,
 * clears it if not. Pages that need a session wait for this check (`checked`
 * in the session store) before showing anything.
 */
export function syncSession(): Promise<void> {
  pendingSync ??= (async () => {
    const session = useSessionStore.getState();
    try {
      session.signIn(await fetchCurrentUser());
    } catch (error) {
      // Backend unreachable: there is no way to know who is logged in either.
      if (!(error instanceof NoSessionError)) {
        console.error("No se pudo verificar la sesión:", error);
      }
      session.expire();
    }
  })().finally(() => {
    pendingSync = null;
  });

  return pendingSync;
}

/**
 * Ends the session and empties the cart (the cart belongs to the session).
 */
export async function logout() {
  try {
    await fetch(apiUrl("/auth/logout"), {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // The local session is cleared anyway.
  }
  const cart = useCartStore.getState();
  cart.close();
  cart.clear();
  useSessionStore.getState().signOut();
}

/**
 * Saves the customer's profile with `PATCH /users/me` (name, phone and
 * address; only the fields that changed).
 *
 * The email can't be edited and the zone is only kept in memory: the backend
 * has no endpoint for them yet.
 */
export async function saveProfile(
  values: ProfileValues,
): Promise<{ success: true } | { success: false; error: string }> {
  const user = useSessionStore.getState().user;
  if (!user) return { success: false, error: "Tu sesión expiró" };

  const body: Record<string, string> = {};
  if (values.name !== user.name) body.nombre = values.name;
  // The backend rejects empty values: a phone or address can't be cleared.
  if (values.phone && values.phone !== user.phone) body.telefono = values.phone;
  if (values.address && values.address !== user.address) {
    body.direccion = values.address;
  }

  if (Object.keys(body).length > 0) {
    try {
      const response = await fetch(apiUrl("/users/me"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include",
      });
      if (!response.ok) {
        const json = await response.json().catch(() => null);
        return {
          success: false,
          error: json?.message ?? "No pudimos guardar tus datos",
        };
      }
    } catch {
      return { success: false, error: "Error de conexión con el servidor" };
    }
  }

  useSessionStore.getState().updateProfile({
    name: values.name,
    phone: values.phone || user.phone,
    address: values.address || user.address,
    zone: values.zone,
  });
  return { success: true };
}
