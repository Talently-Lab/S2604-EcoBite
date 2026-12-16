import type { UserRole } from "@/shared/types/session";

export const routes = {
  home: "/",
  explore: "/explore",
  restaurants: "/restaurants",
  checkout: "/checkout",
  checkoutConfirmation: "/checkout/confirmation",
  account: "/account",
  restaurantPortal: "/restaurant-portal",
  admin: "/admin",
  login: "/login",
  register: "/register",
  terms: "/terms",
  privacy: "/privacy",
} as const;

/** Anchors of the legal pages that other pages link to. */
export const legalSections = {
  orders: `${routes.terms}#pedidos`,
  dataRetention: `${routes.privacy}#conservacion`,
} as const;

/** `/restaurants/3` */
export const restaurantDetailRoute = (id: number | string) =>
  `${routes.restaurants}/${id}`;

/** `/checkout/confirmation?group=G-123` */
export const checkoutConfirmationRoute = (groupId: string) =>
  `${routes.checkoutConfirmation}?group=${encodeURIComponent(groupId)}`;

/** Tabs of /account (`orders` is the default and has no param). */
export type AccountTab = "orders" | "settings";

/** `/account` or `/account?tab=settings` */
export const accountTabRoute = (tab: AccountTab) =>
  tab === "orders" ? routes.account : `${routes.account}?tab=${tab}`;

/** Appends `?next=<path>` so the auth pages can send the user back. */
export const withNextParam = (
  route: typeof routes.login | typeof routes.register,
  next?: string | null,
) => (next ? `${route}?next=${encodeURIComponent(next)}` : route);

/**
 * Only same-site paths are accepted as `next` (no `//host` or absolute URLs),
 * so the login can't be used as an open redirect.
 */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export const restaurantDashboardRoutes = {
  orders: `${routes.restaurantPortal}/orders`,
  dishes: `${routes.restaurantPortal}/dishes`,
  materials: `${routes.restaurantPortal}/materials`,
  customers: `${routes.restaurantPortal}/customers`,
} as const;

export const adminDashboardRoutes = {
  overview: `${routes.admin}/overview`,
  restaurants: `${routes.admin}/restaurants`,
  settings: `${routes.admin}/settings`,
} as const;

/** Landing section anchors (prefixed with "/" so they work from any page). */
export const landingSections = {
  restaurants: {
    id: "restaurantes",
    href: "/#restaurantes",
    label: "Restaurantes",
  },
  impact: { id: "impacto", href: "/#impacto", label: "Impacto" },
  pilotZone: { id: "zona-piloto", href: "/#zona-piloto", label: "Zona piloto" },
  partners: {
    id: "para-restaurantes",
    href: "/#para-restaurantes",
    label: "Para restaurantes",
  },
} as const;

/**
 * Where each role lands after signing in. Customers go back to `next` (the
 * protected page that sent them to the login) or to their account.
 */
export function homeForRole(role: UserRole, next?: string | null) {
  if (role === "restaurante") return restaurantDashboardRoutes.orders;
  if (role === "admin") return adminDashboardRoutes.overview;

  return next ?? routes.account;
}
