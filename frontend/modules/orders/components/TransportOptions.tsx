import { transportList } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import type { TransportType } from "@/shared/types/order";
import { IconCargoBike } from "@/shared/ui/icons";
import type { TransportFees } from "../services/checkoutService";
import { ChoiceCard } from "./ChoiceCard";

type TransportOptionsProps = {
  value: TransportType;
  /** Fee per restaurant of each transport; `null` while it loads. */
  fees: TransportFees | null;
  onChange: (value: TransportType) => void;
};

export function TransportOptions({
  value,
  fees,
  onChange,
}: TransportOptionsProps) {
  // Only the transports the backend has active (all of them while loading).
  const options = fees
    ? transportList.filter((option) => fees[option.value] !== undefined)
    : transportList;

  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">Tipo de entrega</legend>
      {options.map((option) => {
        const fee = fees?.[option.value];
        return (
        <ChoiceCard
          key={option.value}
          name="transport"
          value={option.value}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
          title={option.label}
          description={option.description}
          icon={<IconCargoBike size={20} />}
          aside={
            <span className="text-right">
              <strong className="block text-label text-ink">
                {fee === undefined ? "—" : formatMoney(fee)}
              </strong>
              <span className="block text-footer font-normal text-ink-3">
                por restaurante
              </span>
            </span>
          }
        />
        );
      })}
    </fieldset>
  );
}
