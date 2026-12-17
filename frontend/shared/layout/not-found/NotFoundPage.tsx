import { SiteLayout } from "@/shared/layout/SiteLayout";
import { CornerDecor } from "@/shared/ui/CornerDecor";
import { EmptyBowlIllustration } from "@/shared/ui/illustrations/EmptyBowlIllustration";
import { NotFoundActions } from "./NotFoundActions";

export function NotFoundPage() {
  return (
    <SiteLayout>
      <section className="relative flex min-h-[calc(100svh-78px)] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
        <CornerDecor className="hidden sm:block" />
        <EmptyBowlIllustration className="relative w-full max-w-90" />
        <h1 className="relative mt-10 font-display text-title-1 text-forest">
          Página no encontrada
        </h1>
        <p className="relative mt-3 max-w-md text-body-large text-ink-2">
          La página que buscás no existe o cambió de lugar.
        </p>
        <NotFoundActions />
      </section>
    </SiteLayout>
  );
}
