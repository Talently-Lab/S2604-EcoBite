"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconClose } from "../icons";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  /** Slot: action buttons at the bottom. */
  footer?: ReactNode;
};

export function Dialog({
  open,
  onClose,
  title,
  eyebrow,
  description,
  children,
  footer,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-lg bg-surface p-0 text-ink shadow-md backdrop:bg-forest/40 backdrop:backdrop-blur-[2px] open:flex open:flex-col sm:m-auto sm:max-w-lg sm:rounded-lg"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line-soft px-5 py-4 sm:px-6">
        <div>
          {eyebrow && (
            <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
              {eyebrow}
            </p>
          )}
          <h2 id={titleId} className="text-title-3 text-forest">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-body-small text-ink-2">{description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="-mr-2 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-2 hover:bg-surface-alt"
        >
          <IconClose />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      {footer && (
        <div className="flex flex-col-reverse gap-2 border-t border-line-soft bg-sage px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
}
