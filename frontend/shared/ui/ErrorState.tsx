import { buttonStyles } from "./buttonStyles";
import { IconDish, IconRestore } from "./icons";

type ErrorStateProps = {
  /** What failed, e.g. "No pudimos cargar los restaurantes". */
  message: string;
  title?: string;
  /** Shows a "Reintentar" button. */
  onRetry?: () => void;
  className?: string;
};

/** Replaces a list or section that couldn't load. */
export function ErrorState({
  message,
  title = "La cocina se demoró un poco",
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-soft bg-surface px-6 py-12 text-center ${className}`}
    >
      <span className="grid size-16 place-items-center rounded-full bg-mint-pale text-forest-2">
        <IconDish size={30} />
      </span>
      <p className="mt-1 font-display text-title-3 text-forest">{title}</p>
      <p className="max-w-105 text-body-small text-ink-2">
        {message}
        {onRetry && (
          <>
            <br />
            Revisá tu conexión e intentá de nuevo.
          </>
        )}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`${buttonStyles.outline} mt-2 gap-2! px-4! py-2.5! text-body-small!`}
        >
          <IconRestore size={16} /> Reintentar
        </button>
      )}
    </div>
  );
}
