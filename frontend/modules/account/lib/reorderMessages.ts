import type {
  ClosedRestaurant,
  ReorderPlan,
} from "../services/accountService";

/** Why a purchase can't be ordered again now: all its restaurants are closed. */
export function closedReorderMessage(closed: ClosedRestaurant[]): string {
  if (closed.length > 1)
    return "Estos locales están cerrados ahora. Podés pedir de nuevo cuando abran.";
  return closed[0].opensAt
    ? `Este local está cerrado ahora. Podés pedir de nuevo desde las ${closed[0].opensAt}.`
    : "Este local no tiene horario para hoy. Podés pedir de nuevo cuando abra.";
}

/** Toast shown after "Pedir de nuevo" filled the cart, saying what was left out. */
export function reorderFilledMessage({ closed, unavailable }: ReorderPlan): {
  kind: "success" | "warning";
  text: string;
} {
  if (closed.length === 0 && unavailable === 0)
    return { kind: "success", text: "Armamos tu carrito con el mismo pedido" };

  const parts: string[] = [];
  if (closed.length === 1)
    parts.push(
      closed[0].opensAt
        ? `Armamos tu carrito sin los productos de ${closed[0].restaurantName}: está cerrado ahora y abre a las ${closed[0].opensAt}.`
        : `Armamos tu carrito sin los productos de ${closed[0].restaurantName}: no tiene horario para hoy.`,
    );
  else if (closed.length > 1)
    parts.push(
      "Armamos tu carrito sin los productos de los locales que están cerrados ahora.",
    );
  else parts.push("Armamos tu carrito.");
  if (unavailable > 0) parts.push("Algunos productos ya no están disponibles.");

  return { kind: "warning", text: parts.join(" ") };
}
