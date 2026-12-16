"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { routes } from "@/shared/config/routes";

const panels = {
  login: {
    image: "/images/auth/login.webp",
    title: "Tu próxima comida ya está lista",
    text: "Rescatá platos de restaurantes cerca tuyo, en envases compostables.",
  },
  register: {
    image: "/images/auth/register.webp",
    title: "Sumate a comer sin desperdicio",
    text: "Pedí a restaurantes locales y ayudá a que la comida no termine en la basura.",
  },
};

export function AuthSidePanel() {
  const panel =
    usePathname() === routes.register ? panels.register : panels.login;

  return (
    <div className="relative hidden overflow-hidden md:sticky md:top-0 md:flex md:h-dvh md:self-start">
      <Image
        key={panel.image}
        src={panel.image}
        alt=""
        fill
        sizes="50vw"
        loading="eager"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-stone-950/85 via-stone-950/30 to-transparent" />
      <div className="relative mt-auto max-w-lg p-12 text-white lg:p-16">
        <h2 className="text-4xl font-bold text-balance">{panel.title}</h2>
        <p className="mt-4 text-lg text-white/85 text-pretty">{panel.text}</p>
      </div>
    </div>
  );
}
