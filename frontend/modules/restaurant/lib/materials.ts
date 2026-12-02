import type { StatusTone } from "@/shared/ui/dashboard";
import type { EcoMaterial, MaterialStatus, MaterialType } from "../types";

export const materialTypes: MaterialType[] = [
  "Envase compostable",
  "Bolsa reciclada",
  "Cubiertos compostables",
  "Vaso compostable",
  "Reutilizable",
];

export function getMaterialStatus({
  stock,
  minStock,
}: EcoMaterial): MaterialStatus {
  if (stock <= 0) return "out";
  if (stock < minStock) return "low";

  return "available";
}

export const materialStatusConfig: Record<
  MaterialStatus,
  { label: string; tone: StatusTone }
> = {
  available: { label: "Disponible", tone: "success" },
  low: { label: "Stock bajo", tone: "warning" },
  out: { label: "Agotado", tone: "danger" },
};
