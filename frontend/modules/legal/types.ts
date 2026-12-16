import type { ReactNode } from "react";

/** One numbered section of a legal page. `id` is its anchor (`/terms#pedidos`). */
export type LegalSection = {
  id: string;
  title: string;
  body: ReactNode;
};
