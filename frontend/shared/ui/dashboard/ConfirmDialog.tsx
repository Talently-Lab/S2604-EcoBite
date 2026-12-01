"use client";

import { dashboardButton } from "./buttonStyles";
import { Dialog } from "./Dialog";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Confirmation for destructive actions. */
export function ConfirmDialog({ open, title, description, confirmText, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button type="button" className={dashboardButton.outline} onClick={onCancel}>
            Cancelar
          </button>
          <button type="button" className={dashboardButton.danger} onClick={onConfirm}>
            {confirmText}
          </button>
        </>
      }
    >
      <p className="text-body-small text-ink-2">{description}</p>
    </Dialog>
  );
}
