import {
  getAllRestaurants,
  updateRestaurantStatus,
  updateRestaurantBadge,
  assignRestaurantCategory,
  deleteRestaurantCategory,
  getAllZones,
  createZone,
  deleteZone,
  getAllRestaurantCategories,
  getDashboardMetrics
} from "../repositories/admin.repository.js";

// Listar todos los restaurantes
export async function getAllRestaurantsController(req, res) {
  try {
    const restaurants = await getAllRestaurants();

    return res.status(200).json({
      total: restaurants.length,
      restaurantes: restaurants,
    });
  } catch (error) {
    console.error("Error al obtener todos los restaurantes:", error);

    return res.status(500).json({
      message: "Error al obtener los restaurantes",
    });
  }
}
// Cambiar el estado de un restaurante (activar/desactivar)
export async function updateRestaurantStatusController(req, res) {
  try {
    const { id } = req.params;
    const { activo } = req.body;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID de restaurante inválido",
      });
    }

    if (typeof activo !== "boolean") {
      return res.status(400).json({
        message: "El campo activo debe ser true o false",
      });
    }

    const restaurant = await updateRestaurantStatus(
      Number(id),
      activo
    );

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurante no encontrado",
      });
    }

    return res.status(200).json({
      message: activo
        ? "Restaurante activado correctamente"
        : "Restaurante desactivado correctamente",
      restaurante: {
        id: restaurant.id,
        activo: Boolean(restaurant.activo),
      },
    });
  } catch (error) {
    console.error("Error al actualizar el estado del restaurante:", error);

    return res.status(500).json({
      message: "Error al actualizar el estado del restaurante",
    });
  }
}


export async function updateRestaurantBadgeController(req, res) {
  try {
    const { id } = req.params;
    const { badge_sustentabilidad } = req.body;

    // Validar ID
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID de restaurante inválido"
      });
    }

    // Validar que se haya enviado el campo
    if (!Object.hasOwn(req.body, "badge_sustentabilidad")) {
      return res.status(400).json({
        message: "Debes enviar badge_sustentabilidad"
      });
    }

    const badgesPermitidos = [
    "biodegradable",
    "SinEmisiones",
    "ecofriendly"
    ];

    // Permitir null para quitar todos los badges
    if (
      badge_sustentabilidad !== null &&
      !Array.isArray(badge_sustentabilidad)
    ) {
      return res.status(400).json({
        message: "Los badges deben enviarse como un arreglo o null"
      });
    }

    if (
      Array.isArray(badge_sustentabilidad) &&
      (
        !badge_sustentabilidad.every((badge) =>
          badgesPermitidos.includes(badge)
        ) ||
        new Set(badge_sustentabilidad).size !== badge_sustentabilidad.length
      )
    ) {
      return res.status(400).json({
        message: "Los badges permitidos son SinEmisiones, biodegradable y ecofriendly"
      });
    }

    const restaurante = await updateRestaurantBadge(
      Number(id),
      badge_sustentabilidad
    );

    if (!restaurante) {
      return res.status(404).json({
        message: "Restaurante no encontrado"
      });
    }

    return res.status(200).json({
      message: "Badges de sustentabilidad actualizados correctamente",
      restaurante
    });

  } catch (error) {
    console.error("Error al actualizar badges:", error);

    return res.status(500).json({
      message: "Error al actualizar los badges del restaurante"
    });
  }
}


// Asignar categoría a un restaurante
export async function assignRestaurantCategoryController(req, res) {
  try {
    const { id } = req.params;
    const { categoria_restaurante_id } = req.body;

    // Validar ID del restaurante
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID de restaurante inválido",
      });
    }

    // Validar ID de categoría
    if (
      !Number.isInteger(Number(categoria_restaurante_id)) ||
      Number(categoria_restaurante_id) <= 0
    ) {
      return res.status(400).json({
        message: "Debes enviar un ID de categoría válido",
      });
    }

    const resultado = await assignRestaurantCategory(
      Number(id),
      Number(categoria_restaurante_id)
    );

    if (!resultado) {
      return res.status(404).json({
        message: "Restaurante no encontrado",
      });
    }

    if (resultado.categoryNotFound) {
      return res.status(404).json({
        message: "Categoría de restaurante no encontrada",
      });
    }

    return res.status(200).json({
      message: "Categoría asignada correctamente",
      restaurante: resultado,
    });

  } catch (error) {
    console.error("Error al asignar categoría:", error);

    return res.status(500).json({
      message: "Error al asignar la categoría al restaurante",
    });
  }
}

// Eliminar categoría de un restaurante
export async function deleteRestaurantCategoryController(req, res) {
  try {
    const { id } = req.params;

    // Validar ID del restaurante
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID de restaurante inválido",
      });
    }

    const resultado = await deleteRestaurantCategory(Number(id));

    if (!resultado) {
      return res.status(404).json({
        message: "Restaurante no encontrado",
      });
    }

    return res.status(200).json({
      message: "Categoría eliminada del restaurante correctamente",
      restaurante: resultado,
    });

  } catch (error) {
    console.error("Error al eliminar categoría:", error);

    return res.status(500).json({
      message: "Error al eliminar la categoría del restaurante",
    });
  }
}

// Listar zonas de cobertura
export async function getAllZonesController(req, res) {
  try {
    const zones = await getAllZones();

    return res.status(200).json({
      total: zones.length,
      zonas: zones
    });
  } catch (error) {
    console.error("Error al obtener las zonas:", error);

    return res.status(500).json({
      message: "Error al obtener las zonas de cobertura"
    });
  }
}

// Crear una zona de cobertura
export async function createZoneController(req, res) {
  try {
    const { nombre } = req.body;

    if (
      typeof nombre !== "string" ||
      !nombre.trim()
    ) {
      return res.status(400).json({
        message: "El nombre de la zona es obligatorio"
      });
    }

    const nombreNormalizado = nombre.trim();

    if (nombreNormalizado.length > 100) {
      return res.status(400).json({
        message: "El nombre no puede superar los 100 caracteres"
      });
    }

    const zone = await createZone(nombreNormalizado);

    return res.status(201).json({
      message: "Zona de cobertura creada correctamente",
      zona: zone
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Ya existe una zona con ese nombre"
      });
    }

    console.error("Error al crear la zona:", error);

    return res.status(500).json({
      message: "Error al crear la zona de cobertura"
    });
  }
}

// Eliminar una zona de cobertura
export async function deleteZoneController(req, res) {
  try {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID de zona inválido"
      });
    }

    const deleted = await deleteZone(Number(id));

    if (!deleted) {
      return res.status(404).json({
        message: "Zona de cobertura no encontrada"
      });
    }

    return res.status(200).json({
      message: "Zona de cobertura eliminada correctamente"
    });
  } catch (error) {
    console.error("Error al eliminar la zona:", error);

    return res.status(500).json({
      message: "Error al eliminar la zona de cobertura"
    });
  }
}

// Listar categorías de restaurantes
export async function getAllRestaurantCategoriesController(req, res) {
  try {
    const categories = await getAllRestaurantCategories();

    return res.status(200).json({
      total: categories.length,
      categorias: categories
    });

  } catch (error) {
    console.error("Error al obtener las categorías:", error);

    return res.status(500).json({
      message: "Error al obtener las categorías de restaurantes"
    });
  }
};

// Obtener métricas del panel administrativo
export async function getDashboardMetricsController(req, res) {
  try {
    const metrics = await getDashboardMetrics();

    return res.status(200).json({
      metricas: metrics
    });

  } catch (error) {
    console.error("Error al obtener las métricas:", error);

    return res.status(500).json({
      message: "Error al obtener las métricas del panel"
    });
  }
};