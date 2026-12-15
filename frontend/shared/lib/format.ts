const moneyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat("es-AR");
const kgFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 1,
});

/** `12500` → `$ 12.500` */
export function formatMoney(value: number) {
  return moneyFormatter.format(value);
}

/** `1260` → `1.260` */
export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

/** `0.39` → `0,4` (kg with one decimal at most). */
export function formatKg(value: number) {
  return kgFormatter.format(value);
}

const listFormatter = new Intl.ListFormat("es-AR", {
  style: "long",
  type: "conjunction",
});

/** `["Palermo", "Recoleta", "Belgrano"]` → `Palermo, Recoleta y Belgrano` */
export function formatList(items: string[]) {
  return listFormatter.format(items);
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}
