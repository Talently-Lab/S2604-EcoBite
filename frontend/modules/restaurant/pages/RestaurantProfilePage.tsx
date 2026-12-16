"use client";

import type { ReactNode } from "react";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import { PageHeader } from "@/shared/ui/dashboard";
import { RestaurantProfileForm } from "../components/RestaurantProfileForm";
import { ScheduleForm } from "../components/ScheduleForm";
import { getMyRestaurant, getMySchedule } from "../services/restaurantService";

function Section({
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

function Status({ children }: { children: ReactNode }) {
  return (
    <p className="px-4 py-10 text-center text-body-small text-ink-3">
      {children}
    </p>
  );
}

export function RestaurantProfilePage() {
  const profile = useRemoteData(getMyRestaurant, "my-restaurant");
  const schedule = useRemoteData(getMySchedule, "my-schedule");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Mi restaurante"
        title="Perfil y horarios"
        description="Lo que ven tus clientes en EcoBite y cuándo pueden pedirte."
      />

      <Section
        id="restaurant-profile"
        title="Perfil"
        description="Nombre, dirección e imagen del restaurante."
      >
        {profile.data ? (
          // Remount when the saved profile changes, so the draft starts from it.
          <RestaurantProfileForm
            key={JSON.stringify(profile.data)}
            saved={profile.data}
            onSaved={profile.reload}
          />
        ) : (
          <Status>{profile.error ?? "Cargando perfil…"}</Status>
        )}
      </Section>

      <Section
        id="restaurant-schedule"
        title="Horarios"
        description="Días y horas en que recibís pedidos."
      >
        {schedule.data ? (
          <ScheduleForm
            key={JSON.stringify(schedule.data)}
            saved={schedule.data}
            onSaved={schedule.reload}
          />
        ) : (
          <Status>{schedule.error ?? "Cargando horarios…"}</Status>
        )}
      </Section>
    </div>
  );
}
