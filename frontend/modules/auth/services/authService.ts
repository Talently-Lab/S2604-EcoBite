import { API_URL, USE_MOCKS } from "@/shared/config/env";
import {
  findKnownUser,
  useOrdersStore,
  useSessionStore,
} from "@/shared/stores";
import type { SessionUser } from "@/shared/types/session";
import type { ApiResult, LoginData, RegisterData } from "../types";
import { getCurrentUser } from "./userService";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------- API branch ----------

async function postAuth(
  endpoint: string,
  body: Record<string, unknown>,
  defaultError: string,
): Promise<ApiResult> {
  if (!API_URL) {
    return { success: false, error: "Falta configurar la URL del servidor" };
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      // The backend sets the session in an httpOnly cookie.
      credentials: "include",
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      return { success: false, error: json?.message ?? defaultError };
    }

    return { success: true };
  } catch {
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// ---------- Mock branch ----------

/** `camila.rojas@mail.com` → `Camila Rojas` */
function nameFromEmail(email: string) {
  return email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

const mockUserId = (email: string) => `usr-${email.trim().toLowerCase()}`;

function startMockSession(user: SessionUser) {
  useSessionStore.getState().signIn(user);
  // The simulated customer starts with example orders (only the first time).
  useOrdersStore
    .getState()
    .seedCustomer({ id: user.id, name: user.name, phone: user.phone });
}

// ---------- Public API ----------

/** Mock: any valid email and password signs in as a customer. */
export async function loginUser({
  email,
  password,
}: LoginData): Promise<ApiResult> {
  if (USE_MOCKS) {
    if (!EMAIL_PATTERN.test(email) || !password) {
      return { success: false, error: "Email o contraseña incorrectos" };
    }
    startMockSession(
      findKnownUser(email) ?? {
        id: mockUserId(email),
        name: nameFromEmail(email),
        email,
        role: "usuario",
      },
    );
    return { success: true };
  }

  const result = await postAuth(
    "/auth/login",
    { email, password },
    "Email o contraseña incorrectos",
  );
  if (!result.success) return result;
  try {
    useSessionStore.getState().signIn(await getCurrentUser());
    return result;
  } catch {
    return { success: false, error: "No pudimos cargar tu cuenta" };
  }
}


export async function registerUser({
  name,
  email,
  password,
  role,
  address,
}: RegisterData): Promise<ApiResult> {
  if (USE_MOCKS) {
    startMockSession({
      ...findKnownUser(email),
      id: mockUserId(email),
      name,
      email,
      role,
    });

    return { success: true };
  }

  const result = await postAuth(
    "/auth/register",
    {
      nombre: name,
      email,
      password,
      rol: role,
      ...(role === "restaurante" && address
        ? { direccion: address }
        : {}),
    },
    "No pudimos crear la cuenta",
  );

  if (!result.success) return result;

  try {
    const user = await getCurrentUser();
    useSessionStore.getState().signIn(user);

    return { success: true };
  } catch {
    return {
      success: false,
      error: "La cuenta se creó, pero no pudimos cargar tu sesión",
    };
  }
}
