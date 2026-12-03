export const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * With `NEXT_PUBLIC_USE_MOCKS=true` the whole app runs on mock data (Zustand
 * stores persisted in localStorage). There is no automatic fallback: with the
 * flag off, services call the backend.
 */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true";
