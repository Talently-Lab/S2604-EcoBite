"use client";

import { useEffect, useRef, useState } from "react";

type TocItem = { id: string; title: string };

/** Distance from the top of the viewport where a section counts as "current". */
const ACTIVATION_OFFSET = 140;

/** Id of the last section whose top already passed the activation line. */
function currentSectionId(ids: string[]) {
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) return ids[ids.length - 1];

  let current = ids[0];
  for (const id of ids) {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= ACTIVATION_OFFSET) current = id;
  }
  return current;
}

/**
 * Section index that follows the scroll: a bar slides along the rail to the
 * current section and its title is highlighted.
 */
export function LegalToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const [indicator, setIndicator] = useState<{ top: number; height: number } | null>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());

  useEffect(() => {
    const ids = items.map((item) => item.id);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActiveId(currentSectionId(ids)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  useEffect(() => {
    const link = activeId ? linkRefs.current.get(activeId) : undefined;
    if (link) setIndicator({ top: link.offsetTop, height: link.offsetHeight });
  }, [activeId]);

  return (
    <nav aria-label="Secciones" className="lg:sticky lg:top-24">
      <p className="text-label text-ink">En esta página</p>
      <ol className="relative mt-3 grid gap-1 border-l border-line-soft text-body-small">
        {indicator && (
          <span
            aria-hidden="true"
            className="absolute -left-px w-0.5 rounded-full bg-forest-2 motion-safe:transition-[top,height] motion-safe:duration-300 motion-safe:ease-out"
            style={{ top: indicator.top, height: indicator.height }}
          />
        )}
        {items.map((item, index) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                ref={(node) => {
                  if (node) linkRefs.current.set(item.id, node);
                  else linkRefs.current.delete(item.id);
                }}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className={`block py-1 pl-4 transition-colors ${
                  isActive ? "font-semibold text-forest" : "text-ink-2 hover:text-forest"
                }`}
              >
                {index + 1}. {item.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
