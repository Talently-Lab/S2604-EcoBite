import { trustStats } from "../data/content";

export function TrustStrip() {
  return (
    <section aria-label="EcoBite en cifras" className="border-y border-line-soft/60 bg-sage">
      <ul className="mx-auto grid max-w-295 grid-cols-2 gap-y-8 px-6 py-10 lg:grid-cols-4">
        {trustStats.map((stat, index) => (
          <li
            key={stat.value}
            className={`flex flex-col gap-1.5 pr-6 ${index % 2 === 1 ? "border-l border-forest/15 pl-6" : ""} ${index > 0 ? "lg:border-l lg:border-forest/15 lg:pl-7" : ""}`}
          >
            <p
              className={`font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-none font-extrabold whitespace-nowrap tracking-[-0.03em] ${index === trustStats.length - 1 ? "text-forest-2" : "text-forest"}`}
            >
              {stat.value}
            </p>
            <p className="text-body-small text-ink-2 sm:text-body">{stat.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
