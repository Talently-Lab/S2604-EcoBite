
import db from "../config/db.js";

// Constantes del día de la semana
const DIAS_SEMANA = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

// Crear restaurante
export async function createRestaurant({
  usuario_id,
  nombre,
  direccion,
  latitud,
  longitud,
}) {
  const [result] = await db.query(
    `INSERT INTO restaurantes
     (
       usuario_id,
       nombre,
       direccion,
       latitud,
       longitud,
       activo
     )
     VALUES (?, ?, ?, ?, ?, FALSE)`,
    [usuario_id, nombre, direccion, latitud, longitud]
  );

  const [rows] = await db.query(
    `SELECT * FROM restaurantes WHERE id = ?`,
    [result.insertId]
  );

  return rows[0];
}

// Obtener todos los restaurantes activos y sus horarios
export async function getRestaurants() {
  const [restaurants] = await db.query(
    `SELECT
       r.*,
       cr.nombre AS categoria,
       COALESCE(
         SUM(
           CASE
             WHEN p.estado_pedido = 'entregado'
             THEN e.co2_ahorrado_kg
             ELSE 0
           END
         ), 0
       ) AS co2_total_ahorrado
     FROM restaurantes r

     LEFT JOIN categoria_restaurante cr
       ON cr.id = r.categoria_restaurante_id

     LEFT JOIN pedidos p
       ON p.restaurante_id = r.id

     LEFT JOIN entregas e
       ON e.pedido_id = p.id

     WHERE r.activo = 1
     GROUP BY r.id
     ORDER BY r.id DESC`
  );

  if (restaurants.length === 0) {
    return [];
  }

  const restaurantIds = restaurants.map(
    (restaurant) => restaurant.id
  );

  const [horarios] = await db.query(
    `SELECT
       restaurante_id,
       dia_semana,
       hora_apertura,
       hora_cierre
     FROM horarios_restaurante
     WHERE restaurante_id IN (?)
     ORDER BY restaurante_id, dia_semana ASC`,
    [restaurantIds]
  );

  const horariosPorRestaurante = new Map();

  for (const horario of horarios) {
    const restauranteId = Number(horario.restaurante_id);

    if (!horariosPorRestaurante.has(restauranteId)) {
      horariosPorRestaurante.set(restauranteId, new Map());
    }

    horariosPorRestaurante
      .get(restauranteId)
      .set(Number(horario.dia_semana), horario);
  }

  return restaurants.map((restaurant) => {
    const horariosGuardados =
      horariosPorRestaurante.get(Number(restaurant.id)) ?? new Map();

    const horariosCompletos = DIAS_SEMANA.map((dia, index) => {
      const horario = horariosGuardados.get(index);

      return {
        dia_semana: index,
        dia,
        hora_apertura: horario?.hora_apertura ?? null,
        hora_cierre: horario?.hora_cierre ?? null,
      };
    });

    return {
      ...restaurant,
      co2_total_ahorrado: Number(restaurant.co2_total_ahorrado),
      horarios: horariosCompletos,
    };
  });
}

// Obtener el restaurante por ID
export async function getRestaurantById(id) {
  const [rows] = await db.query(
    `SELECT
      r.*,
      cr.nombre AS categoria,

      COALESCE(impacto.co2_total_ahorrado, 0)
        AS co2_total_ahorrado,

      COALESCE(envases.cantidad_total_envases, 0)
        AS cantidad_total_envases,

      COALESCE(envases.envases_biodegradables, 0)
        AS envases_biodegradables_entregados,

      COALESCE(envases.envases_compostables, 0)
        AS envases_compostables_entregados,

      COALESCE(envases.envases_reutilizables, 0)
        AS envases_reutilizables_entregados

    FROM restaurantes r

    LEFT JOIN categoria_restaurante cr
      ON cr.id = r.categoria_restaurante_id

    LEFT JOIN (
      SELECT
        p.restaurante_id,
        SUM(e.co2_ahorrado_kg) AS co2_total_ahorrado
      FROM pedidos p
      INNER JOIN entregas e
        ON e.pedido_id = p.id
      WHERE p.estado_pedido = 'entregado'
      GROUP BY p.restaurante_id
    ) impacto
      ON impacto.restaurante_id = r.id

    LEFT JOIN (
      SELECT
        p.restaurante_id,

        SUM(env.cantidad_envases)
          AS cantidad_total_envases,

        SUM(
          CASE
            WHEN env.tipo_envase_id = 1
            THEN env.cantidad_envases
            ELSE 0
          END
        ) AS envases_biodegradables,

        SUM(
          CASE
            WHEN env.tipo_envase_id = 2
            THEN env.cantidad_envases
            ELSE 0
          END
        ) AS envases_compostables,

        SUM(
          CASE
            WHEN env.tipo_envase_id = 3
            THEN env.cantidad_envases
            ELSE 0
          END
        ) AS envases_reutilizables

      FROM pedidos p
      INNER JOIN envases env
        ON env.pedido_id = p.id
      WHERE p.estado_pedido = 'entregado'
      GROUP BY p.restaurante_id
    ) envases
      ON envases.restaurante_id = r.id

    WHERE r.id = ?
      AND r.activo = 1`,
    [id]
  );

  if (!rows[0]) return null;

  const [horariosRows] = await db.query(
    `SELECT
      dia_semana,
      hora_apertura,
      hora_cierre
    FROM horarios_restaurante
    WHERE restaurante_id = ?
    ORDER BY dia_semana ASC`,
    [id]
  );

  return {
    ...rows[0],

    co2_total_ahorrado: Number(rows[0].co2_total_ahorrado),

    cantidad_total_envases: Number(
      rows[0].cantidad_total_envases
    ),

    envases_biodegradables_entregados: Number(
      rows[0].envases_biodegradables_entregados
    ),

    envases_compostables_entregados: Number(
      rows[0].envases_compostables_entregados
    ),

    envases_reutilizables_entregados: Number(
      rows[0].envases_reutilizables_entregados
    ),

    horarios: horariosRows,
  };
}

// Obtener restaurante por usuario
export async function getRestaurantByUserId(userId) {
  const [rows] = await db.query(
    `SELECT
      r.*,

      COALESCE(
        SUM(
          CASE
            WHEN p.estado_pedido = 'entregado'
            THEN e.co2_ahorrado_kg
            ELSE 0
          END
        ), 0
      ) AS co2_total_ahorrado,

      (
        SELECT COALESCE(SUM(e2.cantidad_envases), 0)
        FROM pedidos p2
        INNER JOIN envases e2 ON e2.pedido_id = p2.id
        WHERE p2.restaurante_id = r.id
          AND p2.estado_pedido = 'entregado'
          AND e2.tipo_envase_id = 1
      ) AS envases_biodegradables_entregados,

      (
        SELECT COALESCE(SUM(e2.cantidad_envases), 0)
        FROM pedidos p2
        INNER JOIN envases e2 ON e2.pedido_id = p2.id
        WHERE p2.restaurante_id = r.id
          AND p2.estado_pedido = 'entregado'
          AND e2.tipo_envase_id = 2
      ) AS envases_compostables_entregados,

      (
        SELECT COALESCE(SUM(e2.cantidad_envases), 0)
        FROM pedidos p2
        INNER JOIN envases e2 ON e2.pedido_id = p2.id
        WHERE p2.restaurante_id = r.id
          AND p2.estado_pedido = 'entregado'
          AND e2.tipo_envase_id = 3
      ) AS envases_reutilizables_entregados

    FROM restaurantes r
    LEFT JOIN pedidos p ON p.restaurante_id = r.id
    LEFT JOIN entregas e ON e.pedido_id = p.id
    WHERE r.usuario_id = ?
      AND r.activo = TRUE
    GROUP BY r.id`,
    [userId]
  );

  if (!rows[0]) return null;

  return {
    ...rows[0],
    co2_total_ahorrado: Number(rows[0].co2_total_ahorrado),
    envases_biodegradables_entregados: Number(
      rows[0].envases_biodegradables_entregados
    ),
    envases_compostables_entregados: Number(
      rows[0].envases_compostables_entregados
    ),
    envases_reutilizables_entregados: Number(
      rows[0].envases_reutilizables_entregados
    ),
  };
}

// Obtener menú
export async function getRestaurantMenu(id) {
  const [rows] = await db.query(
    `SELECT
       p.id,
       p.restaurante_id,
       p.nombre,
       p.descripcion,
       p.precio,
       p.imagen_url,
       p.tipo_envase_id,
       te.nombre AS tipo_envase,
       p.categoria_producto_id,
       cp.nombre AS categoria
     FROM productos p
     INNER JOIN tipos_envase te
       ON te.id = p.tipo_envase_id
     INNER JOIN categoria_producto cp
       ON cp.id = p.categoria_producto_id
     WHERE p.restaurante_id = ?
       AND p.activo = TRUE
     ORDER BY p.nombre ASC`,
    [id]
  );

  return rows;
}

// Consultar los horarios de los siete días del restaurante
export async function getRestaurantSchedule(restauranteId) {
  const [rows] = await db.query(
    `SELECT
       dia_semana,
       hora_apertura,
       hora_cierre
     FROM horarios_restaurante
     WHERE restaurante_id = ?
     ORDER BY dia_semana ASC`,
    [restauranteId]
  );

  const horariosGuardados = new Map(
    rows.map((horario) => [
      Number(horario.dia_semana),
      horario,
    ])
  );

  return DIAS_SEMANA.map((dia, index) => {
    const horario = horariosGuardados.get(index);

    return {
      dia_semana: index,
      dia,
      hora_apertura: horario?.hora_apertura ?? null,
      hora_cierre: horario?.hora_cierre ?? null,
    };
  });
}

// Guardar o actualizar los horarios del restaurante
export async function saveRestaurantSchedule(restauranteId, horarios) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    for (const horario of horarios) {
      await connection.query(
        `INSERT INTO horarios_restaurante (
           restaurante_id,
           dia_semana,
           hora_apertura,
           hora_cierre
         )
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           hora_apertura = VALUES(hora_apertura),
           hora_cierre = VALUES(hora_cierre)`,
        [
          restauranteId,
          horario.dia_semana,
          horario.hora_apertura,
          horario.hora_cierre,
        ]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Actualizar el perfil del restaurante y reemplazar su zona, si se indicó.
export async function updateRestaurantProfile({
  restauranteId,
  nombre,
  direccion,
  latitud,
  longitud,
  descripcion,
  imagen_url,
  zona_id,
}) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    if (zona_id !== undefined) {
      const [zonas] = await connection.query(
        `SELECT id
         FROM zonas_cobertura
         WHERE id = ?`,
        [zona_id]
      );

      if (zonas.length === 0) {
        await connection.rollback();
        return { zoneNotFound: true };
      }
    }

    const campos = [
      ["nombre", nombre],
      ["direccion", direccion],
      ["latitud", latitud],
      ["longitud", longitud],
      ["descripcion", descripcion],
      ["imagen_url", imagen_url],
    ].filter(([, valor]) => valor !== undefined);

    if (campos.length > 0) {
      const columnas = campos
        .map(([columna]) => `${columna} = ?`)
        .join(", ");

      await connection.query(
        `UPDATE restaurantes
         SET ${columnas}
         WHERE id = ?`,
        [...campos.map(([, valor]) => valor), restauranteId]
      );
    }

    if (zona_id !== undefined) {
      await connection.query(
        `DELETE FROM restaurante_zonas
         WHERE restaurante_id = ?`,
        [restauranteId]
      );

      await connection.query(
        `INSERT INTO restaurante_zonas (restaurante_id, zona_id)
         VALUES (?, ?)`,
        [restauranteId, zona_id]
      );
    }

    await connection.commit();

    const [rows] = await connection.query(
      `SELECT
         r.*,
         (
           SELECT rz.zona_id
           FROM restaurante_zonas rz
           WHERE rz.restaurante_id = r.id
           LIMIT 1
         ) AS zona_id
       FROM restaurantes r
       WHERE r.id = ?`,
      [restauranteId]
    );

    return rows[0] ?? null;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Actualizar la zona de cobertura del restaurante
export async function actualizarZonaRestaurante(usuarioId, zonaId) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [restaurantes] = await connection.query(
      `SELECT id
       FROM restaurantes
       WHERE usuario_id = ?`,
      [usuarioId]
    );

    if (restaurantes.length === 0) {
      await connection.rollback();
      return { restaurantNotFound: true };
    }

    const restauranteId = restaurantes[0].id;

    const [zonas] = await connection.query(
      `SELECT id
       FROM zonas_cobertura
       WHERE id = ?`,
      [zonaId]
    );

    if (zonas.length === 0) {
      await connection.rollback();
      return { zoneNotFound: true };
    }

    await connection.query(
      `DELETE FROM restaurante_zonas
       WHERE restaurante_id = ?`,
      [restauranteId]
    );

    await connection.query(
      `INSERT INTO restaurante_zonas (restaurante_id, zona_id)
       VALUES (?, ?)`,
      [restauranteId, zonaId]
    );

    await connection.commit();

    return {
      restaurante_id: restauranteId,
      zona_id: zonaId,
    };
    
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
