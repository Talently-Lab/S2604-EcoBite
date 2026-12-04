import type { ReactNode } from "react";
import { CartDrawer } from "./CartDrawer";
import { SharedStoresHydrator } from "./SharedStoresHydrator";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Shell for public pages: header + content + footer, plus the cart */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SharedStoresHydrator />
      <SiteHeader />
      <main className="grow">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </>
  );
}
