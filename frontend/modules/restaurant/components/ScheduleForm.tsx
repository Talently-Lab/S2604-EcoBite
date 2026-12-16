"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/shared/lib/api";
import { dashboardButton, fieldControlClasses } from "@/shared/ui/dashboard";
import type { WeeklySchedule } from "@/shared/types/restaurant";
import { saveMySchedule } from "../services/restaurantService";

/** Index 0 is Monday, like `dia_semana`. */
const DAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

const DEFAULT_HOURS = { openingTime: "09:00", closingTime: "23:00" };

type DayDraft = { open: boolean; openingTime: string; closingTime: string };

const draftFrom = (schedule: WeeklySchedule): DayDraft[] =>
  DAYS.map((_, day) => {
    const hours = schedule[day];
    return hours
      ? { open: true, ...hours }
      : { open: false, ...DEFAULT_HOURS };
  });

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function dayError(day: DayDraft): string | null {
  if (!day.open) return null;
  if (!TIME_PATTERN.test(day.openingTime) || !TIME_PATTERN.test(day.closingTime))
    return "Ingresá la hora de apertura y de cierre";
  if (day.openingTime === day.closingTime)
    return "La apertura y el cierre no pueden ser a la misma hora";
  return null;
}

type ScheduleFormProps = {
  saved: WeeklySchedule;
  onSaved: () => void;
};

/**
 * Hours of the seven days. Mount it with the loaded schedule (and a `key`
 * that changes when it reloads) so the draft starts from the saved data.
 */
export function ScheduleForm({ saved, onSaved }: ScheduleFormProps) {
  const formId = useId();
  const [initial] = useState(() => draftFrom(saved));
  const [days, setDays] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);

  const isDirty = days.some(
    (day, index) =>
      day.open !== initial[index].open ||
      (day.open &&
        (day.openingTime !== initial[index].openingTime ||
          day.closingTime !== initial[index].closingTime)),
  );
  const errors = days.map(dayError);

  const update = (index: number, changes: Partial<DayDraft>) =>
    setDays((current) =>
      current.map((day, i) => (i === index ? { ...day, ...changes } : day)),
    );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setShowErrors(true);
    if (errors.some(Boolean)) return;

    setSaving(true);
    try {
      await saveMySchedule(
        days.map((day) =>
          day.open
            ? { openingTime: day.openingTime, closingTime: day.closingTime }
            : null,
        ),
      );
      toast.success("Horarios guardados");
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setDays(initial);
    setShowErrors(false);
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <ul className="divide-y divide-line-soft">
        {days.map((day, index) => {
          const id = `${formId}-${index}`;
          const error = showErrors ? errors[index] : null;
          return (
            <li
              key={DAYS[index]}
              className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:px-5"
            >
              <label
                htmlFor={`${id}-open`}
                className="flex w-40 shrink-0 cursor-pointer items-center gap-3"
              >
                <input
                  id={`${id}-open`}
                  type="checkbox"
                  checked={day.open}
                  onChange={(event) =>
                    update(index, { open: event.target.checked })
                  }
                  className="size-5 shrink-0 accent-eco-700"
                />
                <span className="text-label text-ink">{DAYS[index]}</span>
              </label>

              {day.open ? (
                <div className="flex flex-1 flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <label htmlFor={`${id}-from`} className="sr-only">
                      {`${DAYS[index]}: abre a las`}
                    </label>
                    <input
                      id={`${id}-from`}
                      type="time"
                      value={day.openingTime}
                      onChange={(event) =>
                        update(index, { openingTime: event.target.value })
                      }
                      className={`${fieldControlClasses} sm:max-w-36`}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${id}-error` : undefined}
                    />
                    <span aria-hidden="true" className="text-ink-3">
                      a
                    </span>
                    <label htmlFor={`${id}-to`} className="sr-only">
                      {`${DAYS[index]}: cierra a las`}
                    </label>
                    <input
                      id={`${id}-to`}
                      type="time"
                      value={day.closingTime}
                      onChange={(event) =>
                        update(index, { closingTime: event.target.value })
                      }
                      className={`${fieldControlClasses} sm:max-w-36`}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${id}-error` : undefined}
                    />
                  </div>
                  {error && (
                    <p id={`${id}-error`} className="text-footer text-danger">
                      {error}
                    </p>
                  )}
                </div>
              ) : (
                <span className="flex-1 text-body-small text-ink-3">
                  Cerrado
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="border-t border-line-soft px-4 py-3 text-footer font-normal text-ink-3 sm:px-5">
        Si cerrás después de medianoche, poné la hora del día siguiente. Los
        días sin horario figuran cerrados y no reciben pedidos.
      </p>
      <div className="flex flex-col-reverse gap-2 border-t border-line-soft bg-sage px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
        <button
          type="button"
          className={dashboardButton.outline}
          onClick={reset}
          disabled={!isDirty || saving}
        >
          Descartar
        </button>
        <button
          type="submit"
          className={dashboardButton.primary}
          disabled={!isDirty || saving}
        >
          {saving ? "Guardando…" : "Guardar horarios"}
        </button>
      </div>
    </form>
  );
}
