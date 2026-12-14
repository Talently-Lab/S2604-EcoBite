
import { crearPedidoService } from "../services/order.service.js";
import {
  obtenerDetallePedido,
  actualizarEstadoPedido,
  obtenerPedidosPorRestaurante,
  cancelarPedidoUsuario,
} from "../repositories/order.repository.js";
import { getRestaurantByUserId } from "../repositories/restaurant.repository.js";



export async function createOrderController(req, res) {
  try {
    const {
      direccion_entrega,
      tipo_transporte,
      pedidos,
      zona_id,
      telefono_contacto,
      medio_pago,
      notas_entrega,
    } = req.body;

    const resultado = await crearPedidoService({
      usuarioId: req.user.id,
      direccionEntrega: direccion_entrega,
      tipoTransporte: tipo_transporte,
      pedidos,
      zonaId: zona_id,
      telefonoContacto: telefono_contacto,
      medioPago: medio_pago,
      notasEntrega: notas_entrega,
    });

    return res.status(201).json({
      message: "Compra creada correctamente",
      compra: resultado.compra,
    });
  } catch (error) {
    console.error("Error al crear la compra:", error);

    const mensaje = error.message;

    const esErrorCliente =
      mensaje === "La dirección de entrega es obligatoria" ||
      mensaje === "Debes agregar al menos un pedido" ||
      mensaje === "El tipo de transporte es obligatorio" ||
      mensaje === "La zona seleccionada no es válida" ||
      mensaje === "El medio de pago no es válido" ||
      mensaje === "Las notas de entrega deben ser texto" ||
      mensaje === "El teléfono de contacto debe ser texto" ||
      mensaje === "El costo de envío configurado no es válido" ||
      mensaje === "Uno o más restaurantes tienen un ID inválido" ||
      mensaje === "Uno o más productos tienen un ID inválido" ||
      mensaje === "Una o más cantidades son inválidas" ||
      mensaje === "No se pudo calcular el impacto ambiental" ||
      mensaje === "No se pudo encontrar la dirección de entrega" ||
      mensaje === "No existe un factor activo para ese transporte" ||
      mensaje.startsWith("Debes agregar productos al restaurante") ||
      mensaje.startsWith("El restaurante ") ||
      mensaje.includes("está cerrado en este momento") ||
      mensaje.startsWith("Todos los productos") ||
      mensaje.startsWith("El producto ") ||
      mensaje === "Uno o más productos no existen";

    return res.status(esErrorCliente ? 400 : 500).json({
      message: esErrorCliente
        ? mensaje
        : "Error al crear la compra",
    });
  }
}


export async function getOrderDetailController(req, res) {
  const pedidoId = Number(req.params.id);

  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    return res.status(400).json({
      message: "ID de pedido inválido",
    });
  }

  try {
    const pedido = await obtenerDetallePedido(
      pedidoId,
      req.user.id
    );

    if (!pedido) {
      return res.status(404).json({
        message: "Pedido no encontrado",
      });
    }

    return res.status(200).json(pedido);
  } catch (error) {
    console.error("Error al consultar el detalle del pedido:", error);

    return res.status(500).json({
      message: "No se pudo obtener el detalle del pedido",
    });
  }
}

export async function updateOrderStatusController(req, res) {
  try {
    const pedidoId = Number(req.params.id);
    const { estado_pedido } = req.body;

    if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
      return res.status(400).json({
        message: "ID de pedido inválido",
      });
    }

    const estadosValidos = [
      "pendiente",
      "en preparacion",
      "listo",
      "en camino",
      "entregado",
      "cancelado",
    ];

    if (!estadosValidos.includes(estado_pedido)) {
      return res.status(400).json({
        message: "Estado de pedido inválido",
      });
    }

    const restaurante = await getRestaurantByUserId(req.user.id);

    if (!restaurante) {
      return res.status(404).json({
        message: "Restaurante no encontrado",
      });
    }

    const resultado = await actualizarEstadoPedido({
      pedidoId,
      restauranteId: restaurante.id,
      nuevoEstado: estado_pedido,
    });

    if (resultado.notFound) {
      return res.status(404).json({
        message: "Pedido no encontrado en tu restaurante",
      });
    }

    return res.status(200).json({
      message: "Estado del pedido actualizado correctamente",
      pedido: resultado.pedido,
    });
  } catch (error) {
    console.error("Error al actualizar el estado del pedido:", error);

    return res.status(500).json({
      message: "Error al actualizar el estado del pedido",
    });
  }
}

export async function getRestaurantOrdersController(req, res) {
  try {
    const restaurante = await getRestaurantByUserId(req.user.id);

    if (!restaurante) {
      return res.status(404).json({
        message: "Restaurante no encontrado",
      });
    }

    const pedidos = await obtenerPedidosPorRestaurante(restaurante.id);

    return res.status(200).json({
      total: pedidos.length,
      pedidos,
    });
  } catch (error) {
    console.error("Error al obtener los pedidos del restaurante:", error);

    return res.status(500).json({
      message: "No se pudieron obtener los pedidos",
    });
  }
}

export async function cancelOrderController(req, res) {
  const pedidoId = Number(req.params.id);

  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    return res.status(400).json({
      message: "ID de pedido inválido",
    });
  }

  try {
    const resultado = await cancelarPedidoUsuario(
      pedidoId,
      req.user.id
    );

    if (resultado.notFound) {
      return res.status(404).json({
        message: "Pedido no encontrado",
      });
    }

    if (resultado.notCancellable) {
      return res.status(409).json({
        message: "Este pedido ya no se puede cancelar",
        estado_actual: resultado.estadoActual,
      });
    }

    return res.status(200).json({
      message: "Pedido cancelado correctamente",
      pedido: resultado.pedido,
    });
  } catch (error) {
    console.error("Error al cancelar el pedido:", error);

    return res.status(500).json({
      message: "No se pudo cancelar el pedido",
    });
  }
}