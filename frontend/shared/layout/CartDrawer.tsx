"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import Link from "next/link";
import { routes } from "@/shared/config/routes";
import { groupCartLines } from "@/shared/lib/cart";
import { linesSubtotal } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import {
  closedIssue,
  closedLabel,
  isRemovalIssue,
  UNAVAILABLE_LINE_LABEL,
  useUnavailableLines,
} from "@/shared/lib/useUnavailableLines";
import { useCartStore, useSessionStore } from "@/shared/stores";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { IconClock, IconClose, IconDash, IconPlus, IconTrash } from "@/shared/ui/icons";

const stepperButton =
  "inline-flex size-8 items-center justify-center rounded-md border border-line-soft text-ink-2 transition-colors hover:border-eco-700 hover:text-eco-700 focus-visible:shadow-focus focus-visible:outline-none";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Cart opened from the header: a drawer that slides in from the right.
 * Lines of several restaurants can live together.
 * Only for signed-in users: the cart requires a session.
 */
export function CartDrawer() {
  const hasSession = useSessionStore((state) => state.user !== null);
  const isOpen = useCartStore((state) => state.isOpen);
  const lines = useCartStore((state) => state.lines);
  const close = useCartStore((state) => state.close);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const issues = useUnavailableLines(lines);
  const groups = groupCartLines(lines);
  const subtotal = linesSubtotal(lines);
  const visible = hasSession && isOpen;

  // Focus moves into the drawer on open and goes back to the trigger on close.
  // The page behind doesn't scroll while the drawer is open.
  useEffect(() => {
    if (!visible) return;
    const trigger = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      root.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [visible]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;

    const focusable = [
      ...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    ];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !panelRef.current.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!hasSession) return null;

  return (
    <div
      // Visibility switches on at once (so focus can move in) and off after the slide-out.
      className={`fixed inset-0 z-50 ${visible ? "visible" : "invisible transition-[visibility] duration-300 motion-reduce:duration-0"}`}
      inert={!visible}
    >
      <div
        aria-hidden="true"
        onClick={close}
        className={`absolute inset-0 bg-forest/40 backdrop-blur-[2px] transition-opacity duration-300 motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={groups.length > 1 ? descriptionId : undefined}
        onKeyDown={handleKeyDown}
        className={`absolute inset-y-0 right-0 flex h-dvh w-full flex-col bg-surface text-ink shadow-md transition-transform duration-300 ease-out motion-reduce:transition-none sm:max-w-110 ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line-soft px-5 py-4 sm:px-6">
          <div>
            <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
              Tu próximo pedido
            </p>
            <h2 id={titleId} className="text-title-3 text-forest">
              Tu carrito
            </h2>
            {groups.length > 1 && (
              <p id={descriptionId} className="mt-0.5 text-body-small text-ink-2">
                Tenés productos de {groups.length} restaurantes: cada uno llega
                por separado.
              </p>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={close}
            aria-label="Cerrar"
            className="-mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-surface-alt focus-visible:shadow-focus focus-visible:outline-none"
          >
            <IconClose />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {lines.length === 0 ? (
            <p className="py-6 text-center text-body text-ink-2">
              Todavía no agregaste nada rico.
              <br />
              ¡Elegí algo del menú!
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {groups.map((group) => {
                const closed = closedIssue(group.lines, issues);
                return (
                  <section key={group.restaurantId} aria-label={group.restaurantName}>
                    <h3 className="text-label text-forest">{group.restaurantName}</h3>
                    {closed && (
                      <p className="mt-1 flex items-center gap-1.5 text-footer text-warn-fg">
                        <IconClock size={14} className="shrink-0" />
                        {closedLabel(closed.opensAt)}
                      </p>
                    )}
                    <ul className={`mt-2 divide-y divide-line-soft rounded-md border ${closed ? "border-amber/40" : "border-line-soft"}`}>
                      {group.lines.map((line) => {
                        const isUnavailable = isRemovalIssue(issues.get(line.productId));
                        return (
                          <li key={line.productId} className="flex flex-col gap-2 px-3 py-3">
                            <div className="flex items-start justify-between gap-3">
                              <span className="min-w-0">
                                <span className={`block text-body-small font-semibold ${isUnavailable ? "text-danger" : "text-ink"}`}>{line.name}</span>
                                <span className="block text-footer font-normal text-ink-3">{formatMoney(line.unitPrice)} c/u</span>
                                {isUnavailable && (
                                  <span className="block text-footer text-danger">{UNAVAILABLE_LINE_LABEL}</span>
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeItem(line.productId)}
                                aria-label={`Eliminar ${line.name} del carrito`}
                                title="Eliminar"
                                className="-mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-danger-bg hover:text-danger focus-visible:shadow-focus focus-visible:outline-none"
                              >
                                <IconTrash size={16} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <span className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  className={stepperButton}
                                  onClick={() => setQuantity(line.productId, line.quantity - 1)}
                                  aria-label={`Quitar una unidad de ${line.name}`}
                                >
                                  <IconDash size={16} />
                                </button>
                                <span className="w-6 text-center text-body-small font-semibold" aria-label={`${line.quantity} unidades`}>
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  className={stepperButton}
                                  onClick={() => setQuantity(line.productId, line.quantity + 1)}
                                  aria-label={`Agregar una unidad de ${line.name}`}
                                >
                                  <IconPlus size={16} />
                                </button>
                              </span>
                              <span className="text-body-small font-semibold text-ink">
                                {formatMoney(line.unitPrice * line.quantity)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        <footer className="border-t border-line-soft bg-sage px-5 py-4 sm:px-6">
          {lines.length > 0 ? (
            <div className="flex flex-col gap-3">
              <p className="flex items-baseline justify-between text-body-small text-ink-2">
                <span>Subtotal (sin envío)</span>
                <strong className="font-display text-title-3 text-ink">{formatMoney(subtotal)}</strong>
              </p>
              {issues.size > 0 && (
                <p className="text-footer font-normal text-ink-2">
                  Hay productos que no se pueden pedir ahora. Revisá los marcados
                  antes de confirmar.
                </p>
              )}
              <Link href={routes.checkout} onClick={close} className={`${buttonStyles.primary} w-full`}>
                Continuar con mi pedido →
              </Link>
            </div>
          ) : (
            <Link href={routes.explore} onClick={close} className={`${buttonStyles.primary} w-full`}>
              Explorar restaurantes ↗
            </Link>
          )}
        </footer>
      </div>
    </div>
  );
}
