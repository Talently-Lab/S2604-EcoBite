"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes, withNextParam } from "@/shared/config/routes";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { useSessionStore } from "@/shared/stores";
import type { SessionUser } from "@/shared/types/session";

export function RequireSession({
  children,
}: {
  children: (user: SessionUser) => ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = usePersistHydrated(useSessionStore);
  const user = useSessionStore((state) => state.user);
  const endedByUser = useSessionStore((state) => state.endedByUser);

  useEffect(() => {
    if (!hydrated || user) return;
    router.replace(
      endedByUser
        ? routes.home
        : withNextParam(routes.login, `${pathname}${window.location.search}`),
    );
  }, [hydrated, user, endedByUser, pathname, router]);

  if (!hydrated || !user) {
    return (
      <div
        className="flex min-h-[60vh] items-center justify-center px-6"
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
