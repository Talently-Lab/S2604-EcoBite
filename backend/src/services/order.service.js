
import db from "../config/db.js";
import { calcularImpactoCO2 } from "./co2.service.js";
import { crearPedidos } from "../repositories/order.repository.js";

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
  
if (!Number.isInteger(Number(zonaId)) || Number(zonaId) <= 0) {
  throw new Error("La zona seleccionada no es válida");
}

const mediosPagoPermitidos = ["card", "mercadopago", "cash"];

if (!mediosPagoPermitidos.includes(medioPago)) {
  throw new Error("El medio de pago no es válido");
}

if (
  notasEntrega !== undefined &&
  notasEntrega !== null &&
  typeof notasEntrega !== "string"
) {
  throw new Error("Las notas de entrega deben ser texto");
}
    if (
  telefonoContacto !== undefined &&
  telefonoContacto !== null &&
  typeof telefonoContacto !== "string"
) {
  throw new Error("El teléfono de contacto debe ser texto");
}
  // 4. Agrupar los productos por restaurante.
  // Si un restaurante aparece varias veces, se combinan sus productos.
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

  // 5. Procesar cada restaurante agrupado.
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

      // Si el mismo producto aparece varias veces, sumamos cantidades.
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

    // 6. Buscar el restaurante.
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

    // 7. Calcular el impacto ambiental.
    const impactoCO2 = await calcularImpactoCO2({
      tipoTransporte,
      direccionEntrega: direccionEntrega.trim(),
      restaurante,
    });

    if (!impactoCO2 || impactoCO2.factor_co2_id == null) {
      throw new Error("No se pudo calcular el impacto ambiental");
    }

    // 8. Preparar el pedido para el repositorio.
    pedidosPreparados.push({
      restauranteId,
      restauranteNombre: restaurante.nombre,
      productos: productosNormalizados,
      impactoCO2,
    });
  }

  // 9. Crear todos los pedidos en una única transacción.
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
