const moneyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});
const numberFormatter = new Intl.NumberFormat("es-AR");

/** `12500` → `$ 12.500` */
export function formatMoney(value: number) {
  return moneyFormatter.format(value);
}

/** `1260` → `1.260` */
export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}
