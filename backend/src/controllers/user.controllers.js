import { actualizarDireccionUsuario, obtenerDireccionUsuario, actualizarNombreUsuario } from "../repositories/user.repository.js";
import { geocodeAddress } from "../services/geocoding.service.js";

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