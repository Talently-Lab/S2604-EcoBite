"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { adminDashboardRoutes } from "@/shared/config/routes";
import { apiErrorMessage } from "@/shared/lib/api";
import { formatKg, formatMoney, formatNumber } from "@/shared/lib/format";
import { useRemoteData } from "@/shared/lib/useRemoteData";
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
  IconPin,
  IconReceipt,
  IconStorefront,
} from "@/shared/ui/icons";
import { useSessionStore } from "@/shared/stores";
import { countActive, formatJoinedAt } from "../lib/restaurants";
import {
  getAdminRestaurants,
  getCoverageZones,
  getPlatformMetrics,
  setRestaurantActive,
} from "../services/adminService";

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
  const restaurantsData = useRemoteData(getAdminRestaurants, "admin-restaurants");
  const zonesData = useRemoteData(getCoverageZones, "admin-zones");
  const metricsData = useRemoteData(getPlatformMetrics, "admin-metrics");
  const restaurants = restaurantsData.data ?? [];
  const coverageZones = zonesData.data ?? [];
  const metrics = metricsData.data;
  const today = useToday();
  const [activatingId, setActivatingId] = useState<number | null>(null);

  const activeCount = countActive(restaurants);
  // New registrations start inactive: oldest first, as a queue.
  const inactive = restaurants
    .filter((restaurant) => !restaurant.active)
    .sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));
  const withoutCategory = restaurants.filter(
    (restaurant) => restaurant.categoryId === null,
  ).length;

  const activeByZone = coverageZones
    .map(({ name }) => ({
      zone: name,
      count: restaurants.filter(
        (restaurant) => restaurant.zone === name && restaurant.active,
      ).length,
    }))
    .sort((a, b) => b.count - a.count);
  const maxZoneCount = Math.max(1, ...activeByZone.map(({ count }) => count));

  async function activate(id: number, name: string) {
    if (activatingId !== null) return;
    setActivatingId(id);
    try {
      await setRestaurantActive(id, true);
      toast.success(`${name} activado`);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setActivatingId(null);
      restaurantsData.reload();
    }
  }

  const loadingText = (error: string | null) => error ?? "Cargando…";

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
          label="Inactivos"
          value={inactive.length}
          hint={inactive.length > 0 ? "No reciben pedidos" : "Todo al día"}
          icon={<IconAlert />}
          emphasis={inactive.length > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Sin categoría"
          value={withoutCategory}
          hint="Asignala desde Restaurantes"
          icon={<IconStorefront />}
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
            title="Restaurantes inactivos"
            description="Los restaurantes nuevos quedan inactivos hasta que los actives."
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
            {restaurantsData.data === null ? (
              <p className="px-4 py-10 text-center text-body-small text-ink-3">
                {loadingText(restaurantsData.error)}
              </p>
            ) : inactive.length === 0 ? (
              <p className="px-4 py-10 text-center text-body-small text-ink-3">
                No hay restaurantes inactivos.
              </p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {inactive.map((restaurant) => (
                  <li
                    key={restaurant.id}
                    className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <EntityCell
                        icon={<IconStorefront size={18} />}
                        title={restaurant.name}
                        subtitle={[
                          restaurant.contactEmail,
                          restaurant.zone,
                          `desde ${formatJoinedAt(restaurant.joinedAt)}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      />
                    </div>
                    <button
                      type="button"
                      className={`${dashboardButton.primary} max-sm:w-full`}
                      disabled={activatingId !== null}
                      onClick={() =>
                        void activate(restaurant.id, restaurant.name)
                      }
                    >
                      <IconCheck size={18} />
                      {activatingId === restaurant.id ? "Activando…" : "Activar"}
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
          {zonesData.data === null || restaurantsData.data === null ? (
            <p className="px-4 py-10 text-center text-body-small text-ink-3">
              {loadingText(zonesData.error ?? restaurantsData.error)}
            </p>
          ) : activeByZone.length === 0 ? (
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
        <p className="mt-0.5 text-body-small text-ink-2">
          {metricsData.error ?? "Este mes. Las ventas cuentan los pedidos entregados."}
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-4">
          <StatCard
            label="Ventas totales"
            value={metrics ? formatMoney(metrics.monthlySales) : "—"}
            icon={<IconReceipt />}
          />
          <StatCard
            label="Pedidos"
            value={metrics ? formatNumber(metrics.monthlyOrders) : "—"}
            icon={<IconReceipt />}
          />
          <StatCard
            label="CO₂ evitado"
            value={metrics ? `${formatKg(metrics.co2SavedKg)} kg` : "—"}
            icon={<IconCo2Down />}
          />
        </div>
      </section>
    </div>
  );
}
