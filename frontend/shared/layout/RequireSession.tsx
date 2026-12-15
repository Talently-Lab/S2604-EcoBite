"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { homeForRole, routes, withNextParam } from "@/shared/config/routes";
import { useSessionStore } from "@/shared/stores";
import type { SessionUser, UserRole } from "@/shared/types/session";

type RequireSessionProps = {
  /** Roles allowed on the page. Anyone else is sent to their own home. */
  roles?: UserRole[];
  children: (user: SessionUser) => ReactNode;
};

export function RequireSession({ roles, children }: RequireSessionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const checked = useSessionStore((state) => state.checked);
  const user = useSessionStore((state) => state.user);
  const endedByUser = useSessionStore((state) => state.endedByUser);

  const roleAllowed =
    !user || !roles || roles.includes(user.role);

  useEffect(() => {
    if (!checked) return;
    if (!user) {
      router.replace(
        endedByUser
          ? routes.home
          : withNextParam(routes.login, `${pathname}${window.location.search}`),
      );
      return;
    }
    if (!roleAllowed) router.replace(homeForRole(user.role));
  }, [checked, user, endedByUser, roleAllowed, pathname, router]);

  if (!checked || !user || !roleAllowed) {
    return (
      <div
        className="flex min-h-[60vh] flex-1 items-center justify-center px-6"
        role="status"
        aria-live="polite"
      >
        <span className="flex items-center gap-3 text-body-small text-ink-3">
          <span
            aria-hidden="true"
            className="size-4 animate-spin rounded-full border-2 border-eco-700 border-t-transparent"
          />
          Cargando…
        </span>
      </div>
    );
  }

  return children(user);
}
