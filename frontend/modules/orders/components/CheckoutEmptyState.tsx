import Link from "next/link";
import { routes } from "@/shared/config/routes";
import { buttonStyles } from "@/shared/ui/buttonStyles";

export function CheckoutEmptyState() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-120 flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-title-2 text-forest">
        Tu carrito está vacío
      </h1>
      <p className="text-body text-ink-2">
        Elegí algo rico de los restaurantes EcoBite para empezar tu pedido.
      </p>
      <Link href={routes.explore} className={`${buttonStyles.primary} mt-3`}>
        Explorar restaurantes
      </Link>
    </div>
  );
}
