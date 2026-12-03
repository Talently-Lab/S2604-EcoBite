"use client";

import { dashboardButton } from "@/shared/ui/dashboard";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  className?: string;
};

type PageItem = number | "gap";

function pageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7)
    return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const items: PageItem[] = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) items.push("gap");
    items.push(page);
  });

  return items;
}

const pageButton =
  "inline-flex size-10 items-center justify-center rounded-md text-body-small font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus";

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  label = "Paginación",
  className = "",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label={label}
      className={`flex flex-wrap items-center justify-center gap-2 ${className}`}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={dashboardButton.outline}
      >
        <span aria-hidden="true">←</span> Anterior
      </button>

      <ul className="flex items-center gap-1">
        {pageItems(currentPage, totalPages).map((item, index) =>
          item === "gap" ? (
            <li
              key={`gap-${index}`}
              aria-hidden="true"
              className="px-1 text-body-small text-ink-3"
            >
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === currentPage ? "page" : undefined}
                aria-label={`Página ${item}`}
                className={`${pageButton} ${
                  item === currentPage
                    ? "bg-eco-700 text-white"
                    : "text-ink-2 hover:bg-eco-100 hover:text-eco-700 active:bg-eco-200"
                }`}
              >
                {item}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={dashboardButton.outline}
      >
        Siguiente <span aria-hidden="true">→</span>
      </button>

      <p className="sr-only" aria-live="polite">
        Página {currentPage} de {totalPages}
      </p>
    </nav>
  );
}

/** Brings the top of a paginated list into view (smooth unless the user prefers reduced motion). */
export function scrollToListTop(element: HTMLElement | null) {
  if (!element) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  element.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
}
