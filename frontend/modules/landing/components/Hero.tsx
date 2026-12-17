import Image from "next/image";
import Link from "next/link";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { CornerDecor } from "@/shared/ui/CornerDecor";
import { BrandDot } from "@/shared/ui/typography";
import { IconArrowRight } from "@/shared/ui/icons";
import { landingSections } from "@/shared/config/routes";

export function Hero() {
  return (
    <div className="relative overflow-hidden">
      <CornerDecor size="lg" className="hidden md:block" />
      <section className="relative mx-auto grid max-w-295 items-center gap-14 px-6 pt-16 pb-24 lg:min-h-176 lg:grid-cols-[1.02fr_0.98fr] lg:pt-24 lg:pb-32">
        <div>
          <h1 className="font-display text-[clamp(2.6rem,5.4vw,4rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-forest">
            Comé rico
            <BrandDot />
            <br />
            Elegí mejor
            <BrandDot />
            <span className="mt-3 block text-[0.62em] leading-tight font-bold tracking-tight text-terracotta">
              Tu próxima cena puede ser parte de la solución.
            </span>
          </h1>
          <p className="mt-6 max-w-133 text-body-large text-ink-2">
            Conectamos restaurantes de tu barrio con vos usando envases
            compostables y entregas en bici o vehículos eléctricos. En cada
            pedido ves cuánto CO₂ evitaste.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={landingSections.restaurants.href}
              className={buttonStyles.primary}
            >
              Descubrir restaurantes
              <IconArrowRight size={18} />
            </Link>
            <Link
              href={landingSections.impact.href}
              className={buttonStyles.quiet}
            >
              Conocer nuestro impacto
            </Link>
          </div>
        </div>

        <Image
          src="/images/landing/hero.webp"
          alt="Bowl de vegetales frescos en un envase compostable, cubiertos de madera y un repartidor en bici por una calle arbolada"
          width={828}
          height={714}
          priority
          sizes="(min-width: 1024px) 560px, 90vw"
          className="mx-auto h-auto w-full max-w-140"
        />
      </section>
    </div>
  );
}
