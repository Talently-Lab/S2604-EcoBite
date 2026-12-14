import db from "../config/db.js";

const DIAS_SEMANA = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

// Obtener todos los restaurantes, activos y desactivados
export async function getAllRestaurants() {
  const [restaurants] = await db.query(
  `SELECT
      r.*,
      u.email AS email_contacto,

      COALESCE(pedidos.cantidad_pedidos, 0) AS cantidad_pedidos,

      COALESCE(co2.co2_total_ahorrado, 0) AS co2_total_ahorrado,

      (
        SELECT z.nombre
        FROM restaurante_zonas rz
        INNER JOIN zonas_cobertura z
          ON z.id = rz.zona_id
        WHERE rz.restaurante_id = r.id
        LIMIT 1
      ) AS zona

    FROM restaurantes r

    LEFT JOIN users u
      ON u.id = r.usuario_id

    LEFT JOIN (
      SELECT
        restaurante_id,
        COUNT(*) AS cantidad_pedidos
      FROM pedidos
      GROUP BY restaurante_id
    ) pedidos
      ON pedidos.restaurante_id = r.id

    LEFT JOIN (
      SELECT
        p.restaurante_id,
        SUM(
          CASE
            WHEN p.estado_pedido = 'entregado'
            THEN e.co2_ahorrado_kg
            ELSE 0
          END
        ) AS co2_total_ahorrado
      FROM pedidos p
      LEFT JOIN entregas e
        ON e.pedido_id = p.id
      GROUP BY p.restaurante_id
    ) co2
      ON co2.restaurante_id = r.id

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
      activo: Boolean(restaurant.activo),
      co2_total_ahorrado: Number(restaurant.co2_total_ahorrado),
      horarios: horariosCompletos,
    };
  });
}

// Cambiar el estado de un restaurante
export async function updateRestaurantStatus(restauranteId, activo) {
  const [result] = await db.query(
    `UPDATE restaurantes
     SET activo = ?
     WHERE id = ?`,
    [activo, restauranteId]
  );

  if (result.affectedRows === 0) {
    const [rows] = await db.query(
      `SELECT id, activo
       FROM restaurantes
       WHERE id = ?`,
      [restauranteId]
    );

    return rows[0] ?? null;
  }

  const [rows] = await db.query(
    `SELECT id, activo
     FROM restaurantes
     WHERE id = ?`,
    [restauranteId]
  );

  return rows[0] ?? null;
}


export async function updateRestaurantBadge(restauranteId, badges) {
  const [result] = await db.query(
    `UPDATE restaurantes
     SET badge_sustentabilidad = ?
     WHERE id = ?`,
    [
      badges === null ? null : JSON.stringify(badges),
      restauranteId
    ]
  );

  // Si no se modificó ninguna fila, verificamos si el restaurante existe.
  if (result.affectedRows === 0) {
    const [existingRestaurant] = await db.query(
      `SELECT id
       FROM restaurantes
       WHERE id = ?`,
      [restauranteId]
    );

    if (existingRestaurant.length === 0) {
      return null;
    }
  }

  const [rows] = await db.query(
    `SELECT id, badge_sustentabilidad
     FROM restaurantes
     WHERE id = ?`,
    [restauranteId]
  );

  if (rows.length === 0) {
    return null;
  }

  return {
    ...rows[0],
    badge_sustentabilidad:
      rows[0].badge_sustentabilidad === null
        ? null
        : typeof rows[0].badge_sustentabilidad === "string"
          ? JSON.parse(rows[0].badge_sustentabilidad)
          : rows[0].badge_sustentabilidad
  };
}

// Asignar una categoría a un restaurante
export async function assignRestaurantCategory(
  restauranteId,
  categoriaId
) {
  // Comprobar que la categoría exista
  const [categorias] = await db.query(
    `SELECT id, nombre
     FROM categoria_restaurante
     WHERE id = ?`,
    [categoriaId]
  );

  if (categorias.length === 0) {
    return { categoryNotFound: true };
  }

  // Comprobar que el restaurante exista
  const [restaurantes] = await db.query(
    `SELECT id
     FROM restaurantes
     WHERE id = ?`,
    [restauranteId]
  );

  if (restaurantes.length === 0) {
    return null;
  }

  // Asignar categoría
  await db.query(
    `UPDATE restaurantes
     SET categoria_restaurante_id = ?
     WHERE id = ?`,
    [categoriaId, restauranteId]
  );

  return {
    id: Number(restauranteId),
    categoria_restaurante_id: Number(categoriaId),
    categoria: categorias[0].nombre,
  };
}

// Eliminar la categoría asignada a un restaurante
export async function deleteRestaurantCategory(restauranteId) {
  const [restaurantes] = await db.query(
    `SELECT id
     FROM restaurantes
     WHERE id = ?`,
    [restauranteId]
  );

  if (restaurantes.length === 0) {
    return null;
  }

  await db.query(
    `UPDATE restaurantes
     SET categoria_restaurante_id = NULL
     WHERE id = ?`,
    [restauranteId]
  );

  return {
    id: Number(restauranteId),
    categoria_restaurante_id: null,
  };
}

// Obtener todas las zonas de cobertura
export async function getAllZones() {
  const [zones] = await db.query(
    `SELECT id, nombre, created_at
     FROM zonas_cobertura
     ORDER BY nombre ASC`
  );

  return zones;
}

// Crear una zona de cobertura
export async function createZone(nombre) {
  const [result] = await db.query(
    `INSERT INTO zonas_cobertura (nombre)
     VALUES (?)`,
    [nombre]
  );

  const [rows] = await db.query(
    `SELECT id, nombre, created_at
     FROM zonas_cobertura
     WHERE id = ?`,
    [result.insertId]
  );

  return rows[0];
}

// Eliminar una zona de cobertura
export async function deleteZone(zonaId) {
  const [result] = await db.query(
    `DELETE FROM zonas_cobertura
     WHERE id = ?`,
    [zonaId]
  );

  return result.affectedRows > 0;
}


// Obtener todas las categorías de restaurantes
export async function getAllRestaurantCategories() {
  const [categories] = await db.query(
    `SELECT id, nombre
     FROM categoria_restaurante
     ORDER BY nombre ASC`
  );

  return categories;
}

// Obtener métricas mensuales del panel administrativo
export async function getDashboardMetrics() {
  const [rows] = await db.query(
    `SELECT
        COALESCE(
          SUM(
            CASE
              WHEN estado_pedido = 'entregado'
              THEN total_pedido
              ELSE 0
            END
          ), 0
        ) AS ventas_mes,

        COUNT(*) AS pedidos_mes,

        COALESCE(
          (
            SELECT SUM(e.co2_ahorrado_kg)
            FROM entregas e
            INNER JOIN pedidos p
              ON p.id = e.pedido_id
            WHERE p.estado_pedido = 'entregado'
              AND p.fecha_pedido >= DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')
              AND p.fecha_pedido < DATE_ADD(
                DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01'),
                INTERVAL 1 MONTH
              )
          ), 0
        ) AS co2_ahorrado_mes

      FROM pedidos
      WHERE fecha_pedido >= DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')
        AND fecha_pedido < DATE_ADD(
          DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01'),
          INTERVAL 1 MONTH
        )`
  );

  return {
    ventas_mes: Number(rows[0].ventas_mes),
    pedidos_mes: Number(rows[0].pedidos_mes),
    co2_ahorrado_mes: Number(rows[0].co2_ahorrado_mes)
  };
}