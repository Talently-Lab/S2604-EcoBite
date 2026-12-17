"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

export type TabItem<T extends string> = {
  id: T;
  label: ReactNode;
  panel: ReactNode;
};

type AccountTabsProps<T extends string> = {
  label: string;
  tabs: TabItem<T>[];
  active: T;
  onChange: (tab: T) => void;
};

/**
 * Accessible tabs (WAI-ARIA pattern, automatic activation): arrow keys, Home and End
 * move between tabs. Every panel stays mounted, so unsaved edits survive a tab switch.
 */
export function AccountTabs<T extends string>({ label, tabs, active, onChange }: AccountTabsProps<T>) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const nextIndex =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (nextIndex === null) return;
    event.preventDefault();
    onChange(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div>
      {/* The baseline is an inset shadow, not a border: the active tab's underline covers it
          without overflowing (a -1px margin made this scroll container show a scrollbar). */}
      <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-line-soft)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`account-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`account-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-button transition-colors focus-visible:shadow-focus focus-visible:outline-none ${
                selected
                  ? "border-terracotta text-forest"
                  : "border-transparent text-ink-3 hover:bg-forest/5 hover:text-forest active:bg-forest/10"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`account-panel-${tab.id}`}
          aria-labelledby={`account-tab-${tab.id}`}
          hidden={tab.id !== active}
          tabIndex={0}
          className="mt-8 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-eco-700"
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
