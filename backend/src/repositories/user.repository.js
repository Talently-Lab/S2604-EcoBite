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

export async function obtenerZonasCobertura() {
  const [rows] = await db.query(
    `SELECT id, nombre
     FROM zonas_cobertura
     ORDER BY nombre ASC`
  );

  return rows;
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
      telefono,
      latitud,
      longitud,
      (
        SELECT z.id
        FROM usuario_zonas uz
        INNER JOIN zonas_cobertura z
          ON z.id = uz.zona_id
        WHERE uz.usuario_id = users.id
        LIMIT 1
      ) AS zona_id,
      (
        SELECT z.nombre
        FROM usuario_zonas uz
        INNER JOIN zonas_cobertura z
          ON z.id = uz.zona_id
        WHERE uz.usuario_id = users.id
        LIMIT 1
      ) AS zona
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
export async function actualizarTelefonoUsuario(usuarioId, telefono) {
  await db.query(
    `UPDATE users
     SET telefono = ?
     WHERE id = ?`,
    [telefono, usuarioId]
  );

  return true;
}


export async function actualizarPerfilUsuario(usuarioId, datos) {
  const connection = await db.getConnection();
  const camposPermitidos = {
    nombre: datos.nombre,
    telefono: datos.telefono,
    direccion: datos.direccion,
    latitud: datos.latitud,
    longitud: datos.longitud
  };

  const campos = Object.entries(camposPermitidos)
    .filter(([, valor]) => valor !== undefined);

  try {
    await connection.beginTransaction();

    const [usuarios] = await connection.query(
      `SELECT id
       FROM users
       WHERE id = ?`,
      [usuarioId]
    );

    if (usuarios.length === 0) {
      await connection.rollback();
      return false;
    }

    if (datos.zona_id !== undefined) {
      const [zonas] = await connection.query(
        `SELECT id
         FROM zonas_cobertura
         WHERE id = ?`,
        [datos.zona_id]
      );

      if (zonas.length === 0) {
        await connection.rollback();
        return { zoneNotFound: true };
      }
    }

    if (campos.length > 0) {
      const columnas = campos
        .map(([campo]) => `${campo} = ?`)
        .join(", ");

      const valores = campos.map(([, valor]) => valor);

      await connection.query(
        `UPDATE users SET ${columnas} WHERE id = ?`,
        [...valores, usuarioId]
      );
    }

    if (datos.zona_id !== undefined) {
      await connection.query(
        `DELETE FROM usuario_zonas
         WHERE usuario_id = ?`,
        [usuarioId]
      );

      await connection.query(
        `INSERT INTO usuario_zonas (usuario_id, zona_id)
         VALUES (?, ?)`,
        [usuarioId, datos.zona_id]
      );
    }

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function actualizarZonaUsuario(usuarioId, zonaId) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [zonas] = await connection.query(
      `SELECT id
       FROM zonas_cobertura
       WHERE id = ?`,
      [zonaId]
    );

    if (zonas.length === 0) {
      await connection.rollback();
      return { zonaNotFound: true };
    }

    await connection.query(
      `DELETE FROM usuario_zonas
       WHERE usuario_id = ?`,
      [usuarioId]
    );

    await connection.query(
      `INSERT INTO usuario_zonas (usuario_id, zona_id)
       VALUES (?, ?)`,
      [usuarioId, zonaId]
    );

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}