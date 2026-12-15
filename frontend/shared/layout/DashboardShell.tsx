"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { routes } from "@/shared/config/routes";
import { getInitials } from "@/shared/lib/format";
import { logout } from "@/shared/services/sessionService";
import { IconClose, IconLeaf, IconLogout, IconMenu } from "@/shared/ui/icons";
import { Logo } from "@/shared/ui/Logo";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  /** Small counter next to the label (e.g. pending orders). */
  badge?: number;
};

export type DashboardNavGroup = {
  caption: string;
  items: DashboardNavItem[];
};

type DashboardShellProps = {
  workspace: string;
  navGroups: DashboardNavGroup[];
  profile: { name: string; role: string };
  /** Slot: extra controls on the right side of the top bar. */
  topbarActions?: ReactNode;
  children: ReactNode;
};

export function DashboardShell({
  workspace,
  navGroups,
  profile,
  topbarActions,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const allItems = navGroups.flatMap((group) => group.items);
  const current = allItems.find((item) => pathname.startsWith(item.href));

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  async function handleLogout() {
    closeMenu();
    await logout();
    router.replace(routes.home);
    toast("Cerraste sesión. ¡Hasta pronto!");
  }

  return (
    <>
      <div className="min-h-dvh bg-canvas lg:pl-64">
        {/* Mobile backdrop */}
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className={`fixed inset-0 z-30 bg-forest/40 transition-opacity lg:hidden ${
            isMenuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />

        <aside
          id="dashboard-sidebar"
          className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col bg-forest text-white transition-transform duration-300 lg:w-64 lg:translate-x-0 ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-4">
            <Link
              href={routes.home}
              aria-label="Ir al inicio de EcoBite"
              onClick={closeMenu}
            >
              <Logo tone="light" className="h-8 w-auto" />
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Cerrar menú"
              className="inline-flex size-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 lg:hidden"
            >
              <IconClose />
            </button>
          </div>

          <p className="mx-5 flex items-center gap-2 rounded-md bg-white/8 px-3 py-2 text-body-small text-white/85">
            <span aria-hidden="true" className="size-2 rounded-full bg-leaf" />
            {workspace}
          </p>

          <nav
            aria-label={workspace}
            className="mt-6 flex-1 overflow-y-auto px-3"
          >
            {navGroups.map((group) => (
              <div key={group.caption} className="mb-5">
                <p className="px-3 pb-2 text-footer tracking-[0.08em] text-white/50 uppercase">
                  {group.caption}
                </p>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const isActive = item === current;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-body-small font-medium transition-colors focus-visible:outline-2 focus-visible:outline-mint ${
                            isActive
                              ? "bg-white text-forest"
                              : "text-white/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <span
                            className={isActive ? "text-eco-700" : "text-mint"}
                          >
                            {item.icon}
                          </span>
                          <span className="flex-1">{item.label}</span>
                          {item.badge ? (
                            <span
                              className={`min-w-6 rounded-pill px-1.5 py-0.5 text-center text-footer ${
                                isActive
                                  ? "bg-terracotta text-white"
                                  : "bg-amber text-forest"
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mint text-body-small font-bold text-forest">
                {getInitials(profile.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body-small font-semibold">
                  {profile.name}
                </span>
                <span className="block text-footer font-normal text-white/60">
                  {profile.role}
                </span>
              </span>
            </div>
            <Link
              href={routes.home}
              onClick={closeMenu}
              className="mt-3 flex items-center gap-2 rounded-md px-2 py-2 text-body-small text-white/70 hover:bg-white/10 hover:text-white"
            >
              <IconLeaf size={18} />
              Volver a EcoBite
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-body-small text-white/70 hover:bg-white/10 hover:text-white"
            >
              <IconLogout size={18} />
              Cerrar sesión
            </button>
          </div>
        </aside>

        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line-soft bg-surface/90 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={isMenuOpen}
              aria-controls="dashboard-sidebar"
              className="-ml-2 inline-flex size-10 items-center justify-center rounded-md text-ink hover:bg-surface-alt lg:hidden"
            >
              <IconMenu />
            </button>
            <p className="min-w-0 flex-1 truncate text-body-small text-ink-3">
              <span className="max-sm:hidden">{workspace} / </span>
              <strong className="font-semibold text-ink">
                {current?.label ?? workspace}
              </strong>
            </p>
            {topbarActions}
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
