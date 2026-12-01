import type { NextConfig } from "next";
import { restaurantDashboardRoutes, routes } from "./shared/config/routes";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The restaurant portal has no overview page: it opens on the orders section.
      {
        source: routes.restaurantPortal,
        destination: restaurantDashboardRoutes.orders,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
