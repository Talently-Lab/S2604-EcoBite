"use client";

import type { ReactNode } from "react";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { PageHeader } from "@/shared/ui/dashboard";
import { CoverageZones } from "../components/CoverageZones";
import { GeneralSettingsForm } from "../components/GeneralSettingsForm";
import { useSettingsStore } from "../stores/settingsStore";

function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="overflow-hidden rounded-lg border border-line-soft bg-surface"
    >
      <div className="border-b border-line-soft px-4 py-4 sm:px-5">
        <h2 id={id} className="text-title-3 text-forest">
          {title}
        </h2>
        <p className="mt-0.5 text-body-small text-ink-2">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function AdminSettingsPage() {
  const hydrated = usePersistHydrated(useSettingsStore);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Plataforma"
        title="Ajustes"
        description="Configuración general de EcoBite."
      />

      <SettingsSection
        id="general-settings"
        title="Información general"
        description="Estos datos se muestran en la plataforma."
      >
        {/* Remount once the saved settings load so the draft starts from them. */}
        <GeneralSettingsForm key={hydrated ? "saved" : "seed"} />
      </SettingsSection>

      <SettingsSection
        id="coverage-settings"
        title="Zonas de cobertura"
        description="Barrios donde opera el piloto. Los restaurantes solo se dan de alta en estas zonas."
      >
        <CoverageZones />
      </SettingsSection>
    </div>
  );
}
