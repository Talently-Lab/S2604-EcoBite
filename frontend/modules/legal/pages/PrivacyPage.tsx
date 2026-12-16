import { LegalDocument } from "../components/LegalDocument";
import { LEGAL_UPDATED_AT } from "../data/contact";
import { privacySections } from "../data/privacy";

export function PrivacyPage() {
  return (
    <LegalDocument
      title="Política de Privacidad"
      updatedAt={LEGAL_UPDATED_AT}
      sections={privacySections}
      intro={
        <>
          <strong className="font-semibold">
            EcoBite es un proyecto de demostración.
          </strong>{" "}
          Te recomendamos no cargar datos reales sensibles: usá una dirección y
          un teléfono de prueba.
        </>
      }
    />
  );
}
