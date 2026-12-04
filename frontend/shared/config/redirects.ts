import { restaurantDashboardRoutes, routes } from "./routes";

/**
 * Common URLs people type or old links may point to, sent to the real route
 * instead of falling into the 404. Temporary (307) until the routes are final.
 */
export const routeAliases: { source: string; destination: string }[] = [
  { source: "/home", destination: routes.home },
  { source: "/inicio", destination: routes.home },
  { source: "/index", destination: routes.home },

  { source: "/restaurantes", destination: routes.explore },
  { source: "/explorar", destination: routes.explore },

  { source: "/signin", destination: routes.login },
  { source: "/iniciar-sesion", destination: routes.login },
  { source: "/ingresar", destination: routes.login },

  { source: "/signup", destination: routes.register },
  { source: "/registro", destination: routes.register },
  { source: "/registrarme", destination: routes.register },

  { source: "/portal", destination: restaurantDashboardRoutes.orders },
];
