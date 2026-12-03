import type { PackagingType } from "@/shared/types/dish";

export const packagingLabels: Record<PackagingType, string> = {
  contenedor_bagazo: "Contenedor de bagazo",
  caja_biodegradable: "Caja biodegradable",
  envoltorio_compostable: "Envoltorio compostable",
  bowl_biodegradable: "Bowl biodegradable",
  vaso_biodegradable: "Vaso biodegradable",
};

export const packagingTypes = Object.keys(packagingLabels) as PackagingType[];
