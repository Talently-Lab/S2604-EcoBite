/** Role values expected by the backend. */
export type UserRole = "usuario" | "restaurante";

/** Logged-in user, with the profile data used by checkout and /account. */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Optional; the restaurant portal shows it on the orders. */
  phone?: string;
  /** Saved delivery address (street and number, apartment included). */
  address?: string;
  /** Delivery zone of the saved address. */
  zone?: string;
}

export type ProfileValues = Pick<SessionUser, "name" | "email" | "phone" | "address" | "zone">;
