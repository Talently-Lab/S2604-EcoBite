import Link from "next/link";
import { routes } from "@/shared/config/routes";

type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

const linkStyles = "font-medium text-emerald-800 hover:underline";

/** Opens the legal pages in a new tab so the form keeps what was typed. */
export function TermsCheckbox({ checked, onChange }: TermsCheckboxProps) {
  return (
    <label className="flex items-start gap-2 text-sm text-stone-700">
      <input
        type="checkbox"
        name="acceptTerms"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        required
        className="mt-0.5 size-4 accent-emerald-700"
      />
      <span>
        Acepto los{" "}
        <Link href={routes.terms} target="_blank" className={linkStyles}>
          términos y condiciones
        </Link>{" "}
        y la{" "}
        <Link href={routes.privacy} target="_blank" className={linkStyles}>
          política de privacidad
        </Link>
      </span>
    </label>
  );
}
