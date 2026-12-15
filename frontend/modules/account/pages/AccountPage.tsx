"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  accountTabRoute,
  routes,
  type AccountTab,
} from "@/shared/config/routes";
import { RequireSession } from "@/shared/layout/RequireSession";
import { formatCo2 } from "@/shared/lib/delivery";
import { formatNumber } from "@/shared/lib/format";
import { groupOrders, summarizeImpact } from "@/shared/lib/orders";
import { useCartStore } from "@/shared/stores";
import type { Order } from "@/shared/types/order";
import type { SessionUser } from "@/shared/types/session";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { ConfirmDialog, StatCard } from "@/shared/ui/dashboard";
import { IconCo2Down, IconCompostBox, IconReceipt } from "@/shared/ui/icons";
import { Pagination, scrollToListTop } from "@/shared/ui/Pagination";
import { OrderGroupCard } from "../components/OrderGroupCard";
import { OrderGroupDialog } from "../components/OrderGroupDialog";
import { AccountTabs } from "../components/AccountTabs";
import { ProfileSettings } from "../components/ProfileSettings";
import {
  closedReorderMessage,
  reorderFilledMessage,
} from "../lib/reorderMessages";
import {
  buildReorderLines,
  cancelOrder,
  useCustomerOrders,
  type ReorderPlan,
} from "../services/accountService";

export function AccountPage() {
  return (
    <RequireSession roles={["usuario"]}>
      {(user) => (
        <Suspense fallback={null}>
          <Account user={user} />
        </Suspense>
      )}
    </RequireSession>
  );
}

const PURCHASES_PER_PAGE = 5;

const parseTab = (value: string | null): AccountTab =>
  value === "settings" ? "settings" : "orders";

function Account({ user }: { user: SessionUser }) {
  const { data, loading, error, reload } = useCustomerOrders(user);
  const orders = useMemo(() => data ?? [], [data]);
  const [reordering, setReordering] = useState(false);
  const cartLines = useCartStore((state) => state.lines);
  const replaceCart = useCartStore((state) => state.replaceLines);
  const openCart = useCartStore((state) => state.open);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<AccountTab>(() =>
    parseTab(searchParams.get("tab")),
  );

  const [detailGroupId, setDetailGroupId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [pendingReorder, setPendingReorder] = useState<ReorderPlan | null>(
    null,
  );

  const groups = useMemo(() => groupOrders(orders), [orders]);
  const [requestedPage, setRequestedPage] = useState(1);
  const historyRef = useRef<HTMLUListElement>(null);
  const totalPages = Math.max(1, Math.ceil(groups.length / PURCHASES_PER_PAGE));
  // Clamped while rendering: if the list shrinks, the last page with purchases is shown.
  const currentPage = Math.min(requestedPage, totalPages);
  const visibleGroups = groups.slice(
    (currentPage - 1) * PURCHASES_PER_PAGE,
    currentPage * PURCHASES_PER_PAGE,
  );
  const impact = useMemo(() => summarizeImpact(orders), [orders]);
  const detailGroup =
    groups.find((group) => group.groupId === detailGroupId) ?? null;
  const firstName = user.name.split(/\s+/)[0];

  function fillCart(plan: ReorderPlan) {
    replaceCart(plan.lines);
    setPendingReorder(null);
    openCart();
    const message = reorderFilledMessage(plan);
    if (message.kind === "warning") toast.warning(message.text);
    else toast.success(message.text);
  }

  async function reorder(purchaseOrders: Order[]) {
    if (reordering) return;
    setReordering(true);
    let result: ReorderPlan;
    try {
      result = await buildReorderLines(purchaseOrders);
    } catch {
      toast.error("No pudimos revisar los productos. Probá de nuevo en un rato.");
      return;
    } finally {
      setReordering(false);
    }
    // Nothing can be added: the cart stays as it is.
    if (result.lines.length === 0) {
      toast.error(
        result.closed.length > 0
          ? closedReorderMessage(result.closed)
          : "Esos productos ya no están disponibles",
      );
      return;
    }
    // Ask before replacing a cart that already has products.
    if (cartLines.length > 0) setPendingReorder(result);
    else fillCart(result);
  }

  async function confirmCancel() {
    if (!cancelling) return;
    const result = await cancelOrder(cancelling);
    if (result.success) {
      toast.success(`Pedido #${cancelling.id} cancelado`);
      reload();
    } else toast.error(result.error);
    setCancelling(null);
  }

  function goToPage(page: number) {
    setRequestedPage(page);
    scrollToListTop(historyRef.current);
  }

  function changeTab(next: AccountTab) {
    setTab(next);
    router.replace(accountTabRoute(next), { scroll: false });
  }

  const ordersPanel = (
    <div className="flex flex-col gap-5">
      <p className="text-body-small text-ink-2">
        Tus compras, de la más reciente a la más antigua. Podés ver el detalle,
        cancelar un pedido pendiente o pedir de nuevo.
      </p>
      {loading ? (
        <div
          aria-hidden="true"
          className="h-40 animate-pulse rounded-lg bg-eco-100/60"
        />
      ) : error ? (
        <p
          role="alert"
          className="rounded-lg border border-line-soft bg-surface px-4 py-10 text-center text-body-small text-ink-2"
        >
          {error}
        </p>
      ) : groups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line-soft px-4 py-12 text-center">
          <p className="text-body text-ink-2">Todavía no tenés pedidos.</p>
          <Link
            href={routes.explore}
            className={`${buttonStyles.primary} mt-4`}
          >
            Encontrá algo rico para empezar
          </Link>
        </div>
      ) : (
        <div>
          <ul ref={historyRef} className="flex scroll-mt-28 flex-col gap-4">
            {visibleGroups.map((group) => (
              <li key={group.groupId}>
                <OrderGroupCard
                  group={group}
                  onDetail={() => setDetailGroupId(group.groupId)}
                  onReorder={() => void reorder(group.orders)}
                />
              </li>
            ))}
          </ul>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
            label="Paginación de mis pedidos"
            className="mt-8"
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-295 flex-col gap-12 px-6 py-10">
      <section className="flex items-center justify-between gap-6 rounded-[18px] bg-forest px-6 py-8 text-white sm:px-10">
        <div>
          <p className="text-footer tracking-[0.08em] text-mint uppercase">
            Tu espacio EcoBite
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] font-bold">
            Hola, {firstName}
          </h1>
          <p className="mt-2 max-w-120 text-body text-mint-pale/80">
            Acá encontrás tus pedidos y todo el impacto que estás creando.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="hidden size-20 items-center justify-center rounded-full bg-white/10 text-mint sm:flex"
        >
          <IconCo2Down size={40} />
        </span>
      </section>

      <section aria-labelledby="impact-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
              Tu impacto acumulado
            </p>
            <h2
              id="impact-title"
              className="mt-1 font-display text-title-2 text-forest"
            >
              Cada elección cuenta.
            </h2>
          </div>
          <Link
            href={routes.explore}
            className="text-label text-terracotta hover:text-terracotta-700"
          >
            Hacer otro pedido ↗
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:gap-4">
          <StatCard
            label="CO₂ evitado estimado"
            value={loading ? "—" : formatCo2(impact.co2SavedKg)}
            icon={<IconCo2Down />}
          />
          <StatCard
            label="Envases sustentables"
            value={loading ? "—" : formatNumber(impact.packages)}
            icon={<IconCompostBox />}
          />
          <StatCard
            label="Pedidos realizados"
            value={loading ? "—" : formatNumber(impact.orders)}
            icon={<IconReceipt />}
          />
        </div>
        <p className="text-footer font-normal text-ink-3">
          Estimado según la distancia y el tipo de entrega de cada pedido. No
          cuenta los pedidos cancelados.
        </p>
      </section>

      <AccountTabs
        label="Mi cuenta"
        active={tab}
        onChange={changeTab}
        tabs={[
          { id: "orders", label: "Mis pedidos", panel: ordersPanel },
          {
            id: "settings",
            label: "Configuración",
            panel: <ProfileSettings user={user} />,
          },
        ]}
      />

      <OrderGroupDialog
        group={detailGroup}
        onClose={() => setDetailGroupId(null)}
        onCancel={(order) => {
          setDetailGroupId(null);
          setCancelling(order);
        }}
      />

      <ConfirmDialog
        open={cancelling !== null}
        title={`¿Cancelar el pedido #${cancelling?.id ?? ""}?`}
        description={`Le avisamos a ${cancelling?.restaurantName ?? "el restaurante"} que no lo prepare. Esta acción no se puede deshacer.`}
        confirmText="Sí, cancelar pedido"
        onConfirm={confirmCancel}
        onCancel={() => setCancelling(null)}
      />

      <ConfirmDialog
        open={pendingReorder !== null}
        title="¿Reemplazar tu carrito?"
        description="Ya tenés productos en el carrito. Si seguís, los reemplazamos por los de este pedido."
        confirmText="Sí, reemplazar"
        onConfirm={() => pendingReorder && fillCart(pendingReorder)}
        onCancel={() => setPendingReorder(null)}
      />
    </div>
  );
}
