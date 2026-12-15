import type { PackagingType } from "@/shared/types/dish";

export const packagingLabels: Record<PackagingType, string> = {
  biodegradable: "Envase biodegradable",
  compostable: "Envase compostable",
  reutilizable: "Envase reutilizable",
  contenedor_bagazo: "Contenedor de bagazo",
  caja_biodegradable: "Caja biodegradable",
  envoltorio_compostable: "Envoltorio compostable",
  bowl_biodegradable: "Bowl biodegradable",
  vaso_biodegradable: "Vaso biodegradable",
};

/** Types the restaurant portal mock offers when creating a dish. */
export const packagingTypes: PackagingType[] = [
  "contenedor_bagazo",
  "caja_biodegradable",
  "envoltorio_compostable",
  "bowl_biodegradable",
  "vaso_biodegradable",
];
