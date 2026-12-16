import Link from "next/link";
import { legalSections, routes } from "@/shared/config/routes";
import { Callout, LegalTable } from "../components/LegalBlocks";
import type { LegalSection } from "../types";
import { legalContact } from "./contact";

const supportLink = <a href={`mailto:${legalContact.support}`}>{legalContact.support}</a>;

export const termsSections: LegalSection[] = [
  {
    id: "quienes-somos",
    title: "Quiénes somos",
    body: (
      <>
        <p>
          EcoBite es una plataforma que conecta a personas con restaurantes que trabajan con
          envases biodegradables, compostables o reutilizables y entregan con medios de bajas
          emisiones: bicicleta, moto eléctrica o auto eléctrico. En cada pedido mostramos una
          estimación de su impacto ambiental.
        </p>
        <p>
          EcoBite es un intermediario. Los platos los preparan y los venden los restaurantes
          adheridos. EcoBite brinda la tecnología para publicar el menú, armar el pedido y seguir
          su estado.
        </p>
      </>
    ),
  },
  {
    id: "aceptacion",
    title: "Aceptación",
    body: (
      <>
        <p>
          Al crear una cuenta o usar EcoBite aceptás estos Términos y la{" "}
          <Link href={routes.privacy}>Política de Privacidad</Link>. Si no estás de acuerdo, no
          uses la plataforma.
        </p>
        <p>
          Podemos actualizar estos Términos. Cuando el cambio sea importante, te avisamos en la
          plataforma antes de que entre en vigencia. Si seguís usando EcoBite después de esa
          fecha, aceptás la nueva versión.
        </p>
      </>
    ),
  },
  {
    id: "cuentas",
    title: "Cuentas",
    body: (
      <>
        <h3>Tipos de cuenta</h3>
        <LegalTable
          caption="Tipos de cuenta"
          columns={["Cuenta", "Para qué sirve"]}
          rows={[
            [
              "Cliente",
              "Explorar restaurantes, hacer pedidos, seguirlos y ver tu impacto acumulado.",
            ],
            [
              "Restaurante",
              "Administrar el perfil del local, los horarios, el menú y los pedidos que recibe.",
            ],
          ]}
        />
        <p>
          Los pedidos solo se hacen desde una cuenta de cliente. Si tenés un restaurante y también
          querés pedir comida, usá una cuenta de cliente aparte.
        </p>

        <h3>Registro</h3>
        <p>
          Podés registrarte con email y contraseña o con tu cuenta de Google. Para usar EcoBite
          tenés que:
        </p>
        <ul>
          <li>Ser mayor de 18 años, o contar con la autorización de tu madre, padre o tutor.</li>
          <li>Dar datos verdaderos y mantenerlos actualizados.</li>
          <li>Usar un solo email por cuenta.</li>
        </ul>

        <h3>Seguridad</h3>
        <p>
          Tu contraseña es personal. Guardamos solo una versión cifrada, así que nadie del equipo
          puede verla. Por seguridad, tu sesión se cierra sola después de un tiempo.
        </p>
        <p>Si creés que alguien usó tu cuenta sin permiso, escribinos a {supportLink}.</p>
      </>
    ),
  },
  {
    id: "pedidos",
    title: "Pedidos",
    body: (
      <>
        <h3>Cómo se arma un pedido</h3>
        <ol>
          <li>
            Elegís platos de uno o varios restaurantes. Una misma compra puede incluir varios
            restaurantes.
          </li>
          <li>
            Indicás la dirección de entrega, la zona, el medio de transporte y el medio de pago.
            Podés agregar un teléfono de contacto y notas para quien entrega.
          </li>
          <li>Cada restaurante recibe su propio pedido, con su propio costo de envío.</li>
        </ol>
        <p>
          Para confirmar la compra, cada restaurante tiene que estar{" "}
          <strong>activo y abierto</strong> según los horarios que publicó. Si un local cierra o
          un plato deja de estar disponible mientras armás el carrito, te avisamos antes de
          confirmar.
        </p>

        <h3>Zona de cobertura</h3>
        <p>
          EcoBite funciona hoy en una zona piloto de la Ciudad de Buenos Aires:{" "}
          <strong>Palermo, Recoleta y Belgrano</strong>. Podemos agregar o quitar zonas. Si tu
          dirección está fuera de cobertura o no la podemos ubicar en el mapa, no podemos tomar el
          pedido.
        </p>

        <h3>Precios y envío</h3>
        <ul>
          <li>
            Los precios los fija cada restaurante, están en pesos argentinos e incluyen impuestos.
          </li>
          <li>
            El costo de envío depende del transporte que elijas y se muestra antes de confirmar.
          </li>
          <li>
            El precio que vale es el que ves al confirmar. Si el restaurante lo cambia después, tu
            pedido no se modifica.
          </li>
        </ul>

        <h3>Medios de pago</h3>
        <p>Ofrecemos tarjeta de crédito o débito, Mercado Pago y efectivo al recibir.</p>
        <Callout title="En la demo:">
          solo elegís el medio de pago. No pedimos datos de tarjeta, no te redirigimos a Mercado
          Pago y no se cobra nada.
        </Callout>

        <h3>Estados del pedido</h3>
        <p>Cada pedido pasa por estos estados, que actualiza el restaurante:</p>
        <p>
          <strong>Pendiente → En preparación → Listo → En camino → Entregado</strong>
        </p>
        <p>
          Un pedido también puede quedar <strong>Cancelado</strong>.
        </p>

        <h3>Cancelaciones</h3>
        <ul>
          <li>
            <strong>Vos</strong> podés cancelar un pedido mientras esté{" "}
            <strong>Pendiente</strong>. Cuando el restaurante empieza a prepararlo, ya no se puede
            cancelar desde la plataforma.
          </li>
          <li>
            <strong>El restaurante</strong> puede cancelar un pedido que no puede cumplir; por
            ejemplo, si se quedó sin un ingrediente.
          </li>
          <li>
            Si cancelás un pedido de una compra con varios restaurantes, los demás pedidos siguen
            igual.
          </li>
        </ul>
        <p>
          La comida se prepara en el momento y se deteriora rápido. Por eso, una vez que el
          restaurante empezó a prepararla, no aplica el derecho de arrepentimiento (art. 1116 del
          Código Civil y Comercial).
        </p>

        <h3>Problemas con un pedido</h3>
        <p>
          Si falta algo, llegó en mal estado o no es lo que pediste, escribinos a {supportLink}{" "}
          dentro de las 48 horas, con el número de pedido. Lo revisamos junto con el restaurante.
        </p>
      </>
    ),
  },
  {
    id: "impacto-ambiental",
    title: "Impacto ambiental",
    body: (
      <>
        <p>
          En cada pedido mostramos el <strong>CO₂ evitado</strong> y los{" "}
          <strong>envases de plástico evitados</strong>.
        </p>
        <ul>
          <li>
            <strong>CO₂ evitado:</strong> comparamos las emisiones de tu envío con las de un envío
            equivalente en moto convencional o en auto a nafta. Usamos la distancia en línea recta
            entre el restaurante y tu dirección y factores de emisión de referencia.
          </li>
          <li>
            <strong>Plásticos evitados:</strong> contamos un envase de un solo uso evitado por cada
            envase sustentable que lleva tu pedido.
          </li>
        </ul>
        <p>
          Son <strong>estimaciones</strong> para que veas el efecto de tus elecciones. No son una
          medición certificada ni sirven como compensación de carbono.
        </p>
        <p>
          Las insignias de sustentabilidad de los restaurantes (<em>Biodegradable</em>,{" "}
          <em>Sin emisiones</em>, <em>Ecofriendly</em>) las asigna EcoBite según la información
          que presenta cada local.
        </p>
      </>
    ),
  },
  {
    id: "restaurantes",
    title: "Condiciones para restaurantes",
    body: (
      <>
        <h3>Alta y activación</h3>
        <p>
          Cuando registrás un restaurante, la cuenta queda{" "}
          <strong>pendiente de activación</strong>. El equipo de EcoBite revisa la solicitud y
          activa el local. Hasta ese momento no aparece en el catálogo y no recibe pedidos.
        </p>
        <p>
          Para el alta hace falta una dirección que podamos ubicar en el mapa. La usamos para
          mostrar el local y calcular distancias.
        </p>

        <h3>Qué te comprometés a hacer</h3>
        <ul>
          <li>
            Publicar información real sobre el local, los platos, los precios y el tipo de envase
            de cada plato.
          </li>
          <li>Mantener los horarios al día. Solo recibís pedidos dentro de esos horarios.</li>
          <li>Usar los envases que declaraste para cada plato.</li>
          <li>
            Actualizar el estado de cada pedido y cancelar a tiempo los que no puedas cumplir.
          </li>
          <li>Cumplir las normas de higiene, habilitación y seguridad alimentaria.</li>
          <li>
            Usar los datos de tus clientes (nombre, email, teléfono y dirección){" "}
            <strong>solo para preparar y entregar su pedido</strong>. No podés usarlos para
            publicidad ni compartirlos.
          </li>
        </ul>

        <h3>Lo que puede hacer EcoBite</h3>
        <p>EcoBite puede:</p>
        <ul>
          <li>Asignar o quitar la categoría y las insignias de tu restaurante.</li>
          <li>
            Pausar o desactivar el local si incumple estos Términos, si recibe reclamos repetidos o
            si la información publicada no es real.
          </li>
        </ul>
        <p>Los pedidos que ya están en curso se respetan.</p>
      </>
    ),
  },
  {
    id: "uso-aceptable",
    title: "Uso aceptable",
    body: (
      <>
        <p>No está permitido:</p>
        <ul>
          <li>Hacer pedidos falsos o con datos de otra persona.</li>
          <li>Intentar entrar a cuentas, pedidos o paneles que no te corresponden.</li>
          <li>
            Interferir con la plataforma: automatizar pedidos, sobrecargar el servicio o explotar
            fallas.
          </li>
          <li>
            Publicar contenido falso, ofensivo o que infrinja derechos de terceros, como fotos o
            marcas ajenas.
          </li>
        </ul>
        <p>Si no se cumple, podemos suspender o cerrar la cuenta.</p>
      </>
    ),
  },
  {
    id: "propiedad-intelectual",
    title: "Propiedad intelectual",
    body: (
      <>
        <p>La marca EcoBite, el diseño y el software de la plataforma son de EcoBite.</p>
        <p>
          Los restaurantes conservan los derechos sobre sus nombres, fotos y descripciones. Al
          publicarlos, nos dan permiso para mostrarlos en EcoBite mientras el local esté adherido.
        </p>
      </>
    ),
  },
  {
    id: "responsabilidad",
    title: "Responsabilidad",
    body: (
      <>
        <ul>
          <li>
            Cada restaurante responde por la calidad, la higiene, los ingredientes y los alérgenos
            de sus platos. Si tenés alguna alergia, consultá al restaurante antes de pedir.
          </li>
          <li>
            Hacemos lo posible para que la plataforma funcione siempre, pero puede haber
            interrupciones por mantenimiento o fallas técnicas.
          </li>
          <li>Los tiempos de entrega que mostramos son aproximados.</li>
        </ul>
        <p>
          Nada de esto limita los derechos que te da la Ley 24.240 de Defensa del Consumidor.
        </p>
      </>
    ),
  },
  {
    id: "cierre-de-cuenta",
    title: "Cierre de cuenta",
    body: (
      <p>
        Podés pedir que cerremos tu cuenta escribiendo a {supportLink}. Los pedidos en curso se
        terminan antes del cierre. Lo que pasa con tus datos está en la{" "}
        <Link href={legalSections.dataRetention}>Política de Privacidad</Link>.
      </p>
    ),
  },
  {
    id: "ley-aplicable",
    title: "Ley aplicable",
    body: (
      <p>
        Estos Términos se rigen por las leyes de la República Argentina. Si sos consumidor, podés
        reclamar ante los tribunales de tu domicilio o ante la autoridad de defensa del consumidor
        que corresponda.
      </p>
    ),
  },
  {
    id: "contacto",
    title: "Contacto",
    body: <p>Para cualquier consulta sobre estos Términos, escribinos a {supportLink}.</p>,
  },
];
