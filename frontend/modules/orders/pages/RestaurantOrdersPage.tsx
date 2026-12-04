"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatMoney } from "@/shared/lib/format";
import {
  ConfirmDialog,
  DataTable,
  PageHeader,
  RowActionButton,
  SearchField,
  SelectFilter,
  StatCard,
  StatGrid,
  Toolbar,
  dashboardButton,
  type Column,
} from "@/shared/ui/dashboard";
import { transportOptions } from "@/shared/lib/delivery";
import { formatOrderDate, orderStatusLabels } from "@/shared/lib/orders";
import { MOCK_PORTAL_RESTAURANT_ID } from "@/shared/mocks/restaurants";
import { useOrdersStore } from "@/shared/stores";
import type { Order, OrderStatus } from "@/shared/types/order";
import { IconCargoBike, IconCheck, IconClock, IconEye, IconReceipt } from "@/shared/ui/icons";
import { OrderStatusBadge } from "@/shared/ui/OrderStatusBadge";
import { OrderDetailDialog } from "../components/OrderDetailDialog";
import { getNextStatus, nextStepLabels } from "../lib/orders";

type StatusFilter = OrderStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  ...(Object.entries(orderStatusLabels) as [OrderStatus, string][]).map(([value, label]) => ({ value, label })),
];

export function RestaurantOrdersPage() {
  const allOrders = useOrdersStore((state) => state.orders);
  const setOrderStatus = useOrdersStore((state) => state.setStatus);
  // Only the orders of the logged-in restaurant (simulated), newest first.
  const orders = useMemo(
    () =>
      allOrders
        .filter((order) => order.restaurantId === MOCK_PORTAL_RESTAURANT_ID)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [allOrders],
  );
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const detailOrder = orders.find((order) => order.id === detailId) ?? null;

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return orders.filter(
      (order) =>
        (status === "all" || order.status === status) &&
        `${order.id} ${order.customerName}`.toLowerCase().includes(search),
    );
  }, [orders, query, status]);

  const countBy = (value: OrderStatus) => orders.filter((order) => order.status === value).length;

  function updateStatus(id: string, newStatus: OrderStatus) {
    setOrderStatus(id, newStatus);
  }

  function advance(order: Order) {
    const next = getNextStatus(order.status);
    if (!next) return;
    updateStatus(order.id, next);
    toast.success(`Pedido #${order.id}: ${orderStatusLabels[next].toLowerCase()}`);
  }

  function confirmCancel() {
    if (!cancellingId) return;
    updateStatus(cancellingId, "cancelled");
    toast.success(`Pedido #${cancellingId} cancelado`);
    setCancellingId(null);
  }

  const columns: Column<Order>[] = [
    {
      key: "id",
      header: "Pedido",
      hideOnMobile: true,
      cell: (order) => (
        <span>
          <span className="block font-semibold text-ink">#{order.id}</span>
          <span suppressHydrationWarning className="block whitespace-nowrap text-footer font-normal text-ink-3">
            {formatOrderDate(order.createdAt)}
          </span>
        </span>
      ),
    },
    { key: "customer", header: "Cliente", cell: (order) => order.customerName },
    {
      key: "items",
      header: "Productos",
      cell: (order) => {
        const units = order.items.reduce((sum, item) => sum + item.quantity, 0);
        return <span className="whitespace-nowrap">{`${units} ${units === 1 ? "producto" : "productos"}`}</span>;
      },
    },
    {
      key: "delivery",
      header: "Entrega",
      cell: (order) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-ink-2">
          <IconCargoBike size={16} />
          {transportOptions[order.transport].label}
        </span>
      ),
    },
    { key: "status", header: "Estado", cell: (order) => <OrderStatusBadge status={order.status} /> },
    {
      key: "total",
      header: "Total",
      align: "right",
      cell: (order) => <span className="font-semibold">{formatMoney(order.total)}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operaciones"
        title="Pedidos"
        description="Aceptá los pedidos entrantes y actualizá su estado a medida que avanzan."
      />

      <StatGrid>
        <StatCard
          label="Pendientes"
          value={countBy("pending")}
          hint="Esperan tu confirmación"
          icon={<IconClock />}
          emphasis={countBy("pending") > 0 ? "warning" : "default"}
        />
        <StatCard label="En preparación" value={countBy("preparing")} icon={<IconReceipt />} />
        <StatCard label="Listos" value={countBy("ready")} hint="Esperan al repartidor" icon={<IconCargoBike />} />
        <StatCard label="Entregados" value={countBy("delivered")} icon={<IconCheck />} />
      </StatGrid>

      <Toolbar>
        <SearchField
          label="Buscar pedidos"
          placeholder="Buscar por número o cliente"
          value={query}
          onChange={setQuery}
        />
        <SelectFilter label="Filtrar por estado" value={status} options={statusOptions} onChange={setStatus} />
      </Toolbar>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowId={(order) => order.id}
        emptyMessage="No encontramos pedidos con esos filtros."
        footer={`${filtered.length} de ${orders.length} pedidos`}
        mobileTitle={(order) => (
          <span>
            <span className="block font-semibold text-ink">#{order.id}</span>
            <span suppressHydrationWarning className="block whitespace-nowrap text-footer font-normal text-ink-3">
              {formatOrderDate(order.createdAt)}
            </span>
          </span>
        )}
        actions={(order) => {
          const stepLabel = nextStepLabels[order.status];
          return (
            <>
              {stepLabel && (
                <button
                  type="button"
                  onClick={() => advance(order)}
                  className={`${dashboardButton.primary} h-9 px-3 max-lg:hidden`}
                >
                  {stepLabel}
                </button>
              )}
              <RowActionButton
                icon={<IconEye size={18} />}
                label={`Ver detalle del pedido #${order.id}`}
                title="Ver detalle"
                onClick={() => setDetailId(order.id)}
              />
            </>
          );
        }}
      />

      <OrderDetailDialog
        order={detailOrder}
        onClose={() => setDetailId(null)}
        onAdvance={advance}
        onCancel={(order) => {
          setDetailId(null);
          setCancellingId(order.id);
        }}
      />

      <ConfirmDialog
        open={cancellingId !== null}
        title={`¿Cancelar el pedido #${cancellingId ?? ""}?`}
        description="Le avisaremos al cliente que el pedido no podrá prepararse. Esta acción no se puede deshacer."
        confirmText="Sí, cancelar pedido"
        onConfirm={confirmCancel}
        onCancel={() => setCancellingId(null)}
      />
    </div>
  );
}
