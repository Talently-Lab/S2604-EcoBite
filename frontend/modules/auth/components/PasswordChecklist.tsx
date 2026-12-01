"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PasswordRule } from "../lib/passwordPolicy";

type PasswordChecklistProps = {
  id: string;
  results: (PasswordRule & { passed: boolean })[];
  /** Fades the checklist in/out instead of mounting it abruptly. */
  visible: boolean;
};

export function PasswordChecklist({ id, results, visible }: PasswordChecklistProps) {
  const reduceMotion = useReducedMotion();
  // Height animates with the fade so the fields below slide instead of jumping.
  // With reduced motion, only the opacity changes.
  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 };
  const shown = reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" };

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          key="password-checklist"
          initial={hidden}
          animate={shown}
          exit={hidden}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="-mt-1 overflow-hidden"
        >
          <ChecklistContent id={id} results={results} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ChecklistContent({ id, results }: Omit<PasswordChecklistProps, "visible">) {
  const passedCount = results.filter((rule) => rule.passed).length;
  const progress = passedCount / results.length;
  const barColor =
    progress === 1
      ? "bg-emerald-600"
      : progress >= 0.6
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div
      id={id}
      className="flex flex-col gap-2 rounded-lg bg-stone-50 p-3"
    >
      <div className="flex items-center gap-2">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200"
          aria-hidden="true"
        >
          <div
            className={`h-full rounded-full transition-all ${barColor}`}
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <span className="text-xs font-medium text-stone-600">
          {progress === 1
            ? "Contraseña segura"
            : `${passedCount} de ${results.length}`}
        </span>
      </div>
      <p className="text-xs text-stone-600">Tu contraseña necesita:</p>
      <ul className="grid gap-1 text-xs sm:grid-cols-2">
        {results.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-start gap-1.5 ${rule.passed ? "text-emerald-800" : "text-stone-600"}`}
          >
            <span aria-hidden="true" className="w-3 shrink-0 font-bold">
              {rule.passed ? "✓" : "•"}
            </span>
            <span>
              {rule.label}
              <span className="sr-only">
                {rule.passed ? " (cumplido)" : " (pendiente)"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
