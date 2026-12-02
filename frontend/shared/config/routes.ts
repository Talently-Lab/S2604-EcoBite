export const routes = {
  home: "/",
  explore: "/explore",
  restaurantPortal: "/restaurant-portal",
  admin: "/admin",
  login: "/login",
  register: "/register",
} as const;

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
