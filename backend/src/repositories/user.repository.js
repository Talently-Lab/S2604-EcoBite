import db from "../config/db.js";

export async function findUserByGoogleId(googleId) {

  const [rows] = await db.query(
    "SELECT * FROM users WHERE google_id = ?",
    [googleId]
  );

  return rows[0];
}

export async function findUserByEmail(email){
  const [rows] = await db.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );
  return rows[0];
}

export async function findUserById(usuarioId) {
  const [rows] = await db.query(
    `SELECT
      id,
      nombre,
      email,
      avatar_url,
      rol,
      perfil_completado,
      direccion,
      latitud,
      longitud
    FROM users
    WHERE id = ?`,
    [usuarioId]
  );

  return rows[0];
}

export async function createUser({
  googleId,
  nombre,
  email,
  password_hash,
  avatar_url,
  rol
}) {

  const [result] = await db.query(
    `INSERT INTO users
    (
      google_id,
      nombre,
      email,
      password_hash,
      avatar_url,
      rol,
      perfil_completado
    )
    VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
    [
      googleId,
      nombre,
      email,
      password_hash,
      avatar_url,
      rol
    ]
  );

  const [rows] = await db.query(
    "SELECT * FROM users WHERE id = ?",
    [result.insertId]
  );

  return rows[0];
}

export async function actualizarDireccionUsuario(
  usuarioId,
  direccion,
  latitud,
  longitud
) {
  const [result] = await db.query(
    `UPDATE users
     SET direccion = ?, latitud = ?, longitud = ?
     WHERE id = ?`,
    [direccion, latitud, longitud, usuarioId]
  );

  return result.affectedRows > 0;
}

export async function obtenerDireccionUsuario(usuarioId) {
  const [rows] = await db.query(
    `SELECT direccion, latitud, longitud
     FROM users
     WHERE id = ?`,
    [usuarioId]
  );

  return rows[0];
}

export async function actualizarNombreUsuario(usuarioId, nombre) {
  const [result] = await db.query(
    `UPDATE users
     SET nombre = ?
     WHERE id = ?`,
    [nombre, usuarioId]
  );

  return result.affectedRows > 0;
}

export async function updateUserGoogleId(userId, googleId) {
  await db.query(
    "UPDATE users SET google_id = ? WHERE id = ?",
    [googleId, userId]
  );
}