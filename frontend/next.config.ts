import type { NextConfig } from "next";
import {
  adminDashboardRoutes,
  restaurantDashboardRoutes,
  routes,
} from "./shared/config/routes";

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
    ];
  },
};

export default nextConfig;
