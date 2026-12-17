"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import {
  adminDashboardRoutes,
  restaurantDashboardRoutes,
  routes,
} from "@/shared/config/routes";

function getHomeFor(pathname: string) {
  if (pathname.startsWith(routes.restaurantPortal)) {
    return { label: "Ir al portal", href: restaurantDashboardRoutes.orders };
  }
  if (pathname.startsWith(routes.admin)) {
    return { label: "Ir al panel", href: adminDashboardRoutes.overview };
  }
  return { label: "Volver al inicio", href: routes.home };
}

export function NotFoundActions() {
  const home = getHomeFor(usePathname() ?? "");

  return (
    <div className="relative mt-8 flex flex-wrap justify-center gap-3">
      <Link href={home.href} className={buttonStyles.primary}>
        {home.label}
      </Link>
      <Link href={routes.explore} className={buttonStyles.outline}>
        Explorar restaurantes
      </Link>
    </div>
  );
}
