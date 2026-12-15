"use client";

import { useEffect, type ReactNode } from "react";
import { adminDashboardRoutes } from "@/shared/config/routes";
import {
  DashboardShell,
  type DashboardNavGroup,
} from "@/shared/layout/DashboardShell";
import { RequireSession } from "@/shared/layout/RequireSession";
import { SharedStoresHydrator } from "@/shared/layout/SharedStoresHydrator";
import { IconGrid, IconSettings, IconStorefront } from "@/shared/ui/icons";
import { countByStatus } from "../lib/restaurants";
import { useCatalogStore } from "@/shared/stores";
import { useSettingsStore } from "../stores/settingsStore";

export function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const pendingCount = useCatalogStore(({ restaurants }) =>
    countByStatus(restaurants, "pending"),
  );

  // Load the saved data after the first render (see usePersistHydrated).
  useEffect(() => {
    void useSettingsStore.persist.rehydrate();
  }, []);

  const navGroups: DashboardNavGroup[] = [
    {
      caption: "General",
      items: [
        {
          href: adminDashboardRoutes.overview,
          label: "Resumen",
          icon: <IconGrid size={18} />,
        },
      ],
    },
    {
      caption: "Supervisión",
      items: [
        {
          href: adminDashboardRoutes.restaurants,
          label: "Restaurantes",
          icon: <IconStorefront size={18} />,
          badge: pendingCount,
        },
      ],
    },
    {
      caption: "Plataforma",
      items: [
        {
          href: adminDashboardRoutes.settings,
          label: "Ajustes",
          icon: <IconSettings size={18} />,
        },
      ],
    },
  ];

  return (
    <>
      <SharedStoresHydrator />
      <RequireSession roles={["admin"]}>
        {(user) => (
          <DashboardShell
            workspace="Panel de administración"
            navGroups={navGroups}
            profile={{ name: user.name, role: "Administrador" }}
          >
            {children}
          </DashboardShell>
        )}
      </RequireSession>
    </>
  );
}
