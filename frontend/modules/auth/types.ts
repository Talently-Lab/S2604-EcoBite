import type { SessionUser, SignupRole, UserRole } from "@/shared/types/session";

export type { SignupRole, UserRole };

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  role: SignupRole;
  /** Required by the backend for restaurant accounts. */
  address?: string;
};

export type LoginData = {
  email: string;
  password: string;
};

/** Account started with Google that still needs a name and a role. */
export type GoogleSignup = {
  email: string;
  name: string;
};

export type CompleteGoogleSignupData = {
  name: string;
  role: SignupRole;
  /** Required by the backend for restaurant accounts. */
  address?: string;
};

export type ApiResult = { success: true } | { success: false; error: string };

/** Result of the actions that start a session: the user decides where to go next. */
export type AuthResult =
  | { success: true; user: SessionUser }
  | { success: false; error: string };
