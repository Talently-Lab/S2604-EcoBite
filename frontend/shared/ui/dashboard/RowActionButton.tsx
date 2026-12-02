import type { ReactNode } from "react";
import { dashboardButton } from "./buttonStyles";

type RowActionButtonProps = {
  icon: ReactNode;
  label: string;
  /** Tooltip on hover. */
  title: string;
  onClick: () => void;
  tone?: "default" | "danger";
};

/** Icon-only button for the actions slot of a DataTable row. */
export function RowActionButton({
  icon,
  label,
  title,
  onClick,
  tone = "default",
}: RowActionButtonProps) {
  return (
    <button
      type="button"
      className={
        tone === "danger" ? dashboardButton.iconDanger : dashboardButton.icon
      }
      onClick={onClick}
      aria-label={label}
      title={title}
    >
      {icon}
    </button>
  );
}
