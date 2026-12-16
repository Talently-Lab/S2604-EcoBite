import { API_URL } from "@/shared/config/env";

/** The backend answered with an error status. `message` comes from its `{ message }` body. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type ApiRequest = Omit<RequestInit, "body"> & {
  /** Sent as JSON. */
  body?: unknown;
  /** Message of the `ApiError` when the backend doesn't send one. */
  fallbackError?: string;
  /** Message of the `ApiError` on a 404, instead of the backend's. */
  notFoundError?: string;
};

/**
 * Calls the backend with the session cookie and returns the parsed JSON body.
 *
 * Throws `ApiError` when the backend answers an error status, and a plain
 * `Error` when it can't be reached or the API URL is missing.
 */
export async function apiFetch<T>(
  path: string,
  {
    body,
    fallbackError = "Error del servidor",
    notFoundError,
    headers,
    ...init
  }: ApiRequest = {},
): Promise<T> {
  if (!API_URL) throw new Error("Missing API URL (NEXT_PUBLIC_API_URL)");

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers:
      body === undefined
        ? headers
        : { "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    // The backend keeps the session in an httpOnly cookie.
    credentials: "include",
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      response.status === 404 && notFoundError
        ? notFoundError
        : (json?.message ?? fallbackError);
    throw new ApiError(response.status, message);
  }
  return json as T;
}

/** Message to show the user for an error thrown by `apiFetch`. */
export function apiErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Error de conexión con el servidor";
}
