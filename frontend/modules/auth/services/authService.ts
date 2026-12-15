import { API_URL } from "@/shared/config/env";
import { apiErrorMessage, apiFetch } from "@/shared/lib/api";
import { fetchCurrentUser } from "@/shared/services/sessionService";
import { useSessionStore } from "@/shared/stores";
import type {
  ApiResult,
  AuthResult,
  CompleteGoogleSignupData,
  GoogleSignup,
  LoginData,
  RegisterData,
} from "../types";

async function postAuth(
  endpoint: string,
  body: Record<string, unknown>,
  fallbackError: string,
): Promise<ApiResult> {
  try {
    // The backend answers with the session in an httpOnly cookie.
    await apiFetch(endpoint, { method: "POST", body, fallbackError });
    return { success: true };
  } catch (error) {
    return { success: false, error: apiErrorMessage(error) };
  }
}

/** After the backend set the cookie: loads the user into the session store. */
async function startSession(loadError: string): Promise<AuthResult> {
  try {
    const user = await fetchCurrentUser();
    useSessionStore.getState().signIn(user);
    return { success: true, user };
  } catch {
    return { success: false, error: loadError };
  }
}

export async function loginUser({
  email,
  password,
}: LoginData): Promise<AuthResult> {
  const result = await postAuth(
    "/auth/login",
    { email, password },
    "Email o contraseña incorrectos",
  );
  if (!result.success) return result;
  return startSession("No pudimos cargar tu cuenta");
}

export async function registerUser({
  name,
  email,
  password,
  role,
  address,
}: RegisterData): Promise<AuthResult> {
  const result = await postAuth(
    "/auth/register",
    {
      nombre: name,
      email,
      password,
      rol: role,
      ...(role === "restaurante" && address ? { direccion: address } : {}),
    },
    "No pudimos crear la cuenta",
  );
  if (!result.success) return result;
  return startSession("La cuenta se creó, pero no pudimos cargar tu sesión");
}

// ---------- Google ----------

/**
 * Google sign-in is a full-page redirect to the backend, which comes back to:
 * - `/` with the session cookie, when the account already exists;
 * - `/register` with a temporary `registration_token` cookie, when it's new.
 */
export const googleAuthUrl = API_URL ? `${API_URL}/auth/google` : null;

/**
 * Data of a Google sign-up in progress (the user came back from Google with a
 * new account), or `null` when there is none.
 */
export async function getGoogleSignup(): Promise<GoogleSignup | null> {
  try {
    const data = await apiFetch<{ email: string; name?: string | null }>(
      "/auth/registration-data",
    );
    return { email: data.email, name: data.name ?? "" };
  } catch {
    return null;
  }
}

/** Finishes a Google sign-up: creates the account and starts the session. */
export async function completeGoogleSignup({
  name,
  role,
  address,
}: CompleteGoogleSignupData): Promise<AuthResult> {
  const result = await postAuth(
    "/auth/complete-registration",
    {
      nombre: name,
      rol: role,
      ...(role === "restaurante" && address ? { direccion: address } : {}),
    },
    "No pudimos crear la cuenta",
  );
  if (!result.success) return result;
  return startSession("La cuenta se creó, pero no pudimos cargar tu sesión");
}
