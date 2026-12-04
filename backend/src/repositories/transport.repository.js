import db from "../config/db.js";

export async function obtenerTransportes() {
  const [transportes] = await db.query(
    `SELECT DISTINCT
       tipo_transporte_ecobite AS tipo_transporte,
       costo_envio
     FROM factores_co2
     WHERE activo = 1
     ORDER BY tipo_transporte_ecobite ASC`
  );

  return transportes.map((transporte) => ({
    tipo_transporte: transporte.tipo_transporte,
    costo_envio: Number(transporte.costo_envio),
  }));
}