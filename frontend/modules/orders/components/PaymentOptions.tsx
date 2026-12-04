import { paymentOptions } from "@/shared/lib/delivery";
import type { PaymentMethod } from "@/shared/types/order";
import { IconReceipt } from "@/shared/ui/icons";
import { ChoiceCard } from "./ChoiceCard";

type PaymentOptionsProps = {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
};

export function PaymentOptions({ value, onChange }: PaymentOptionsProps) {
  return (
    <>
      <fieldset className="grid gap-3">
        <legend className="sr-only">Medio de pago</legend>
        {(Object.keys(paymentOptions) as PaymentMethod[]).map((method) => (
          <ChoiceCard
            key={method}
            name="payment"
            value={method}
            checked={value === method}
            onChange={() => onChange(method)}
            title={paymentOptions[method].label}
            description={paymentOptions[method].description}
            icon={<IconReceipt size={20} />}
          />
        ))}
      </fieldset>
      <p className="mt-4 rounded-md bg-sage px-4 py-3 text-footer font-normal text-ink-2">
        <strong className="font-semibold">Modo demostración:</strong> solo
        elegís el medio de pago. No pedimos datos de tarjeta ni se realizan
        cargos.
      </p>
    </>
  );
}
