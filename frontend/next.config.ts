import type { NextConfig } from "next";
import {
  adminDashboardRoutes,
  restaurantDashboardRoutes,
  routes,
} from "./shared/config/routes";
import { routeAliases } from "./shared/config/redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The restaurant portal has no overview page: it opens on the orders section.
      {
        source: routes.restaurantPortal,
        destination: restaurantDashboardRoutes.orders,
        permanent: false,
      },
      // The admin opens on its overview.
      {
        source: routes.admin,
        destination: adminDashboardRoutes.overview,
        permanent: false,
      },
      // Typical aliases (/inicio, /registro…) so they don't end in the 404.
      ...routeAliases.map((alias) => ({ ...alias, permanent: false })),
    ];
  },
};

export default nextConfig;
