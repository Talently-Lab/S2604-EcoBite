import { SiteLayout } from "@/shared/layout/SiteLayout";
import { EmptyBowlIllustration } from "@/shared/ui/illustrations/EmptyBowlIllustration";
import { NotFoundActions } from "./NotFoundActions";

export function NotFoundPage() {
  return (
    <SiteLayout>
      <section className="flex min-h-[calc(100svh-78px)] flex-col items-center justify-center px-6 py-16 text-center">
        <EmptyBowlIllustration className="w-full max-w-90" />
        <h1 className="mt-10 font-display text-title-1 text-forest">
          Página no encontrada
        </h1>
        <p className="mt-3 max-w-md text-body-large text-ink-2">
          La página que buscás no existe o cambió de lugar.
        </p>
        <NotFoundActions />
      </section>
    </SiteLayout>
  );
}
