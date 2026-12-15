
import db from "../config/db.js";

export async function crearPedidos({
  usuarioId,
  direccionEntrega,
  pedidos,
  zonaId,
  telefonoContacto,
  medioPago,
  notasEntrega,
}) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const pedidosCreados = [];

    let grupoPedidoId = null;
    let totalCompra = 0;
    let distanciaTotalKm = 0;
    let co2TotalAhorradoKg = 0;
    let cantidadTotalEnvases = 0;

    for (const pedido of pedidos) {
      const {
        restauranteId,
        restauranteNombre,
        productos,
        impactoCO2,
      } = pedido;

      // Obtener el transporte y su costo desde el factor usado para calcular el CO2.
      const [factores] = await connection.query(
        `SELECT tipo_transporte_ecobite, costo_envio
         FROM factores_co2
         WHERE id = ? AND activo = 1
         LIMIT 1`,
        [impactoCO2.factor_co2_id]
      );

      if (factores.length === 0) {
        throw new Error("No existe un factor activo para ese transporte");
      }

      const tipoTransporte = factores[0].tipo_transporte_ecobite;
      const costoEnvio = Number(factores[0].costo_envio);

      if (!Number.isFinite(costoEnvio) || costoEnvio < 0) {
        throw new Error("El costo de envío configurado no es válido");
      }

      // 1. Obtener los productos desde la base de datos.
      const ids = [
        ...new Set(productos.map((p) => p.producto_id)),
      ];

      const placeholders = ids.map(() => "?").join(",");

      const [productosDB] = await connection.query(
        `SELECT
          p.id,
          p.restaurante_id,
          p.nombre,
          p.precio,
          p.activo,
          p.tipo_envase_id,
          te.nombre AS tipo_envase
        FROM productos p
        LEFT JOIN tipos_envase te
          ON te.id = p.tipo_envase_id
        WHERE p.id IN (${placeholders})
        FOR UPDATE`,
        ids
      );

      if (productosDB.length !== ids.length) {
        throw new Error("Uno o más productos no existen");
      }

      const productosMap = new Map(
        productosDB.map((p) => [Number(p.id), p])
      );

      let totalPedido = 0;

      const detalles = [];
      const envasesPorTipo = new Map();

      // 2. Validar productos y calcular importes.
      for (const item of productos) {
        const producto = productosMap.get(
          Number(item.producto_id)
        );

        if (
          !producto ||
          Number(producto.restaurante_id) !==
            Number(restauranteId)
        ) {
          throw new Error(
            "Todos los productos deben pertenecer al restaurante seleccionado"
          );
        }

        if (!producto.activo) {
          throw new Error(
            `El producto ${producto.nombre} no está disponible`
          );
        }

        const precio = Number(producto.precio);

        const subtotal = Number(
          (precio * item.cantidad).toFixed(2)
        );

        totalPedido += subtotal;

        detalles.push({
          producto_id: Number(producto.id),
          nombre: producto.nombre,
          cantidad: item.cantidad,
          precio_unitario: precio,
          subtotal,
        });

        // 3. Agrupar envases.
        // Los productos sin tipo_envase_id no generan envases.
        if (producto.tipo_envase_id != null) {
          const tipoEnvaseId = Number(
            producto.tipo_envase_id
          );

          if (!envasesPorTipo.has(tipoEnvaseId)) {
            envasesPorTipo.set(tipoEnvaseId, {
              tipo_envase_id: tipoEnvaseId,
              tipo_envase: producto.tipo_envase,
              cantidad_envases: 0,
              plasticos_evitados_unidades: 0,
            });
          }

          const envase = envasesPorTipo.get(tipoEnvaseId);

          envase.cantidad_envases += item.cantidad;
          envase.plasticos_evitados_unidades += item.cantidad;
        }
      }

      // Calcular subtotal de productos y sumar el envío.
      const subtotalProductos = Number(totalPedido.toFixed(2));

      totalPedido = Number(
        (subtotalProductos + costoEnvio).toFixed(2)
      );

      const envases = [...envasesPorTipo.values()];

      const cantidadEnvasesPedido = envases.reduce(
        (total, envase) => total + Number(envase.cantidad_envases),
        0
      );

      cantidadTotalEnvases += cantidadEnvasesPedido;

      // 4. Crear el pedido.
      const [pedidoResult] = await connection.query(
        `INSERT INTO pedidos
          (
            usuario_id,
            restaurante_id,
            direccion_entrega,
            zona_id,
            telefono_contacto,
            medio_pago,
            notas_entrega,
            estado_pedido,
            total_pedido,
            costo_envio,
            grupo_pedido_id
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente', ?, ?, ?)`,
        [
          usuarioId,
          restauranteId,
          direccionEntrega,
          zonaId,
          telefonoContacto,
          medioPago,
          notasEntrega,
          totalPedido,
          costoEnvio,
          grupoPedidoId,
        ]
      );

      const pedidoId = Number(pedidoResult.insertId);

      // El primer pedido determina el ID del grupo.
      if (grupoPedidoId === null) {
        grupoPedidoId = pedidoId;

        await connection.query(
          `UPDATE pedidos
           SET grupo_pedido_id = ?
           WHERE id = ?`,
          [grupoPedidoId, pedidoId]
        );
      }

      // 5. Guardar los detalles del pedido.
      for (const detalle of detalles) {
        await connection.query(
          `INSERT INTO detalle_pedidos
            (
              pedido_id,
              producto_id,
              cantidad,
              precio_unitario,
              subtotal
            )
            VALUES (?, ?, ?, ?, ?)`,
          [
            pedidoId,
            detalle.producto_id,
            detalle.cantidad,
            detalle.precio_unitario,
            detalle.subtotal,
          ]
        );
      }

      // 6. Guardar la entrega y su impacto ambiental.
      await connection.query(
        `INSERT INTO entregas
          (
            pedido_id,
            restaurant_latitude,
            restaurant_longitude,
            usuario_latitude,
            usuario_longitude,
            distancia_km,
            co2_ahorrado_kg,
            factor_co2_id
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          pedidoId,
          impactoCO2.restaurant_latitude,
          impactoCO2.restaurant_longitude,
          impactoCO2.usuario_latitude,
          impactoCO2.usuario_longitude,
          impactoCO2.distancia_km,
          impactoCO2.co2_ahorrado_kg,
          impactoCO2.factor_co2_id,
        ]
      );

      // 7. Guardar los envases.
      for (const envase of envases) {
        await connection.query(
          `INSERT INTO envases
            (
              pedido_id,
              tipo_envase_id,
              cantidad_envases,
              plasticos_evitados_unidades
            )
            VALUES (?, ?, ?, ?)`,
          [
            pedidoId,
            envase.tipo_envase_id,
            envase.cantidad_envases,
            envase.plasticos_evitados_unidades,
          ]
        );
      }

      // 8. Preparar la respuesta de este restaurante.
      const pedidoCreado = {
        id: pedidoId,
        grupo_pedido_id: grupoPedidoId,
        restaurante_id: Number(restauranteId),
        restaurante_nombre: restauranteNombre,
        direccion_entrega: direccionEntrega,
        zona_id: zonaId,
        telefono_contacto: telefonoContacto,
        medio_pago: medioPago,
        notas_entrega: notasEntrega,
        estado_pedido: "pendiente",

        subtotal_productos: subtotalProductos,
        costo_envio: costoEnvio,
        tipo_transporte: tipoTransporte,
        total_pedido: totalPedido,

        productos: detalles,

        entrega: {
          distancia_km: Number(
            impactoCO2.distancia_km
          ),
          co2_ahorrado_kg: Number(
            impactoCO2.co2_ahorrado_kg
          ),
        },

        envases,
        cantidad_total_envases: cantidadEnvasesPedido,
        plasticos_evitados_unidades: cantidadEnvasesPedido,
      };

      pedidosCreados.push(pedidoCreado);

      totalCompra += totalPedido;

      distanciaTotalKm += Number(
        impactoCO2.distancia_km
      );

      co2TotalAhorradoKg += Number(
        impactoCO2.co2_ahorrado_kg
      );
    }

    // 9. Confirmar toda la compra.
    await connection.commit();

    return {
  compra: {
    grupo_pedido_id: grupoPedidoId,
    cantidad_pedidos: pedidosCreados.length,
    total_compra: Number(totalCompra.toFixed(2)),

    // Datos generales de la compra
    direccion_entrega: direccionEntrega,
    zona_id: zonaId,
    telefono_contacto: telefonoContacto,
    medio_pago: medioPago,
    notas_entrega: notasEntrega,

    // Impacto ambiental
    cantidad_total_envases: cantidadTotalEnvases,
    plasticos_evitados_unidades: cantidadTotalEnvases,
    distancia_total_km: Number(
      distanciaTotalKm.toFixed(2)
    ),
    co2_total_ahorrado_kg: Number(
      co2TotalAhorradoKg.toFixed(5)
    ),

    // Pedidos individuales por restaurante
    pedidos: pedidosCreados,
  },
};

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
}


export async function obtenerPedidosPorUsuario(usuarioId) {
  // 1. Obtener pedidos, productos y entregas.
  const [filas] = await db.query(
    `SELECT
       p.id AS pedido_id,
       p.grupo_pedido_id,
       p.restaurante_id,
       r.nombre AS restaurante_nombre,
       p.direccion_entrega,
       p.zona_id,
       p.telefono_contacto,
       p.medio_pago,
       p.notas_entrega,
       p.estado_pedido,
       p.total_pedido,
       p.costo_envio,
       fc.tipo_transporte_ecobite AS tipo_transporte,
       p.fecha_pedido,

       dp.id AS detalle_id,
       dp.producto_id,
       pr.nombre AS producto_nombre,
       dp.cantidad,
       dp.precio_unitario,
       dp.subtotal,

       e.distancia_km,
       e.co2_ahorrado_kg

     FROM pedidos p
     INNER JOIN restaurantes r
       ON r.id = p.restaurante_id
     LEFT JOIN detalle_pedidos dp
       ON dp.pedido_id = p.id
     LEFT JOIN productos pr
       ON pr.id = dp.producto_id
     LEFT JOIN entregas e
       ON e.pedido_id = p.id
     LEFT JOIN factores_co2 fc
       ON fc.id = e.factor_co2_id

     WHERE p.usuario_id = ?
     ORDER BY p.fecha_pedido DESC, p.id DESC, dp.id ASC`,
    [usuarioId]
  );

  const pedidosMap = new Map();

  for (const fila of filas) {
    if (!pedidosMap.has(fila.pedido_id)) {
      pedidosMap.set(fila.pedido_id, {
        id: fila.pedido_id,
        restaurante_id: fila.restaurante_id,
        grupo_pedido_id: fila.grupo_pedido_id,
        restaurante_nombre: fila.restaurante_nombre,
        direccion_entrega: fila.direccion_entrega,
        zona_id: fila.zona_id,
        telefono_contacto: fila.telefono_contacto,
        medio_pago: fila.medio_pago,
        notas_entrega: fila.notas_entrega,
        estado_pedido: fila.estado_pedido,

        subtotal_productos: Number(
          (Number(fila.total_pedido) - Number(fila.costo_envio ?? 0)).toFixed(2)
        ),
        costo_envio: Number(fila.costo_envio ?? 0),
        tipo_transporte: fila.tipo_transporte ?? null,
        total_pedido: Number(fila.total_pedido),

        fecha_pedido: fila.fecha_pedido,

        entrega: {
          distancia_km:
            fila.distancia_km == null
              ? null
              : Number(fila.distancia_km),
          co2_ahorrado_kg:
            fila.co2_ahorrado_kg == null
              ? 0
              : Number(fila.co2_ahorrado_kg),
        },

        productos: [],
        envases: [],
        cantidad_total_envases: 0,
        plasticos_evitados_unidades: 0,
      });
    }

    if (fila.detalle_id != null) {
      pedidosMap.get(fila.pedido_id).productos.push({
        producto_id: fila.producto_id,
        nombre: fila.producto_nombre,
        cantidad: Number(fila.cantidad),
        precio_unitario: Number(fila.precio_unitario),
        subtotal: Number(fila.subtotal),
      });
    }
  }

  const pedidos = Array.from(pedidosMap.values());

  // 2. Consultar envases por separado para no duplicar productos.
  if (pedidos.length > 0) {
    const pedidoIds = pedidos.map((pedido) => pedido.id);
    const placeholders = pedidoIds.map(() => "?").join(",");

    const [filasEnvases] = await db.query(
      `SELECT
         env.pedido_id,
         env.tipo_envase_id,
         te.nombre AS tipo_envase,
         env.cantidad_envases,
         env.plasticos_evitados_unidades
       FROM envases env
       INNER JOIN tipos_envase te
         ON te.id = env.tipo_envase_id
       WHERE env.pedido_id IN (${placeholders})
       ORDER BY env.pedido_id, env.tipo_envase_id`,
      pedidoIds
    );

    const pedidosPorId = new Map(
      pedidos.map((pedido) => [Number(pedido.id), pedido])
    );

    for (const fila of filasEnvases) {
      const pedido = pedidosPorId.get(Number(fila.pedido_id));

      if (!pedido) continue;

      const envase = {
        tipo_envase_id: Number(fila.tipo_envase_id),
        tipo_envase: fila.tipo_envase,
        cantidad_envases: Number(fila.cantidad_envases),
        plasticos_evitados_unidades: Number(
          fila.plasticos_evitados_unidades ?? 0
        ),
      };

      pedido.envases.push(envase);
      pedido.cantidad_total_envases += envase.cantidad_envases;
      pedido.plasticos_evitados_unidades +=
        envase.plasticos_evitados_unidades;
    }
  }

  // 3. Calcular impacto acumulado.
  const impactoTotal = pedidos.reduce(
    (total, pedido) => ({
      co2_ahorrado_kg:
        total.co2_ahorrado_kg + pedido.entrega.co2_ahorrado_kg,

      plasticos_evitados_unidades:
        total.plasticos_evitados_unidades +
        pedido.plasticos_evitados_unidades,
    }),
    {
      co2_ahorrado_kg: 0,
      plasticos_evitados_unidades: 0,
    }
  );

  return {
    impacto_total: {
      pedidos_realizados: pedidos.length,
      co2_ahorrado_kg: Number(
        impactoTotal.co2_ahorrado_kg.toFixed(5)
      ),
      plasticos_evitados_unidades:
        impactoTotal.plasticos_evitados_unidades,
    },
    pedidos,
  };
}


export async function obtenerDetallePedido(pedidoId, usuarioId) {
  // 1. Consultar el pedido, sus productos y su entrega.
  // No se unen envases aquí para evitar duplicar las líneas de productos.
  const [filas] = await db.query(
    `SELECT
       p.id AS pedido_id,
       p.usuario_id,
       p.restaurante_id,
       r.nombre AS restaurante_nombre,
       p.direccion_entrega,
       p.zona_id,
       p.telefono_contacto,
       p.medio_pago,
       p.notas_entrega,
       p.estado_pedido,
       p.total_pedido,
       p.costo_envio,
       fc.tipo_transporte_ecobite AS tipo_transporte,
       p.fecha_pedido,

       dp.id AS detalle_id,
       dp.producto_id,
       pr.nombre AS producto_nombre,
       dp.cantidad,
       dp.precio_unitario,
       dp.subtotal,

       e.distancia_km,
       e.co2_ahorrado_kg

     FROM pedidos p
     INNER JOIN restaurantes r
       ON r.id = p.restaurante_id
     LEFT JOIN detalle_pedidos dp
       ON dp.pedido_id = p.id
     LEFT JOIN productos pr
       ON pr.id = dp.producto_id
     LEFT JOIN entregas e
       ON e.pedido_id = p.id
     LEFT JOIN factores_co2 fc
       ON fc.id = e.factor_co2_id

     WHERE p.id = ?
       AND p.usuario_id = ?
     ORDER BY dp.id ASC`,
    [pedidoId, usuarioId]
  );

  if (filas.length === 0) {
    return null;
  }

  const primeraFila = filas[0];

  // 2. Consultar todos los envases del pedido.
  const [filasEnvases] = await db.query(
    `SELECT
       env.tipo_envase_id,
       te.nombre AS tipo_envase,
       env.cantidad_envases,
       env.plasticos_evitados_unidades
     FROM envases env
     INNER JOIN tipos_envase te
       ON te.id = env.tipo_envase_id
     WHERE env.pedido_id = ?
     ORDER BY env.tipo_envase_id`,
    [pedidoId]
  );

  const envases = filasEnvases.map((fila) => ({
    tipo_envase_id: Number(fila.tipo_envase_id),
    tipo_envase: fila.tipo_envase,
    cantidad_envases: Number(fila.cantidad_envases),
    plasticos_evitados_unidades: Number(
      fila.plasticos_evitados_unidades ?? 0
    ),
  }));

  const cantidadTotalEnvases = envases.reduce(
    (total, envase) => total + envase.cantidad_envases,
    0
  );

  const plasticosEvitados = envases.reduce(
    (total, envase) =>
      total + envase.plasticos_evitados_unidades,
    0
  );

  return {
    pedido: {
      id: Number(primeraFila.pedido_id),
      restaurante_id: Number(primeraFila.restaurante_id),
      restaurante_nombre: primeraFila.restaurante_nombre,
      direccion_entrega: primeraFila.direccion_entrega,
      zona_id: primeraFila.zona_id,
      telefono_contacto: primeraFila.telefono_contacto,
      medio_pago: primeraFila.medio_pago,
      notas_entrega: primeraFila.notas_entrega,
      estado_pedido: primeraFila.estado_pedido,

      subtotal_productos: Number(
        (Number(primeraFila.total_pedido) - Number(primeraFila.costo_envio ?? 0)).toFixed(2)
      ),
      costo_envio: Number(primeraFila.costo_envio ?? 0),
      tipo_transporte: primeraFila.tipo_transporte ?? null,
      total_pedido: Number(primeraFila.total_pedido),

      fecha_pedido: primeraFila.fecha_pedido,
    },

    productos: filas
      .filter((fila) => fila.detalle_id != null)
      .map((fila) => ({
        producto_id: Number(fila.producto_id),
        nombre: fila.producto_nombre,
        cantidad: Number(fila.cantidad),
        precio_unitario: Number(fila.precio_unitario),
        subtotal: Number(fila.subtotal),
      })),

    impacto_ambiental: {
      co2_ahorrado_kg:
        primeraFila.co2_ahorrado_kg == null
          ? 0
          : Number(primeraFila.co2_ahorrado_kg),

      distancia_km:
        primeraFila.distancia_km == null
          ? null
          : Number(primeraFila.distancia_km),

      envases,
      cantidad_total_envases: cantidadTotalEnvases,
      plasticos_evitados_unidades: plasticosEvitados,
    },
  };
}


export async function actualizarEstadoPedido({
  pedidoId,
  restauranteId,
  nuevoEstado,
}) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Comprobar que el pedido pertenece al restaurante.
    const [rows] = await connection.query(
      `SELECT id
       FROM pedidos
       WHERE id = ?
         AND restaurante_id = ?
       FOR UPDATE`,
      [pedidoId, restauranteId]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return { notFound: true };
    }

    await connection.query(
      `UPDATE pedidos
       SET estado_pedido = ?
       WHERE id = ?
         AND restaurante_id = ?`,
      [nuevoEstado, pedidoId, restauranteId]
    );

    await connection.commit();

    return {
      pedido: {
        id: Number(pedidoId),
        estado_pedido: nuevoEstado,
      },
    };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
}


export async function obtenerPedidosPorRestaurante(restauranteId) {
  const [filas] = await db.query(
    `SELECT
       p.id AS pedido_id,
       p.usuario_id,
       u.nombre AS cliente_nombre,
       u.email AS cliente_email,
       u.telefono AS cliente_telefono,
       p.restaurante_id,
       p.direccion_entrega,
       p.zona_id,
       p.telefono_contacto,
       p.medio_pago,
       p.notas_entrega,
       p.estado_pedido,
       p.total_pedido,
       p.costo_envio,
       fc.tipo_transporte_ecobite AS tipo_transporte,
       p.fecha_pedido,

       dp.id AS detalle_id,
       dp.producto_id,
       pr.nombre AS producto_nombre,
       dp.cantidad,
       dp.precio_unitario,
       dp.subtotal,

       e.distancia_km,
       e.co2_ahorrado_kg

     FROM pedidos p
     INNER JOIN users u
       ON u.id = p.usuario_id
     LEFT JOIN detalle_pedidos dp
       ON dp.pedido_id = p.id
     LEFT JOIN productos pr
       ON pr.id = dp.producto_id
     LEFT JOIN entregas e
       ON e.pedido_id = p.id
     LEFT JOIN factores_co2 fc
       ON fc.id = e.factor_co2_id

     WHERE p.restaurante_id = ?
     ORDER BY p.fecha_pedido DESC, p.id DESC, dp.id ASC`,
    [restauranteId]
  );

  const pedidosMap = new Map();

  for (const fila of filas) {
    if (!pedidosMap.has(fila.pedido_id)) {
      pedidosMap.set(fila.pedido_id, {
        id: Number(fila.pedido_id),
        usuario_id: Number(fila.usuario_id),
        cliente_nombre: fila.cliente_nombre,
        cliente_email: fila.cliente_email,
        cliente_telefono: fila.cliente_telefono,
        restaurante_id: Number(fila.restaurante_id),
        direccion_entrega: fila.direccion_entrega,
        zona_id: fila.zona_id,
        telefono_contacto: fila.telefono_contacto,
        medio_pago: fila.medio_pago,
        notas_entrega: fila.notas_entrega,
        estado_pedido: fila.estado_pedido,

        subtotal_productos: Number(
          (Number(fila.total_pedido) - Number(fila.costo_envio ?? 0)).toFixed(2)
        ),
        costo_envio: Number(fila.costo_envio ?? 0),
        tipo_transporte: fila.tipo_transporte ?? null,
        total_pedido: Number(fila.total_pedido),

        fecha_pedido: fila.fecha_pedido,

        entrega: {
          distancia_km:
            fila.distancia_km == null
              ? null
              : Number(fila.distancia_km),
          co2_ahorrado_kg:
            fila.co2_ahorrado_kg == null
              ? 0
              : Number(fila.co2_ahorrado_kg),
        },

        productos: [],
      });
    }

    if (fila.detalle_id != null) {
      pedidosMap.get(fila.pedido_id).productos.push({
        producto_id: Number(fila.producto_id),
        nombre: fila.producto_nombre,
        cantidad: Number(fila.cantidad),
        precio_unitario: Number(fila.precio_unitario),
        subtotal: Number(fila.subtotal),
      });
    }
  }

  return Array.from(pedidosMap.values());
}


// Cancelar pedido desde el usuario
export async function cancelarPedidoUsuario(pedidoId, usuarioId) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Buscar el pedido y bloquearlo durante la transacción.
    const [rows] = await connection.query(
      `SELECT id, estado_pedido
       FROM pedidos
       WHERE id = ?
         AND usuario_id = ?
       FOR UPDATE`,
      [pedidoId, usuarioId]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return { notFound: true };
    }

    // Solo se pueden cancelar pedidos pendientes.
    if (rows[0].estado_pedido !== "pendiente") {
      await connection.rollback();
      return {
        notCancellable: true,
        estadoActual: rows[0].estado_pedido,
      };
    }

    await connection.query(
      `UPDATE pedidos
       SET estado_pedido = 'cancelado'
       WHERE id = ?
         AND usuario_id = ?`,
      [pedidoId, usuarioId]
    );

    await connection.commit();

    return {
      pedido: {
        id: Number(pedidoId),
        estado_pedido: "cancelado",
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
