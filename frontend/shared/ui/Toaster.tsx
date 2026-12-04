"use client";

import type { CSSProperties } from "react";
import { Toaster as SonnerToaster } from "sonner";

// Sonner reads its colors from CSS variables; they point to the globals.css tokens.
const toasterStyle = {
  fontFamily: "var(--font-sans)",
  "--border-radius": "var(--radius-md)",
  "--normal-bg": "var(--color-forest)",
  "--normal-border": "var(--color-forest)",
  "--normal-text": "var(--color-white, #fff)",
  "--success-bg": "var(--color-eco-bg)",
  "--success-border": "var(--color-eco-200)",
  "--success-text": "var(--color-eco-fg)",
  "--error-bg": "var(--color-danger-bg)",
  "--error-border": "var(--color-danger)",
  "--error-text": "var(--color-danger)",
  "--info-bg": "var(--color-co2-bg)",
  "--info-border": "var(--color-co2-bg)",
  "--info-text": "var(--color-co2-fg)",
  "--warning-bg": "var(--color-warn-bg)",
  "--warning-border": "var(--color-amber)",
  "--warning-text": "var(--color-warn-fg)",
} as CSSProperties;

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      richColors
      closeButton
      containerAriaLabel="Notificaciones"
      style={toasterStyle}
      toastOptions={{
        style: {
          fontSize: "var(--text-body-small)",
          boxShadow: "var(--shadow-md)",
        },
      }}
    />
  );
}
