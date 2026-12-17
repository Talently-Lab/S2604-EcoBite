"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { homeForRole, routes } from "@/shared/config/routes";
import { logout } from "@/shared/services/sessionService";
import {
  selectCartCount,
  useCartStore,
  useSessionStore,
} from "@/shared/stores";
import { buttonBase, buttonStyles } from "@/shared/ui/buttonStyles";
import {
  IconClose,
  IconCompostBox,
  IconLogout,
  IconMenu,
  IconUser,
} from "@/shared/ui/icons";
import { Logo } from "@/shared/ui/Logo";

const isRestaurantsPath = (pathname: string) =>
  pathname === routes.explore || pathname.startsWith(`${routes.restaurants}/`);

const accountActiveDesktop = `${buttonBase} bg-forest/10 text-forest`;

/** Compact sizing for the desktop header buttons, overriding the base padding and type. */
const navCompact = "gap-1.5! rounded-[11px]! px-3.5! py-2! text-body-small! font-semibold!";
const accountActiveMobile = `${buttonBase} bg-terracotta-700 text-white active:bg-terracotta-800`;

const isAccountPath = (pathname: string) =>
  pathname === routes.account || pathname.startsWith(`${routes.account}/`);

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  const pathname = usePathname();
  const onRestaurants = isRestaurantsPath(pathname);
  const onAccount = isAccountPath(pathname);

  const user = useSessionStore((state) => state.user);
  const sessionHydrated = useSessionStore((state) => state.checked);
  const cartCount = useCartStore(selectCartCount);
  const openCart = useCartStore((state) => state.open);

  // Customers go to their account; restaurants and admins to their panel.
  const isCustomer = user?.role === "usuario";
  const accountHref = user ? homeForRole(user.role) : routes.account;
  const accountLabel = isCustomer ? "Mi cuenta" : "Mi panel";

  async function handleLogout() {
    close();
    await logout();
    toast("Cerraste sesión. ¡Hasta pronto!");
  }

  const cartButton =
    sessionHydrated && isCustomer ? (
      <button
        type="button"
        onClick={() => {
          close();
          openCart();
        }}
        aria-label={`Abrir carrito (${cartCount} ${cartCount === 1 ? "producto" : "productos"})`}
        className="relative inline-flex items-center gap-2 rounded-[11px] border-[1.5px] border-forest/25 px-3 py-1.5 text-body-small font-semibold text-forest transition-colors hover:border-forest hover:bg-forest/5 active:bg-forest/10 focus-visible:shadow-focus focus-visible:outline-none"
      >
        <IconCompostBox size={18} />
        <span className="max-sm:sr-only">Mi pedido</span>
        <span
          aria-hidden="true"
          className={`min-w-6 rounded-pill px-1.5 py-0.5 text-center text-footer ${cartCount > 0 ? "bg-terracotta text-white" : "bg-surface-alt text-ink-3"}`}
        >
          {cartCount}
        </span>
      </button>
    ) : null;

  const desktopSession = !sessionHydrated ? (
    <span aria-hidden="true" className="w-48" />
  ) : user ? (
    <>
      <Link
        href={accountHref}
        aria-current={onAccount ? "page" : undefined}
        className={`${onAccount ? accountActiveDesktop : buttonStyles.quiet} ${navCompact}`}
      >
        <IconUser size={16} /> {accountLabel}
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className={`${buttonStyles.quiet} ${navCompact}`}
      >
        <IconLogout size={16} /> Salir
      </button>
    </>
  ) : (
    <>
      <Link href={routes.login} className={`${buttonStyles.quiet} ${navCompact}`}>
        Iniciar sesión
      </Link>
      <Link
        href={routes.register}
        className={`${buttonStyles.primary} ${navCompact}`}
      >
        Registrarme
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line-soft/70 bg-cream/90 backdrop-blur-md">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex h-19.5 max-w-310 items-center gap-6 px-6 xl:gap-10"
      >
        <div className="flex items-center gap-8 xl:gap-10">
          <Link
            href={routes.home}
            aria-label="EcoBite, inicio"
            onClick={close}
            className="shrink-0"
          >
            <Logo className="h-8 w-auto" />
          </Link>

          <ul className="hidden items-center gap-8 lg:flex">
            <li>
              <Link
                href={routes.explore}
                aria-current={onRestaurants ? "page" : undefined}
                className={`relative inline-flex rounded-md px-1 py-2 text-body-small font-semibold transition-colors focus-visible:shadow-focus focus-visible:outline-none ${
                  onRestaurants
                    ? "text-forest after:absolute after:inset-x-1 after:-bottom-0.5 after:h-0.5 after:rounded-pill after:bg-terracotta after:content-['']"
                    : "text-ink-2 hover:text-terracotta"
                }`}
              >
                Restaurantes
              </Link>
            </li>
          </ul>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {cartButton}
          <div className="hidden items-center gap-2 lg:flex">
            {desktopSession}
          </div>
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="rounded-md p-2 text-forest transition-colors hover:bg-forest/5 active:bg-forest/10 focus-visible:outline-none focus-visible:shadow-focus lg:hidden"
          >
            {isOpen ? <IconClose size={24} /> : <IconMenu size={24} />}
          </button>
        </div>
      </nav>

      {isOpen && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-line-soft bg-cream px-6 pb-6 shadow-md lg:hidden"
        >
          <ul className="flex flex-col">
            <li>
              <Link
                href={routes.explore}
                onClick={close}
                aria-current={onRestaurants ? "page" : undefined}
                className={`block border-b border-line-soft py-3.5 font-semibold transition-colors focus-visible:shadow-focus focus-visible:outline-none ${
                  onRestaurants
                    ? "text-terracotta"
                    : "text-forest hover:text-terracotta"
                }`}
              >
                Restaurantes
              </Link>
            </li>
          </ul>
          {sessionHydrated && (
            <div className="mt-5 grid gap-3">
              {user ? (
                <>
                  <Link
                    href={accountHref}
                    onClick={close}
                    aria-current={onAccount ? "page" : undefined}
                    className={
                      onAccount ? accountActiveMobile : buttonStyles.primary
                    }
                  >
                    <IconUser size={18} /> {accountLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={buttonStyles.outline}
                  >
                    <IconLogout size={18} /> Salir
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href={routes.login}
                    onClick={close}
                    className={buttonStyles.outline}
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    href={routes.register}
                    onClick={close}
                    className={buttonStyles.primary}
                  >
                    Registrarme
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
