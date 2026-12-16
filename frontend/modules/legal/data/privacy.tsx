import { Callout, LegalTable } from "../components/LegalBlocks";
import type { LegalSection } from "../types";
import { legalContact } from "./contact";

const privacyLink = <a href={`mailto:${legalContact.privacy}`}>{legalContact.privacy}</a>;

export const privacySections: LegalSection[] = [
  {
    id: "resumen",
    title: "Resumen",
    body: (
      <ul>
        <li>Pedimos los datos que hacen falta para crear tu cuenta y entregar tus pedidos.</li>
        <li>No vendemos tus datos y no usamos herramientas de publicidad ni de seguimiento.</li>
        <li>
          El restaurante ve tu nombre, tu email, tu teléfono y tu dirección solo para los pedidos
          que le hacés.
        </li>
        <li>Podés pedir acceder a tus datos, corregirlos o borrarlos cuando quieras.</li>
      </ul>
    ),
  },
  {
    id: "responsable",
    title: "Responsable",
    body: (
      <p>
        EcoBite es responsable de los datos que se tratan en la plataforma. Contacto para temas de
        privacidad: {privacyLink}.
      </p>
    ),
  },
  {
    id: "datos",
    title: "Qué datos tratamos",
    body: (
      <>
        <LegalTable
          caption="Datos que tratamos"
          columns={["Dato", "Cuándo lo recibimos", "Para qué"]}
          rows={[
            [
              "Nombre y email",
              "Al registrarte",
              "Identificarte, iniciar sesión y avisarte sobre tus pedidos",
            ],
            [
              "Contraseña",
              "Si te registrás con email",
              "Iniciar sesión. Guardamos solo una versión cifrada, nunca la contraseña.",
            ],
            [
              "Datos de tu cuenta de Google y foto de perfil",
              "Si entrás con Google",
              "Vincular tu cuenta de Google y mostrar tu avatar",
            ],
            [
              "Dirección y ubicación aproximada",
              "En tu perfil o al hacer un pedido",
              "Entregar el pedido y calcular la distancia y el impacto del envío",
            ],
            [
              "Zona y teléfono",
              "En tu perfil o al hacer un pedido",
              "Organizar la entrega y que te puedan contactar",
            ],
            [
              "Detalle de los pedidos",
              "Al comprar",
              "Productos, importes, transporte, medio de pago elegido, notas de entrega, estado y fecha",
            ],
            [
              "Impacto ambiental",
              "Lo calculamos en cada pedido",
              "Mostrarte tu CO₂ y tus envases evitados",
            ],
          ]}
        />
        <p>
          <strong>Si tenés un restaurante,</strong> además tratamos el nombre del local, la
          dirección y sus coordenadas, la descripción, la foto, la categoría, los horarios, el
          menú y los pedidos que recibe.
        </p>
        <p>
          <strong>No pedimos</strong> el número de tarjeta, el DNI ni datos de salud. Las alergias
          no se registran como un dato aparte. Si las mencionás en las notas de entrega, las ve
          solo el restaurante que prepara ese pedido.
        </p>
      </>
    ),
  },
  {
    id: "terceros",
    title: "Con quién los compartimos",
    body: (
      <>
        <LegalTable
          caption="Con quién compartimos los datos"
          columns={["Quién", "Qué ve", "Por qué"]}
          rows={[
            [
              "El restaurante de tu pedido",
              "Tu nombre, tu email, tu teléfono, la dirección de entrega, las notas y el detalle del pedido",
              "Preparar y entregar el pedido. Solo ve los pedidos que le hiciste a ese local.",
            ],
            [
              "Google",
              "Recibimos tu nombre, tu email y tu foto. No le enviamos nada.",
              "Solo si elegís entrar con Google",
            ],
            [
              "Servicio de mapas",
              "El texto de la dirección",
              "Ubicarla en el mapa para calcular la distancia. No se envía tu nombre ni ningún otro dato tuyo.",
            ],
            [
              "Proveedores de infraestructura",
              "Los datos que se guardan en la plataforma",
              "Alojar la plataforma y sus datos. Solo los guardan por cuenta nuestra.",
            ],
            [
              "Autoridades",
              "Lo que una ley o una orden judicial exija",
              "Cumplir con la ley",
            ],
          ]}
        />
        <p>
          Algunos de estos proveedores guardan los datos fuera de Argentina. Cuando pasa eso, les
          exigimos un nivel de protección equivalente al de la ley argentina.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies y almacenamiento en tu navegador",
    body: (
      <>
        <p>
          Usamos solo lo necesario para que el sitio funcione.{" "}
          <strong>No usamos cookies de analítica ni de publicidad.</strong>
        </p>
        <LegalTable
          caption="Cookies y almacenamiento local"
          columns={["Qué", "Tipo", "Duración", "Para qué"]}
          rows={[
            [
              "Sesión",
              "Cookie",
              "Hasta que cerrás sesión o vence",
              "Mantener tu sesión iniciada",
            ],
            [
              "Registro con Google",
              "Cookie temporal",
              "Unos minutos",
              "Terminar el registro cuando entrás con Google por primera vez",
            ],
            [
              "Carrito",
              "Almacenamiento local",
              "Hasta que vacíes el carrito",
              "Recordar lo que agregaste al carrito",
            ],
          ]}
        />
        <p>Si bloqueás las cookies, no vas a poder iniciar sesión.</p>
      </>
    ),
  },
  {
    id: "conservacion",
    title: "Cuánto tiempo los guardamos",
    body: (
      <ul>
        <li>
          <strong>Datos de la cuenta:</strong> mientras la cuenta esté activa.
        </li>
        <li>
          <strong>Pedidos:</strong> después de cerrar la cuenta, los guardamos durante 5 años por
          obligaciones fiscales y de defensa del consumidor. Pasado ese plazo los borramos o los
          anonimizamos.
        </li>
        <li>
          <strong>Impacto ambiental:</strong> podemos conservarlo anonimizado, sin datos que te
          identifiquen, para las estadísticas de la comunidad.
        </li>
      </ul>
    ),
  },
  {
    id: "seguridad",
    title: "Seguridad",
    body: (
      <>
        <ul>
          <li>Las contraseñas se guardan con un cifrado fuerte y nunca en texto plano.</li>
          <li>Tus datos viajan cifrados entre tu navegador y la plataforma.</li>
          <li>
            Cada cuenta accede solo a la información que le corresponde: por ejemplo, un
            restaurante no ve los pedidos de otro.
          </li>
        </ul>
        <p>
          Ningún sistema es 100% seguro. Si detectamos una filtración que afecte tus datos, te
          avisamos.
        </p>
      </>
    ),
  },
  {
    id: "derechos",
    title: "Tus derechos",
    body: (
      <>
        <p>La Ley 25.326 de Protección de Datos Personales te da derecho a:</p>
        <ul>
          <li>
            <strong>Acceder</strong> a tus datos.
          </li>
          <li>
            <strong>Corregirlos.</strong> Tu nombre, tu teléfono, tu dirección y tu zona también
            los podés cambiar desde <em>Mi cuenta</em>.
          </li>
          <li>
            <strong>Pedir que los borremos.</strong>
          </li>
          <li>
            <strong>Oponerte</strong> a un uso determinado.
          </li>
        </ul>
        <p>
          Para ejercerlos, escribí a {privacyLink} desde el email de tu cuenta. Te respondemos
          dentro de los 10 días hábiles. El acceso es gratis si lo pedís una vez cada seis meses.
        </p>
        <Callout>
          La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la
          Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan
          quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en
          materia de protección de datos personales.
        </Callout>
      </>
    ),
  },
  {
    id: "menores",
    title: "Menores",
    body: (
      <p>
        EcoBite no está pensado para menores de 18 años. Si te enterás de que un menor nos dio sus
        datos sin autorización, escribinos y los borramos.
      </p>
    ),
  },
  {
    id: "cambios",
    title: "Cambios",
    body: (
      <p>
        Si cambiamos esta política de forma importante, te avisamos en la plataforma. La fecha de
        arriba indica la versión vigente.
      </p>
    ),
  },
  {
    id: "contacto",
    title: "Contacto",
    body: <p>Para cualquier consulta sobre tus datos, escribinos a {privacyLink}.</p>,
  },
];
