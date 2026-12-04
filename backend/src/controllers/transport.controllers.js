import { obtenerTransportes } from "../repositories/transport.repository.js";

export async function obtenerTransportesController(req, res) {
  try {
    const transportes = await obtenerTransportes();

    return res.status(200).json({
      transportes,
    });
  } catch (error) {
    console.error("Error al obtener los transportes:", error);

    return res.status(500).json({
      message: "Error al obtener los tipos de transporte",
    });
  }
}