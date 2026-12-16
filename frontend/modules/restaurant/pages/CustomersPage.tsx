"use client";

import { useMemo, useState } from "react";
import { formatMoney, getInitials } from "@/shared/lib/format";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import { getRestaurantOrders } from "@/shared/services/ordersService";
import { useZones } from "@/shared/services/zonesService";
import {
  DataTable,
  EntityCell,
  PageHeader,
  SearchField,
  SelectFilter,
  StatCard,
  StatGrid,
  StatusPill,
  Toolbar,
  type Column,
} from "@/shared/ui/dashboard";
import { IconCo2Down, IconReceipt, IconUsers } from "@/shared/ui/icons";
import { customersFromOrders } from "../lib/customers";
import type { Customer } from "../types";

/** Customers with this many orders or more count as recurring. */
const RECURRING_MIN_ORDERS = 5;

type Segment = "all" | "recurring" | "new";

const segmentOptions: { value: Segment; label: string }[] = [
  { value: "all", label: "Todos los clientes" },
  { value: "recurring", label: "Clientes recurrentes" },
  { value: "new", label: "Nuevos este mes" },
];

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

function isNewThisMonth(customer: Customer) {
  const first = new Date(customer.firstOrderAt);
  const now = new Date();
  return (
    first.getUTCFullYear() === now.getUTCFullYear() &&
    first.getUTCMonth() === now.getUTCMonth()
  );
}

const isRecurring = (customer: Customer) =>
  customer.orders >= RECURRING_MIN_ORDERS;

export function CustomersPage() {
  const ordersData = useRemoteData(getRestaurantOrders, "restaurant-orders");
  const zones = useZones();
  // Without zones the table still works: the zone shows as unknown.
  const customers = useMemo(
    () => customersFromOrders(ordersData.data ?? [], zones.data ?? []),
    [ordersData.data, zones.data],
  );
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<Segment>("all");

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return customers.filter(
      (customer) =>
        `${customer.name} ${customer.email} ${customer.phone} ${customer.zone}`
          .toLowerCase()
          .includes(search) &&
        (segment === "all" ||
          (segment === "recurring" && isRecurring(customer)) ||
          (segment === "new" && isNewThisMonth(customer))),
    );
  }, [customers, query, segment]);

  const recurringShare =
    customers.length > 0
      ? Math.round(
          (customers.filter(isRecurring).length / customers.length) * 100,
        )
      : 0;
  const totalCo2 = customers.reduce(
    (sum, customer) => sum + customer.co2SavedKg,
    0,
  );
  const orderCount = customers.reduce(
    (sum, customer) => sum + customer.orders,
    0,
  );
  const averageTicket =
    orderCount > 0
      ? customers.reduce((sum, customer) => sum + customer.totalSpent, 0) /
        orderCount
      : 0;

  const columns: Column<Customer>[] = [
    {
      key: "name",
      header: "Cliente",
      hideOnMobile: true,
      cell: (customer) => (
        <EntityCell
          icon={getInitials(customer.name)}
          title={customer.name}
          subtitle={customer.email || customer.phone || "Sin contacto"}
        />
      ),
    },
    {
      key: "phone",
      header: "Teléfono",
      cell: (customer) =>
        customer.phone || <span className="text-ink-3">—</span>,
    },
    {
      key: "zone",
      header: "Zona",
      cell: (customer) =>
        customer.zone || <span className="text-ink-3">Sin zona</span>,
    },
    {
      key: "orders",
      header: "Pedidos",
      cell: (customer) => (
        <span className="inline-flex flex-wrap items-center gap-2">
          {customer.orders}
          {isRecurring(customer) && (
            <StatusPill tone="success">Recurrente</StatusPill>
          )}
          {isNewThisMonth(customer) && (
            <StatusPill tone="info">Nuevo</StatusPill>
          )}
        </span>
      ),
    },
    {
      key: "spent",
      header: "Total en productos",
      cell: (customer) => (
        <span className="font-semibold">
          {formatMoney(customer.totalSpent)}
        </span>
      ),
    },
    {
      key: "impact",
      header: "CO₂ evitado",
      cell: (customer) => (
        <span className="inline-flex items-center gap-1 text-co2-fg">
          <IconCo2Down size={16} />
          {customer.co2SavedKg.toLocaleString("es-AR")} kg
        </span>
      ),
    },
    {
      key: "last",
      header: "Último pedido",
      cell: (customer) => formatDate(customer.lastOrderAt),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Comunidad"
        title="Clientes"
        description="Conocé a las personas que eligen tu restaurante."
      />

      <StatGrid>
        <StatCard
          label="Clientes"
          value={customers.length}
          icon={<IconUsers />}
        />
        <StatCard
          label="Recurrentes"
          value={`${recurringShare}%`}
          hint={`${RECURRING_MIN_ORDERS}+ pedidos`}
          icon={<IconUsers />}
        />
        <StatCard
          label="Ticket promedio"
          value={formatMoney(Math.round(averageTicket))}
          icon={<IconReceipt />}
        />
        <StatCard
          label="CO₂ evitado"
          value={`${totalCo2.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg`}
          hint="Gracias a tus clientes"
          icon={<IconCo2Down />}
        />
      </StatGrid>

      <Toolbar>
        <SearchField
          label="Buscar clientes"
          placeholder="Buscar por nombre, email, teléfono o zona"
          value={query}
          onChange={setQuery}
        />
        <SelectFilter
          label="Filtrar clientes"
          value={segment}
          options={segmentOptions}
          onChange={setSegment}
        />
      </Toolbar>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowId={(customer) => customer.id}
        emptyMessage={
          ordersData.loading
            ? "Cargando clientes…"
            : (ordersData.error ??
              (customers.length === 0
                ? "Todavía no tenés clientes. Aparecen cuando te hacen su primer pedido."
                : "No encontramos clientes con esos filtros."))
        }
        footer={`${filtered.length} de ${customers.length} clientes`}
        mobileTitle={(customer) => (
          <EntityCell
            icon={getInitials(customer.name)}
            title={customer.name}
            subtitle={customer.email || customer.phone || "Sin contacto"}
          />
        )}
      />
    </div>
  );
}
