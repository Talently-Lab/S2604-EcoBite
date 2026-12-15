import { actualizarDireccionUsuario, obtenerDireccionUsuario, obtenerZonasCobertura, actualizarNombreUsuario,  actualizarTelefonoUsuario, actualizarPerfilUsuario, actualizarZonaUsuario } from "../repositories/user.repository.js";
import { geocodeAddress } from "../services/geocoding.service.js";

export async function obtenerZonasController(req, res) {
  try {
    const zonas = await obtenerZonasCobertura();

    return res.status(200).json(zonas);
  } catch (error) {
    console.error("Error al obtener las zonas de cobertura:", error);

    return res.status(500).json({
      message: "Error al obtener las zonas de cobertura"
    });
  }
}

export async function actualizarDireccionController(req, res) {
  try {
    const usuarioId = req.user.id;
    const { direccion } = req.body;

    if (!direccion || typeof direccion !== "string" || !direccion.trim()) {
      return res.status(400).json({
        message: "La dirección es obligatoria"
      });
    }

    const direccionNormalizada = direccion.trim();

    const coordenadas = await geocodeAddress(direccionNormalizada);

    if (!coordenadas) {
      return res.status(400).json({
        message: "No se pudo encontrar la dirección"
      });
    }

    const actualizado = await actualizarDireccionUsuario(
      usuarioId,
      direccionNormalizada,
      coordenadas.latitud,
      coordenadas.longitud
    );

    if (!actualizado) {
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    return res.status(200).json({
      message: "Dirección actualizada correctamente",
      direccion: direccionNormalizada,
      latitud: coordenadas.latitud,
      longitud: coordenadas.longitud
    });

  } catch (error) {
    console.error("Error al actualizar dirección:", error);

    return res.status(500).json({
      message: "Error al actualizar la dirección"
    });
  }
}



export async function obtenerDireccionController(req, res) {
  try {
    const usuarioId = req.user.id;

    const direccion = await obtenerDireccionUsuario(usuarioId);

    if (!direccion) {
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    return res.status(200).json(direccion);

  } catch (error) {
    console.error("Error al obtener dirección:", error);

    return res.status(500).json({
      message: "Error al obtener la dirección"
    });
  }
}

export async function actualizarNombreController(req, res) {
  try {
    const usuarioId = req.user.id;
    const { nombre } = req.body;

    if (
      typeof nombre !== "string" ||
      !nombre.trim()
    ) {
      return res.status(400).json({
        message: "El nombre es obligatorio"
      });
    }

    const nombreNormalizado = nombre.trim();

    if (nombreNormalizado.length < 2) {
      return res.status(400).json({
        message: "El nombre debe tener al menos 2 caracteres"
      });
    }

    if (nombreNormalizado.length > 100) {
      return res.status(400).json({
        message: "El nombre no puede superar los 100 caracteres"
      });
    }

    const actualizado = await actualizarNombreUsuario(
      usuarioId,
      nombreNormalizado
    );

    if (!actualizado) {
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    return res.status(200).json({
      message: "Nombre actualizado correctamente",
      nombre: nombreNormalizado
    });

  } catch (error) {
    console.error("Error al actualizar nombre:", error);

    return res.status(500).json({
      message: "Error al actualizar el nombre"
    });
  }
}

export async function actualizarTelefonoController(req, res) {
  try {
    const usuarioId = req.user.id;
    const { telefono } = req.body;

    if (
      typeof telefono !== "string" ||
      !telefono.trim()
    ) {
      return res.status(400).json({
        message: "El teléfono es obligatorio"
      });
    }

    const telefonoNormalizado = telefono.trim();

    if (telefonoNormalizado.length > 30) {
      return res.status(400).json({
        message: "El teléfono no puede superar los 30 caracteres"
      });
    }

    await actualizarTelefonoUsuario(
      usuarioId,
      telefonoNormalizado
    );

    return res.status(200).json({
      message: "Teléfono actualizado correctamente",
      telefono: telefonoNormalizado
    });

  } catch (error) {
    console.error("Error al actualizar teléfono:", error);

    return res.status(500).json({
      message: "Error al actualizar el teléfono"
    });
  }
}

export async function actualizarPerfilController(req, res) {
  try {
    const usuarioId = req.user.id;
    const body = req.body ?? {};
    const { nombre, telefono, direccion, zona_id } = body;

    if (typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        message: "Los datos del perfil no son válidos"
      });
    }

    const datos = {};

    // Nombre
    if (nombre !== undefined) {
      if (typeof nombre !== "string" || !nombre.trim()) {
        return res.status(400).json({
          message: "El nombre no es válido"
        });
      }

      const nombreNormalizado = nombre.trim();

      if (nombreNormalizado.length < 2 || nombreNormalizado.length > 100) {
        return res.status(400).json({
          message: "El nombre debe tener entre 2 y 100 caracteres"
        });
      }

      datos.nombre = nombreNormalizado;
    }

    // Teléfono
    if (telefono !== undefined) {
      if (telefono === null || (typeof telefono === "string" && !telefono.trim())) {
        datos.telefono = null;
      } else if (typeof telefono !== "string") {
        return res.status(400).json({
          message: "El teléfono no es válido"
        });
      } else {
        const telefonoNormalizado = telefono.trim();

        if (telefonoNormalizado.length > 30) {
          return res.status(400).json({
            message: "El teléfono no puede superar los 30 caracteres"
          });
        }

        datos.telefono = telefonoNormalizado;
      }
    }

    // Dirección
    if (direccion !== undefined) {
      if (direccion === null || (typeof direccion === "string" && !direccion.trim())) {
        datos.direccion = null;
        datos.latitud = null;
        datos.longitud = null;
      } else if (typeof direccion !== "string") {
        return res.status(400).json({
          message: "La dirección no es válida"
        });
      } else {
        const direccionNormalizada = direccion.trim();
        const coordenadas = await geocodeAddress(direccionNormalizada);

        if (!coordenadas) {
          return res.status(400).json({
            message: "No se pudo encontrar la dirección"
          });
        }

        datos.direccion = direccionNormalizada;
        datos.latitud = coordenadas.latitud;
        datos.longitud = coordenadas.longitud;
      }
    }

    if (zona_id !== undefined) {
      const zonaId = Number(zona_id);

      if (!Number.isInteger(zonaId) || zonaId <= 0) {
        return res.status(400).json({
          message: "Debes seleccionar una zona válida"
        });
      }

      datos.zona_id = zonaId;
    }

    if (Object.keys(datos).length === 0) {
      return res.status(400).json({
        message: "No se recibieron campos para actualizar"
      });
    }

    const actualizado = await actualizarPerfilUsuario(usuarioId, datos);

    if (!actualizado) {
      return res.status(404).json({
        message: "Usuario no encontrado"
      });
    }

    if (actualizado.zonaNotFound) {
      return res.status(404).json({
        message: "Zona de cobertura no encontrada"
      });
    }

    return res.status(200).json({
      message: "Perfil actualizado correctamente",
      datos
    });

  } catch (error) {
    console.error("Error al actualizar perfil:", error);

    return res.status(500).json({
      message: "Error al actualizar el perfil"
    });
  }
}

// Actualizar zona de cobertura del usuario
export async function actualizarZonaUsuarioController(req, res) {
  try {
    const usuarioId = req.user.id;
    const { zona_id } = req.body;

    if (
      !Number.isInteger(Number(zona_id)) ||
      Number(zona_id) <= 0
    ) {
      return res.status(400).json({
        message: "Debes seleccionar una zona válida"
      });
    }

    const resultado = await actualizarZonaUsuario(
      usuarioId,
      Number(zona_id)
    );

    if (resultado.zonaNotFound) {
      return res.status(404).json({
        message: "Zona de cobertura no encontrada"
      });
    }

    return res.status(200).json({
      message: "Zona de cobertura actualizada correctamente",
      zona_id: Number(zona_id)
    });

  } catch (error) {
    console.error("Error al actualizar la zona:", error);

    return res.status(500).json({
      message: "Error al actualizar la zona de cobertura"
    });
  }
}