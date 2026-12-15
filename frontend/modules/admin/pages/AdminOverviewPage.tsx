"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { adminDashboardRoutes } from "@/shared/config/routes";
import { formatMoney, formatNumber } from "@/shared/lib/format";
import {
  EntityCell,
  PageHeader,
  StatCard,
  StatGrid,
  dashboardButton,
} from "@/shared/ui/dashboard";
import {
  IconAlert,
  IconArrowRight,
  IconCheck,
  IconCo2Down,
  IconPause,
  IconPin,
  IconReceipt,
  IconStorefront,
} from "@/shared/ui/icons";
import { mockPlatformMetrics } from "../data/mockAdmin";
import { countByStatus, formatJoinedAt } from "../lib/restaurants";
import { useCatalogStore, useSessionStore } from "@/shared/stores";
import { useSettingsStore } from "../stores/settingsStore";

const todayFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const noop = () => () => {};

/** Today's date in the viewer's timezone; null on the server to avoid a mismatch. */
function useToday() {
  return useSyncExternalStore(
    noop,
    () => todayFormatter.format(new Date()),
    () => null,
  );
}

function Panel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col rounded-lg border border-line-soft bg-surface">
      <div className="flex items-start justify-between gap-3 border-b border-line-soft px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="text-title-3 text-forest">{title}</h2>
          <p className="mt-0.5 text-body-small text-ink-2">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function AdminOverviewPage() {
  const restaurants = useCatalogStore((state) => state.restaurants);
  const setStatus = useCatalogStore((state) => state.setStatus);
  const coverageZones = useSettingsStore((state) => state.coverageZones);
  const today = useToday();

  const activeCount = countByStatus(restaurants, "active");
  const suspendedCount = countByStatus(restaurants, "suspended");
  const pending = restaurants
    .filter((restaurant) => restaurant.status === "pending")
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));

  const activeByZone = coverageZones
    .map((zone) => ({
      zone,
      count: restaurants.filter(
        (restaurant) =>
          restaurant.zone === zone && restaurant.status === "active",
      ).length,
    }))
    .sort((a, b) => b.count - a.count);
  const maxZoneCount = Math.max(1, ...activeByZone.map(({ count }) => count));

  // The admin layout only renders the page with a session.
  const adminName = useSessionStore((state) => state.user?.name ?? "");
  const firstName = adminName.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={today ?? "Resumen"}
        title={`Hola, ${firstName}`}
        description="Así están hoy los restaurantes de EcoBite."
      />

      <StatGrid>
        <StatCard
          label="Locales activos"
          value={activeCount}
          hint={`de ${restaurants.length} registrados`}
          icon={<IconStorefront />}
        />
        <StatCard
          label="Pendientes de alta"
          value={pending.length}
          hint={pending.length > 0 ? "Esperan tu aprobación" : "Todo al día"}
          icon={<IconAlert />}
          emphasis={pending.length > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Suspendidos"
          value={suspendedCount}
          hint="Dados de baja"
          icon={<IconPause />}
        />
        <StatCard
          label="Zonas de cobertura"
          value={coverageZones.length}
          hint="Barrios del piloto"
          icon={<IconPin />}
        />
      </StatGrid>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Panel
            title="Solicitudes pendientes"
            description="Restaurantes que pidieron sumarse a EcoBite."
            action={
              <Link
                href={adminDashboardRoutes.restaurants}
                className={`${dashboardButton.ghost} -mr-2 max-sm:px-2`}
              >
                <span className="max-sm:sr-only">Ver todos</span>
                <IconArrowRight size={18} />
              </Link>
            }
          >
            {pending.length === 0 ? (
              <p className="px-4 py-10 text-center text-body-small text-ink-3">
                No hay solicitudes pendientes.
              </p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {pending.map((restaurant) => (
                  <li
                    key={restaurant.id}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <EntityCell
                        icon={<IconStorefront size={18} />}
                        title={restaurant.name}
                        subtitle={`${restaurant.category} · ${restaurant.zone} · desde ${formatJoinedAt(restaurant.joinedAt)}`}
                      />
                    </div>
                    <button
                      type="button"
                      className={`${dashboardButton.primary} max-sm:w-full`}
                      onClick={() => {
                        setStatus(restaurant.id, "active");
                        toast.success(`${restaurant.name} aprobado y dado de alta`);
                      }}
                    >
                      <IconCheck size={18} />
                      Aprobar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel
          title="Activos por zona"
          description="Locales activos en cada barrio."
        >
          {activeByZone.length === 0 ? (
            <p className="px-4 py-10 text-center text-body-small text-ink-3">
              Todavía no hay zonas de cobertura.
            </p>
          ) : (
            <ul className="flex flex-col gap-4 px-4 py-4 sm:px-5">
              {activeByZone.map(({ zone, count }) => (
                <li key={zone}>
                  <div className="flex items-baseline justify-between gap-3 text-body-small">
                    <span className="truncate text-ink">{zone}</span>
                    <span className="font-semibold text-forest">{count}</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-1.5 h-2 overflow-hidden rounded-pill bg-surface-alt"
                  >
                    <div
                      className="h-full rounded-pill bg-eco-700"
                      style={{ width: `${(count / maxZoneCount) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <section aria-labelledby="platform-heading">
        <h2 id="platform-heading" className="text-title-3 text-forest">
          Actividad de la plataforma
        </h2>
        <p className="mt-0.5 text-body-small text-ink-2">Este mes.</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4">
          <StatCard
            label="Ventas totales"
            value={formatMoney(mockPlatformMetrics.monthlySales)}
            icon={<IconReceipt />}
          />
          <StatCard
            label="Pedidos"
            value={formatNumber(mockPlatformMetrics.monthlyOrders)}
            icon={<IconReceipt />}
          />
          <StatCard
            label="CO₂ evitado"
            value={`${formatNumber(mockPlatformMetrics.co2SavedKg)} kg`}
            icon={<IconCo2Down />}
          />
        </div>
      </section>
    </div>
  );
}
