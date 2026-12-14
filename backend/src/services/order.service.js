
import db from "../config/db.js";
import { calcularImpactoCO2 } from "./co2.service.js";
import { crearPedidos } from "../repositories/order.repository.js";
import { getRestaurantSchedule } from "../repositories/restaurant.repository.js";

// Verifica si el restaurante está abierto según el horario de Argentina.
function verificarRestauranteAbierto(horarios) {
  if (!Array.isArray(horarios) || horarios.length === 0) {
    return false;
  }

  const ahora = new Date();

  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ahora);

  const obtenerParte = (tipo) =>
    partes.find((parte) => parte.type === tipo)?.value;

  const dias = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };

  const diaActual = dias[obtenerParte("weekday")];

  const horaActual =
    Number(obtenerParte("hour")) * 60 +
    Number(obtenerParte("minute"));

  const convertirMinutos = (hora) => {
    const [horas, minutos] = hora.split(":").map(Number);
    return horas * 60 + minutos;
  };

  const horarioHoy = horarios.find(
    (h) => Number(h.dia_semana) === diaActual
  );

  const diaAnterior = (diaActual + 6) % 7;

  const horarioAnterior = horarios.find(
    (h) => Number(h.dia_semana) === diaAnterior
  );

  // Comprobar si está dentro del horario de hoy.
  if (horarioHoy?.hora_apertura && horarioHoy?.hora_cierre) {
    const apertura = convertirMinutos(horarioHoy.hora_apertura);
    const cierre = convertirMinutos(horarioHoy.hora_cierre);

    if (
      apertura < cierre &&
      horaActual >= apertura &&
      horaActual < cierre
    ) {
      return true;
    }

    // Horario que continúa después de medianoche.
    if (apertura > cierre && horaActual >= apertura) {
      return true;
    }
  }

  // Comprobar si el horario del día anterior continúa
  // después de medianoche.
  if (
    horarioAnterior?.hora_apertura &&
    horarioAnterior?.hora_cierre
  ) {
    const aperturaAnterior = convertirMinutos(
      horarioAnterior.hora_apertura
    );

    const cierreAnterior = convertirMinutos(
      horarioAnterior.hora_cierre
    );

    if (
      aperturaAnterior > cierreAnterior &&
      horaActual < cierreAnterior
    ) {
      return true;
    }
  }

  return false;
}

export async function crearPedidoService({
  usuarioId,
  direccionEntrega,
  tipoTransporte,
  pedidos,
  zonaId,
  telefonoContacto,
  medioPago,
  notasEntrega,
}) {
  // 1. Validar la dirección.
  if (
    !direccionEntrega ||
    typeof direccionEntrega !== "string" ||
    !direccionEntrega.trim()
  ) {
    throw new Error("La dirección de entrega es obligatoria");
  }

  // 2. Validar que haya pedidos.
  if (!Array.isArray(pedidos) || pedidos.length === 0) {
    throw new Error("Debes agregar al menos un pedido");
  }

  // 3. Validar el tipo de transporte.
  if (!tipoTransporte || typeof tipoTransporte !== "string") {
    throw new Error("El tipo de transporte es obligatorio");
  }

  // 4. Validar la zona.
  if (!Number.isInteger(Number(zonaId)) || Number(zonaId) <= 0) {
    throw new Error("La zona seleccionada no es válida");
  }

  // 5. Validar el medio de pago.
  const mediosPagoPermitidos = ["card", "mercadopago", "cash"];

  if (!mediosPagoPermitidos.includes(medioPago)) {
    throw new Error("El medio de pago no es válido");
  }

  // 6. Validar las notas de entrega.
  if (
    notasEntrega !== undefined &&
    notasEntrega !== null &&
    typeof notasEntrega !== "string"
  ) {
    throw new Error("Las notas de entrega deben ser texto");
  }

  // 7. Validar el teléfono de contacto.
  if (
    telefonoContacto !== undefined &&
    telefonoContacto !== null &&
    typeof telefonoContacto !== "string"
  ) {
    throw new Error("El teléfono de contacto debe ser texto");
  }

  // 8. Agrupar los productos por restaurante.
  const pedidosAgrupados = new Map();

  for (const pedido of pedidos) {
    const restauranteId = Number(pedido.restaurante_id);

    if (!Number.isInteger(restauranteId) || restauranteId <= 0) {
      throw new Error("Uno o más restaurantes tienen un ID inválido");
    }

    if (
      !Array.isArray(pedido.productos) ||
      pedido.productos.length === 0
    ) {
      throw new Error(
        `Debes agregar productos al restaurante ${restauranteId}`
      );
    }

    if (!pedidosAgrupados.has(restauranteId)) {
      pedidosAgrupados.set(restauranteId, []);
    }

    pedidosAgrupados.get(restauranteId).push(...pedido.productos);
  }

  const pedidosPreparados = [];

  // 9. Procesar cada restaurante agrupado.
  for (const [restauranteId, productos] of pedidosAgrupados) {
    // Normalizar y validar productos.
    const productosAgrupados = new Map();

    for (const producto of productos) {
      const productoId = Number(producto.producto_id);
      const cantidad = Number(producto.cantidad);

      if (!Number.isInteger(productoId) || productoId <= 0) {
        throw new Error("Uno o más productos tienen un ID inválido");
      }

      if (!Number.isInteger(cantidad) || cantidad <= 0) {
        throw new Error("Una o más cantidades son inválidas");
      }

      // Si el mismo producto aparece varias veces, sumar cantidades.
      productosAgrupados.set(
        productoId,
        (productosAgrupados.get(productoId) || 0) + cantidad
      );
    }

    const productosNormalizados = Array.from(
      productosAgrupados,
      ([producto_id, cantidad]) => ({
        producto_id,
        cantidad,
      })
    );

    // 10. Buscar el restaurante.
    const [restaurantes] = await db.query(
      `SELECT
        id,
        nombre,
        latitud,
        longitud,
        activo
      FROM restaurantes
      WHERE id = ?
      LIMIT 1`,
      [restauranteId]
    );

    if (restaurantes.length === 0 || !restaurantes[0].activo) {
      throw new Error(
        `El restaurante ${restauranteId} no existe o no está disponible`
      );
    }

    const restaurante = restaurantes[0];

    // 11. Verificar que el restaurante esté abierto.
    const horarios = await getRestaurantSchedule(restauranteId);

    if (!verificarRestauranteAbierto(horarios)) {
      throw new Error(
        `El restaurante ${restaurante.nombre} está cerrado en este momento`
      );
    }

    // 12. Calcular el impacto ambiental.
    const impactoCO2 = await calcularImpactoCO2({
      tipoTransporte,
      direccionEntrega: direccionEntrega.trim(),
      restaurante,
    });

    if (!impactoCO2 || impactoCO2.factor_co2_id == null) {
      throw new Error("No se pudo calcular el impacto ambiental");
    }

    // 13. Preparar el pedido para el repositorio.
    pedidosPreparados.push({
      restauranteId,
      restauranteNombre: restaurante.nombre,
      productos: productosNormalizados,
      impactoCO2,
    });
  }

  // 14. Crear todos los pedidos en una única transacción.
  return crearPedidos({
    usuarioId,
    direccionEntrega: direccionEntrega.trim(),
    pedidos: pedidosPreparados,
    zonaId: Number(zonaId),
    telefonoContacto: telefonoContacto?.trim() || null,
    medioPago,
    notasEntrega: notasEntrega?.trim() || null,
  });
}
