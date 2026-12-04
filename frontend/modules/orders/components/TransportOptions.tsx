import { transportList } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import type { TransportType } from "@/shared/types/order";
import { IconCargoBike } from "@/shared/ui/icons";
import { ChoiceCard } from "./ChoiceCard";

type TransportOptionsProps = {
  value: TransportType;
  onChange: (value: TransportType) => void;
};

export function TransportOptions({ value, onChange }: TransportOptionsProps) {
  return (
    <fieldset className="grid gap-3">
      <legend className="sr-only">Tipo de entrega</legend>
      {transportList.map((option) => (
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
                {formatMoney(option.fee)}
              </strong>
              <span className="block text-footer font-normal text-ink-3">
                por restaurante
              </span>
            </span>
          }
        />
      ))}
    </fieldset>
  );
}
