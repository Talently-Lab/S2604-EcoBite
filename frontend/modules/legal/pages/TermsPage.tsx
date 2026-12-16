import { LegalDocument } from "../components/LegalDocument";
import { LEGAL_UPDATED_AT } from "../data/contact";
import { termsSections } from "../data/terms";

export function TermsPage() {
  return (
    <LegalDocument
      title="Términos y Condiciones de Uso"
      updatedAt={LEGAL_UPDATED_AT}
      sections={termsSections}
      intro={
        <>
          <strong className="font-semibold">
            EcoBite es un proyecto de demostración.
          </strong>{" "}
          Los restaurantes, los pedidos y los pagos son simulados: no se cobra
          dinero y la comida no se entrega. Estos términos describen cómo
          funcionaría el servicio en un entorno real y sirven también para usar
          la demo.
        </>
      }
    />
  );
}
