import type { ReactNode } from "react";

type ChoiceCardProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  icon?: ReactNode;
  aside?: ReactNode;
};

export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  icon,
  aside,
}: ChoiceCardProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-md border-[1.5px] border-line-soft bg-surface px-4 py-3 transition-colors hover:border-forest-2 has-checked:border-eco-700 has-checked:bg-mint-pale has-focus-visible:shadow-focus">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      {icon && (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-sage text-eco-700">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-label text-ink">{title}</span>
        <span className="block text-footer font-normal text-ink-3">
          {description}
        </span>
      </span>
      {aside}
      <span
        aria-hidden="true"
        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${checked ? "border-eco-700" : "border-line"}`}
      >
        {checked && <span className="size-2.5 rounded-full bg-eco-700" />}
      </span>
    </label>
  );
}
