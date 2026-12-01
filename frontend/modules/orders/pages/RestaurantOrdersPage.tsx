"use client";

import { useMemo, useState } from "react";
import { formatMoney } from "@/shared/lib/format";
import {
  ConfirmDialog,
  DataTable,
  PageHeader,
  SearchField,
  SelectFilter,
  StatCard,
  StatGrid,
  Toolbar,
  dashboardButton,
  useToast,
  type Column,
} from "@/shared/ui/dashboard";
import { IconCargoBike, IconCheck, IconClock, IconEye, IconReceipt, IconStorefront } from "@/shared/ui/icons";
import { OrderDetailDialog } from "../components/OrderDetailDialog";
import { OrderStatusBadge, type OrderStatus } from "../components/OrderStatusBadge";
import {
  formatOrderDate,
  getNextStatus,
  getOrderTotal,
  nextStepLabels,
  orderStatusLabels,
} from "../lib/orders";
import { useRestaurantOrders } from "../lib/ordersStore";
import type { Order } from "../types";

type StatusFilter = OrderStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  ...(Object.entries(orderStatusLabels) as [OrderStatus, string][]).map(([value, label]) => ({ value, label })),
];

export function RestaurantOrdersPage() {
  const [orders, setOrders] = useRestaurantOrders();
  const showToast = useToast();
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
    setOrders((previous) => previous.map((order) => (order.id === id ? { ...order, status: newStatus } : order)));
  }

  function advance(order: Order) {
    const next = getNextStatus(order.status);
    if (!next) return;
    updateStatus(order.id, next);
    showToast(`Pedido #${order.id}: ${orderStatusLabels[next].toLowerCase()}`);
  }

  function confirmCancel() {
    if (!cancellingId) return;
    updateStatus(cancellingId, "cancelled");
    showToast(`Pedido #${cancellingId} cancelado`);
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
        <span className="inline-flex items-center gap-1.5 text-ink-2">
          {order.deliveryMethod === "bike" ? <IconCargoBike size={16} /> : <IconStorefront size={16} />}
          {order.deliveryMethod === "bike" ? "Bicicleta" : "Retiro"}
        </span>
      ),
    },
    { key: "status", header: "Estado", cell: (order) => <OrderStatusBadge status={order.status} /> },
    {
      key: "total",
      header: "Total",
      align: "right",
      cell: (order) => <span className="font-semibold">{formatMoney(getOrderTotal(order))}</span>,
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
        <StatCard label="Listos" value={countBy("ready")} hint="Para retirar o enviar" icon={<IconCargoBike />} />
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
              <button
                type="button"
                onClick={() => setDetailId(order.id)}
                aria-label={`Ver detalle del pedido #${order.id}`}
                title="Ver detalle"
                className={dashboardButton.icon}
              >
                <IconEye size={18} />
              </button>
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
