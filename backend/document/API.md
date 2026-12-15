# EcoBite API

Documentación contrastada con las rutas y controladores actuales del backend. La API usa Express, JSON y MySQL.

## Información general

| Propiedad | Valor |
|---|---|
| URL local | `http://localhost:3000` |
| Prefijo | No hay un prefijo `/api`; las rutas comienzan directamente con `/auth`, `/restaurants`, etc. |
| Formato | `application/json` en solicitudes con cuerpo y en las respuestas JSON. OAuth usa redirecciones HTTP. |
| Autenticación | Cookie `access_token` HttpOnly; no se usa `Authorization: Bearer`. |
| CORS | El origen se configura con `FRONTEND_URL` y se habilitan credenciales. |
| IDs | Enteros positivos. |

Las rutas protegidas usan la cookie HttpOnly `access_token`; enviar `Authorization: Bearer` no reemplaza la cookie. En navegador usar `fetch(url, { credentials: "include" })`; en Axios, `withCredentials: true`. El JWT y la cookie duran **2 horas**. En desarrollo la cookie usa `SameSite=Lax` y no requiere `Secure`; en producción usa `SameSite=None; Secure`. No se puede leer la cookie desde JavaScript.

Las solicitudes `GET` no llevan cuerpo JSON salvo que una ruta indique lo contrario. Las rutas mutables muestran un cuerpo de ejemplo y una respuesta de éxito; los valores de ID y datos son ilustrativos y dependen de la base.

Los errores JSON usan el formato `{ "message": "Descripción" }`. Códigos más comunes:

| HTTP | Significado |
|---:|---|
| `400` | JSON, ID, campo o regla de negocio inválidos |
| `401` | Falta la sesión, el token no es válido/venció o las credenciales no coinciden |
| `403` | Hay sesión, pero el rol no permite acceder |
| `404` | No existe el recurso solicitado o no pertenece a la cuenta |
| `409` | Conflicto con un recurso existente o estado que impide la operación |
| `500` | Error inesperado del servidor o de una dependencia |

Para validar la sesión, usar `GET /auth/me`. Si falta la cookie responde `401` con `"No authentication token provided"`; si es inválida o venció, `401` con `"Invalid or expired authentication token"`.

## Roles

| Rol | Acceso |
|---|---|
| Público | Consultas públicas, login/registro y rutas OAuth |
| Usuario (`usuario`) | Cuenta, dirección, pedidos e historial |
| Restaurante (`restaurante`) | Gestión del restaurante, horarios, productos y estados de pedidos propios |
| Administrador (`admin`) | Rutas bajo `/admin` |

El rol se obtiene del token de sesión, no de un campo enviado por el cliente en cada solicitud. Las credenciales de prueba no se incluyen en esta documentación.

Los middleware de rol responden `403` con `{ "message": "No tienes permisos para acceder a este recurso" }` para rutas admin y `{ "message": "Solo los restaurantes pueden gestionar sus platos" }` para rutas de restaurante.

### Probar con Postman

1. Usar `http://localhost:3000` como base URL.
2. Ejecutar `POST /auth/login` con `Body → raw → JSON`.
3. Postman debe conservar la cookie `access_token` del `Set-Cookie`; no copiarla a `Authorization`.
4. Enviar las solicitudes protegidas con el mismo host/ cookie jar. Usar `GET /auth/me` para verificar la sesión y el rol.

Ejemplo de login:

```json
{
  "email": "ana@example.com",
  "password": "contraseña-de-ejemplo"
}
```

Para solicitudes con JSON, enviar `Content-Type: application/json`. No compartir cookies ni tokens: son credenciales de sesión.

## Rutas

### Estado del servicio

#### `GET /`

Pública. Comprueba que el servidor responda.

**Respuesta `200`:**

```json
{ "message": "Ecobite V1 API" }
```

### Autenticación — `/auth`

#### `GET /auth/google`

Pública. No lleva cuerpo JSON. Inicia OAuth y responde con una redirección HTTP `302` a Google (no JSON). Requiere `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REDIRECT_URI`.

#### `GET /auth/google/callback?code=...`

Callback OAuth. Google redirige a esta ruta con `code` en la query. No lleva cuerpo JSON. Con un código válido, establece una de estas cookies y redirige al frontend:

- Usuario existente o cuenta vinculada: establece `access_token` y redirige a `${FRONTEND_URL}/`.
- Usuario nuevo: establece `registration_token` (válido durante 20 minutos) y redirige a `${FRONTEND_URL}/register`. Desde esa página se consulta `GET /auth/registration-data` y luego se envía `POST /auth/complete-registration`.

Sin `code` responde `400` con `{ "message": "No code provided" }`.

Al completar OAuth, la respuesta es una redirección HTTP (`302`) con `Location` a `${FRONTEND_URL}/` o `${FRONTEND_URL}/register` y `Set-Cookie` para `access_token` o `registration_token`. No devuelve un objeto JSON en el flujo correcto. Si Google no confirma el email al vincular una cuenta existente, responde `403` con `{ "message": "No se pudo verificar el email de Google" }`; otros errores de autenticación OAuth responden `500` con `{ "message": "Error al autenticar con Google" }`.

#### `POST /auth/register`

Registra una cuenta con email y contraseña. Requiere `nombre`, `email`, `password`, `rol`; `rol` admite `usuario` o `restaurante`. Para restaurante también se requiere `direccion`, que debe poder geocodificarse. La contraseña se almacena como hash y, al completar el registro, se establece la cookie `access_token` (2 horas).

**Solicitud — usuario:**

```json
{
  "nombre": "Ana Pérez",
  "email": "ana@example.com",
  "password": "contraseña-de-ejemplo",
  "rol": "usuario"
}
```

**Solicitud — restaurante:** incluye además `"direccion": "San Martín 840, San Rafael, Mendoza"`.

**Respuesta `201`:**

```json
{ "message": "Cuenta creada correctamente" }
```

La respuesta también envía `Set-Cookie: access_token=...`; el navegador/Postman debe conservarla para las siguientes rutas protegidas.

**Solicitud completa — restaurante:**

```json
{
  "nombre": "EcoBite Centro",
  "email": "restaurante@example.com",
  "password": "contraseña-de-ejemplo",
  "rol": "restaurante",
  "direccion": "San Martín 840, San Rafael, Mendoza"
}
```

Errores:

| HTTP | Mensaje / causa |
|---:|---|
| `400` | `"Nombre, email, contraseña y rol son obligatorios"`; `"Rol inválido"`; `"La dirección es obligatoria para restaurantes"`; `"No se pudo encontrar la dirección"` |
| `409` | `"El email ya está registrado"` |
| `500` | `"Error al registrar la cuenta"` |

#### `POST /auth/login`

Inicia sesión con una cuenta local. No sirve para cuentas Google sin contraseña. Requiere `email` y `password`.

```json
{ "email": "ana@example.com", "password": "contraseña-de-ejemplo" }
```

**Respuesta `200`** (también establece `access_token`):

```json
{ "message": "Login exitoso" }
```

Errores:

| HTTP | Mensaje / causa |
|---:|---|
| `400` | `"Email y contraseña son obligatorios"` |
| `401` | `"Email o contraseña incorrectos"` |
| `401` | `"Esta cuenta inicia sesión con Google"` cuando la cuenta no tiene contraseña local |
| `500` | `"Error al iniciar sesión"` |

`POST /auth/login` establece `access_token` como cookie HttpOnly. El tiempo de vida del JWT coincide con el de la cookie: 2 horas.

#### `GET /auth/registration-data`

No lleva cuerpo. Requiere la cookie temporal `registration_token` creada por el callback OAuth; no requiere `access_token`. El token dura 20 minutos.

**Respuesta `200`:**

```json
{
  "email": "ana@example.com",
  "name": "Ana Pérez",
  "avatar_url": null
}
```

Sin cookie: `401`, `{ "message": "No registration token found" }`. Token con tipo incorrecto: `401`, `{ "message": "Token invalid" }`. Token vencido o inválido: `401`, `{ "message": "El registro ha expirado" }`.

#### `POST /auth/complete-registration`

Completa un registro OAuth. Requiere la cookie `registration_token` y los campos JSON `nombre` y `rol`; acepta los roles `usuario` o `restaurante`. Para restaurante también requiere `direccion` geocodificable. Al completar, elimina la cookie temporal y establece `access_token` (2 horas).

```json
{
  "nombre": "Ana Pérez",
  "rol": "restaurante",
  "direccion": "San Martín 840, San Rafael, Mendoza"
}
```

**Respuesta `201`:** `{ "message": "Cuenta creada correctamente" }`. La respuesta elimina `registration_token` y establece `access_token`.

Errores: `400` con `{ "message": "Nombre y rol son obligatorios" }`, `{ "message": "Rol inválido" }`, `{ "message": "La dirección es obligatoria para restaurantes" }` o `{ "message": "No se pudo encontrar la dirección" }`; `401` si falta la cookie (`"No registration token found"`) o el token no es de registro (`"Invalid registration token"`); `500` con `{ "message": "Error al completar el registro" }` si el token expiró/no se puede verificar o si ocurre otro error interno.

#### `GET /auth/me`

No lleva cuerpo. Requiere la cookie `access_token`. Lee los datos actuales de la cuenta desde la base de datos —no del contenido antiguo del JWT—, por lo que refleja cambios de nombre, dirección, teléfono y zona sin volver a iniciar sesión. `zona_id`, `zona`, `direccion` y `telefono` pueden ser `null` si no fueron configurados.

**Respuesta `200`:**

```json
{
  "id": 12,
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "avatar_url": null,
  "rol": "usuario",
  "perfil_completado": true,
  "direccion": "San Rafael, Mendoza",
  "telefono": "+54 260 4000000",
  "zona_id": 2,
  "zona": "Centro"
}
```

Errores: `401` si falta la cookie o el token es inválido/venció; `404` con `{ "message": "Usuario no encontrado" }`; `500` con `{ "message": "Error al obtener los datos del usuario" }`.

#### `POST /auth/logout`

Pública. Borra la cookie `access_token`; no requiere que el token siga siendo válido.

**Respuesta `200`:**

```json
{ "message": "Logout exitoso" }
```

La respuesta envía un `Set-Cookie` que expira la cookie. No requiere cuerpo de solicitud.

### Restaurantes — `/restaurants`

#### `GET /restaurants`

Pública. Lista restaurantes activos, incluyendo sus horarios de lunes a domingo y CO₂ ahorrado. Un día cerrado presenta `hora_apertura` y `hora_cierre` como `null`. Devuelve un arreglo; si no hay resultados, `[]`.

No lleva cuerpo. **Respuesta `200` (forma completa de cada elemento):**

```json
{
  "id": 8,
  "usuario_id": 12,
  "nombre": "Urban Grill",
  "descripcion": "Parrilla y cocina de estación",
  "direccion": "San Martín 840, San Rafael, Mendoza",
  "latitud": "-34.60",
  "longitud": "-68.33",
  "imagen_url": "https://example.com/urban-grill.jpg",
  "envases_biodegradables": 1,
  "entrega_sin_emisiones": 0,
  "activo": 1,
  "created_at": "2026-01-15T12:00:00.000Z",
  "updated_at": "2026-12-01T12:00:00.000Z",
  "badge_sustentabilidad": ["biodegradable"],
  "categoria_restaurante_id": 2,
  "categoria": "Parrilla",
  "co2_total_ahorrado": 12.345,
  "horarios": [
    {
      "dia_semana": 0,
      "dia": "Lunes",
      "hora_apertura": "09:00:00",
      "hora_cierre": "18:00:00"
    },
    {
      "dia_semana": 1,
      "dia": "Martes",
      "hora_apertura": null,
      "hora_cierre": null
    },
    {
      "dia_semana": 2,
      "dia": "Miércoles",
      "hora_apertura": null,
      "hora_cierre": null
    },
    {
      "dia_semana": 3,
      "dia": "Jueves",
      "hora_apertura": null,
      "hora_cierre": null
    },
    {
      "dia_semana": 4,
      "dia": "Viernes",
      "hora_apertura": null,
      "hora_cierre": null
    },
    {
      "dia_semana": 5,
      "dia": "Sábado",
      "hora_apertura": null,
      "hora_cierre": null
    },
    {
      "dia_semana": 6,
      "dia": "Domingo",
      "hora_apertura": null,
      "hora_cierre": null
    }
  ]
}
```

Error interno: `500`, `{ "message": "Error al obtener los restaurantes" }`.

#### `GET /restaurants/:id`

Pública. Devuelve el registro del restaurante con el ID indicado, incluyendo horarios y estadísticas de impacto. ID inválido: `400`, `{ "message": "ID de restaurante inválido" }`; no existe: `404`, `{ "message": "Restaurante no encontrado" }`; error interno: `500`, `{ "message": "Error al obtener los detalles del restaurante" }`.

No lleva cuerpo. **Respuesta `200` (ejemplo):**

```json
{
  "id": 8,
  "usuario_id": 12,
  "nombre": "Urban Grill",
  "descripcion": "Parrilla y cocina de estación",
  "direccion": "San Martín 840, San Rafael, Mendoza",
  "latitud": "-34.60",
  "longitud": "-68.33",
  "imagen_url": "https://example.com/urban-grill.jpg",
  "envases_biodegradables": 1,
  "entrega_sin_emisiones": 0,
  "activo": 1,
  "created_at": "2026-01-15T12:00:00.000Z",
  "updated_at": "2026-12-01T12:00:00.000Z",
  "badge_sustentabilidad": ["biodegradable"],
  "categoria_restaurante_id": 2,
  "categoria": "Parrilla",
  "co2_total_ahorrado": 12.345,
  "cantidad_total_envases": 18,
  "envases_biodegradables_entregados": 8,
  "envases_compostables_entregados": 6,
  "envases_reutilizables_entregados": 4,
  "horarios": [
    {
      "dia_semana": 0,
      "hora_apertura": "09:00:00",
      "hora_cierre": "18:00:00"
    }
  ]
}
```

#### `GET /restaurants/:id/menu`

Pública. Devuelve los productos activos del restaurante, ordenados por nombre. La respuesta siempre contiene `message` y `menu`:

```json
{
  "message": "Menú obtenido correctamente",
  "menu": [
    {
      "id": 8,
      "restaurante_id": 3,
      "nombre": "Bowl de quinoa",
      "descripcion": "Quinoa, vegetales y legumbres",
      "precio": "8500.00",
      "imagen_url": null,
      "tipo_envase_id": 1,
      "tipo_envase": "Compostable",
      "categoria_producto_id": 1,
      "categoria": "Platos principales"
    }
  ]
}
```

Sin productos, `menu` es `[]` y el mensaje es `"Este restaurante todavía no tiene platos disponibles."`. Responde `400` con `"ID de restaurante inválido"` y `404` con `"Restaurante no encontrado"`.

#### `GET /restaurants/me`

Requiere rol `restaurante`. No lleva cuerpo. Devuelve el restaurante asociado a la sesión:

```json
{
  "restaurante": {
    "id": 8,
    "usuario_id": 12,
    "nombre": "Urban Grill",
    "direccion": "San Martín 840, San Rafael, Mendoza",
    "latitud": "-34.60",
    "longitud": "-68.33",
    "descripcion": "Parrilla y cocina de estación",
    "imagen_url": "https://example.com/urban-grill.jpg",
    "activo": 1,
    "envases_biodegradables": 1,
    "entrega_sin_emisiones": 0,
    "created_at": "2026-01-15T12:00:00.000Z",
    "updated_at": "2026-12-01T12:00:00.000Z",
    "badge_sustentabilidad": ["biodegradable"],
    "categoria_restaurante_id": 2,
    "co2_total_ahorrado": 12.345,
    "envases_biodegradables_entregados": 8,
    "envases_compostables_entregados": 6,
    "envases_reutilizables_entregados": 4
  }
}
```

Si la cuenta no tiene restaurante activo asociado: `404`, `{ "message": "No se encontró un restaurante asociado a tu cuenta" }`; error interno: `500`, `{ "message": "Error al obtener los datos del restaurante" }`.

#### `GET /restaurants/me/schedule`

Requiere rol `restaurante`. Devuelve los siete días, con `dia_semana` de `0` (lunes) a `6` (domingo) y horas nulas para días cerrados. Ejemplo:

```json
[
  { "dia_semana": 0, "dia": "Lunes", "hora_apertura": "09:00:00", "hora_cierre": "18:00:00" },
  { "dia_semana": 1, "dia": "Martes", "hora_apertura": null, "hora_cierre": null },
  { "dia_semana": 2, "dia": "Miércoles", "hora_apertura": null, "hora_cierre": null },
  { "dia_semana": 3, "dia": "Jueves", "hora_apertura": null, "hora_cierre": null },
  { "dia_semana": 4, "dia": "Viernes", "hora_apertura": null, "hora_cierre": null },
  { "dia_semana": 5, "dia": "Sábado", "hora_apertura": null, "hora_cierre": null },
  { "dia_semana": 6, "dia": "Domingo", "hora_apertura": null, "hora_cierre": null }
]
```

La respuesta siempre contiene los siete días. Si no existe restaurante activo: `404`, `{ "message": "No se encontró un restaurante asociado a tu cuenta" }`.

#### `PUT /restaurants/me/schedule`

Requiere rol `restaurante`. `horarios` es obligatorio y debe contener exactamente siete elementos, uno por día, sin duplicados. `dia_semana` debe ser un entero de `0` a `6`. Las horas deben ser `HH:mm` de 24 horas, o ambas `null` para un día cerrado. Se reemplazan/guardan las horas de todos los días enviados en una transacción.

```json
{
  "horarios": [
    { "dia_semana": 0, "hora_apertura": "09:00", "hora_cierre": "18:00" },
    { "dia_semana": 1, "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 2, "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 3, "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 4, "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 5, "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 6, "hora_apertura": null, "hora_cierre": null }
  ]
}
```

**Respuesta `200`:**

```json
{
  "message": "Horarios actualizados correctamente",
  "horarios": [
    { "dia_semana": 0, "dia": "Lunes", "hora_apertura": "09:00:00", "hora_cierre": "18:00:00" },
    { "dia_semana": 1, "dia": "Martes", "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 2, "dia": "Miércoles", "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 3, "dia": "Jueves", "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 4, "dia": "Viernes", "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 5, "dia": "Sábado", "hora_apertura": null, "hora_cierre": null },
    { "dia_semana": 6, "dia": "Domingo", "hora_apertura": null, "hora_cierre": null }
  ]
}
```

Errores: `400` con `"Debés enviar los horarios de los siete días"`, `"Los días deben ser únicos y tener un ID entre 0 y 6"` o `"Los horarios de <día> deben tener apertura y cierre válidos, o ambos ser null"`; `404` si no existe un restaurante activo asociado; `500` con `"Error al guardar los horarios del restaurante"`.

#### `PUT /restaurants/me/profile`

Requiere rol `restaurante`. Acepta uno o más de estos campos: `nombre` (texto de 2 a 100 caracteres), `direccion` (texto geocodificable), `descripcion` (texto o `null`), `imagen_url` (URL `http`/`https` o `null`) y `zona_id` (ID entero positivo de una única zona). Los campos omitidos no se modifican. No se acepta una lista de zonas.

```json
{
  "nombre": "EcoBite Centro",
  "direccion": "San Martín 840, San Rafael, Mendoza",
  "descripcion": "Comida casera de estación",
  "imagen_url": "https://example.com/restaurante.jpg",
  "envases_biodegradables": 1,
  "entrega_sin_emisiones": 0,
  "activo": 1,
  "created_at": "2026-01-15T12:00:00.000Z",
  "updated_at": "2026-12-01T12:00:00.000Z",
  "badge_sustentabilidad": ["biodegradable"],
  "categoria_restaurante_id": 2,
  "zona_id": 2
}
```

La dirección se geocodifica y actualiza también sus coordenadas. Al cambiar `zona_id`, se reemplaza la zona anterior; el restaurante queda asociado a una sola.

**Respuesta `200` (ejemplo):**

```json
{
  "message": "Perfil del restaurante actualizado correctamente",
  "restaurant": {
    "id": 8,
    "usuario_id": 12,
    "nombre": "EcoBite Centro",
    "direccion": "San Martín 840, San Rafael, Mendoza",
    "latitud": "-34.60",
    "longitud": "-68.33",
    "descripcion": "Comida casera de estación",
    "imagen_url": "https://example.com/restaurante.jpg",
    "zona_id": 2
  }
}
```

Los valores de latitud/longitud los devuelve el servicio de geocodificación y los demás campos no enviados mantienen su valor.

Errores: `400` si no se envían campos, se intenta enviar una lista de zonas, un campo tiene formato inválido o la dirección no se puede geocodificar; `404` si no hay restaurante activo o la zona no existe; `500` con `"Error al actualizar el perfil del restaurante"`.

#### `PATCH /restaurants/me/zone`

Requiere rol `restaurante`. Reemplaza la zona de cobertura del restaurante; solo se puede asociar una zona. `zona_id` debe ser un ID entero positivo existente.

```json
{ "zona_id": 2 }
```

**Respuesta `200`:**

```json
{
  "message": "Zona actualizada correctamente",
  "restaurante": { "restaurante_id": 8, "zona_id": 2 }
}
```

Errores: `400` con `"Debes seleccionar una zona válida"`; `404` con `"Restaurante no encontrado"` o `"Zona de cobertura no encontrada"`; `500` con `"Error al actualizar la zona"`.

### Productos — `/products`

#### `GET /products`

Pública. Lista todos los productos disponibles de restaurantes activos. La respuesta tiene `total` y un arreglo `productos`; cada elemento incluye los datos del restaurante, categoría y tipo de envase. `precio` se devuelve como número.

```json
{
  "total": 1,
  "productos": [
    {
      "id": 8,
      "restaurante_id": 3,
      "nombre": "Bowl de quinoa",
      "descripcion": "Quinoa, vegetales y legumbres",
      "precio": 8500,
      "imagen_url": null,
      "tipo_envase_id": 1,
      "tipo_envase": "Compostable",
      "categoria_producto_id": 1,
      "categoria": "Platos principales",
      "restaurante_nombre": "Urban Grill"
    }
  ]
}
```

Error interno: `500`, `{ "message": "Error al obtener todos los productos" }`.

#### `GET /products/categories`

Pública. No lleva cuerpo. Devuelve las categorías disponibles:

```json
[
  { "id": 1, "nombre": "Platos principales" },
  { "id": 2, "nombre": "Postres" }
]
```

Error interno: `500`, `{ "message": "Error al obtener las categorías de productos" }`.

#### `GET /products/tipos-envase`

Requiere sesión autenticada. No lleva cuerpo. Devuelve los tipos de envase:

```json
[
  { "id": 1, "nombre": "Compostable" },
  { "id": 2, "nombre": "Reutilizable" }
]
```

Sin sesión/token inválido: `401`; error interno: `500`, `{ "message": "Error al obtener los tipos de envase" }`.

#### `GET /products/restaurant/:id`

Pública. No lleva cuerpo. Lista los productos activos de un restaurante:

```json
[
  {
    "id": 14,
    "restaurante_id": 8,
    "nombre": "Bowl de quinoa",
    "descripcion": "Quinoa, vegetales y legumbres",
    "precio": "8500.00",
    "imagen_url": "https://example.com/bowl.jpg",
    "tipo_envase_id": 1,
    "tipo_envase": "Compostable",
    "categoria_producto_id": 1,
    "categoria": "Platos principales"
  }
]
```

Responde `400` con `"ID de restaurante inválido"` si el ID no es positivo o entero; si es válido pero no hay productos, devuelve `[]`.

#### `GET /products/mine-products`

Requiere rol `restaurante`. Devuelve productos activos e inactivos del restaurante asociado:

```json
{
  "total": 1,
  "productos": [
    {
      "id": 8,
      "restaurante_id": 3,
      "nombre": "Bowl de quinoa",
      "descripcion": "Quinoa, vegetales y legumbres",
      "precio": 8500,
      "imagen_url": null,
      "tipo_envase_id": 1,
      "tipo_envase": "Compostable",
      "categoria_producto_id": 1,
      "categoria": "Platos principales",
      "activo": true,
      "created_at": "2026-11-11T12:00:00.000Z",
      "updated_at": "2026-11-11T12:00:00.000Z"
    }
  ]
}
```

Si no hay restaurante activo asociado responde `404`, `{ "message": "No se encontró un restaurante activo asociado a tu cuenta" }`.

#### `POST /products`

Requiere rol `restaurante`. Campos obligatorios:

| Campo | Tipo / regla |
|---|---|
| `nombre` | Texto no vacío, máximo 150 caracteres |
| `precio` | Número mayor que cero |
| `tipo_envase_id` | ID entero positivo existente |
| `categoria_producto_id` | ID entero positivo existente |
| `descripcion` | Opcional; texto o `null` |
| `imagen_url` | Opcional; URL `http`/`https`, `null` o cadena vacía |

```json
{
  "nombre": "Bowl de quinoa",
  "descripcion": "Quinoa, vegetales y legumbres",
  "precio": 8500,
  "imagen_url": "https://example.com/bowl.jpg",
  "tipo_envase_id": 1,
  "categoria_producto_id": 1
}
```

**Respuesta `201` (ejemplo):**

```json
{
  "message": "Plato creado correctamente",
  "producto": {
    "id": 14,
    "restaurante_id": 8,
    "nombre": "Bowl de quinoa",
    "descripcion": "Quinoa, vegetales y legumbres",
    "precio": 8500,
    "imagen_url": "https://example.com/bowl.jpg",
    "tipo_envase_id": 1,
    "tipo_envase": "Compostable",
    "categoria_producto_id": 1,
    "categoria": "Platos principales",
    "activo": 1,
    "created_at": "2026-12-15T12:00:00.000Z",
    "updated_at": "2026-12-15T12:00:00.000Z"
  }
}
```

Los ID y timestamps son asignados por la base de datos.

Errores `400`: `"El nombre del plato es obligatorio"`, `"El nombre no puede superar los 150 caracteres"`, `"El precio debe ser un número mayor que cero"`, `"Debés seleccionar un tipo de envase válido"`, `"Debés seleccionar una categoría válida"`, `"La descripción debe ser un texto"`, `"La URL de la imagen no es válida"`, `"El tipo de envase seleccionado no existe"` o `"La categoría seleccionada no existe"`. `404` si no se encuentra un restaurante activo; `500` con `"Error al crear el plato"`.

#### `PATCH /products/:id`

Requiere rol `restaurante`. Actualiza un producto del restaurante propio. Requiere los mismos campos que `POST /products` salvo que `descripcion` e `imagen_url` son opcionales; el nombre, precio, tipo de envase y categoría deben volver a enviarse. Solo actualiza un producto activo del restaurante.

```json
{
  "nombre": "Bowl de quinoa premium",
  "descripcion": "Quinoa, vegetales y semillas",
  "precio": 9200,
  "imagen_url": null,
  "tipo_envase_id": 1,
  "categoria_producto_id": 1
}
```

**Respuesta `200` (ejemplo):**

```json
{
  "message": "Plato actualizado correctamente",
  "producto": {
    "id": 14,
    "restaurante_id": 8,
    "nombre": "Bowl de quinoa premium",
    "descripcion": "Quinoa, vegetales y semillas",
    "precio": 9200,
    "imagen_url": null,
    "tipo_envase_id": 1,
    "tipo_envase": "Compostable",
    "categoria_producto_id": 1,
    "categoria": "Platos principales",
    "activo": true,
    "created_at": "2026-11-11T12:00:00.000Z",
    "updated_at": "2026-12-15T12:00:00.000Z"
  }
}
```

Las reglas de los campos son las mismas que en `POST /products`; nombre, precio, tipo de envase y categoría deben reenviarse.

Errores: `400` para ID/campos/referencias inválidos, con los mismos mensajes de validación de creación; `404` con `"Producto no encontrado en tu restaurante"` si no está activo o no pertenece al restaurante; `500` con `"Error al actualizar el plato"`.

#### `PATCH /products/:id/status`

Requiere rol `restaurante`. El cuerpo requiere `activo` booleano:

```json
{ "activo": false }
```

**Respuesta `200` (ejemplo):**

```json
{
  "message": "Producto desactivado correctamente",
  "producto": { "id": 14, "activo": false }
}
```

Para activar, enviar `{ "activo": true }`; la respuesta usa `"Producto activado correctamente"` y `"activo": true`.

Errores: `400` con `"ID de producto inválido"` o `"El estado activo debe ser true o false"`; `404` con `"Restaurante no encontrado"` o `"Producto no encontrado en tu restaurante"`; `500` con `"Error al cambiar el estado del producto"`.

### Pedidos — `/orders`

#### `POST /orders`

Requiere sesión. Esta ruta crea una compra que puede contener pedidos para uno o varios restaurantes. El cuerpo correcto usa `pedidos` (no una propiedad superior llamada `productos`).

Campos requeridos:

| Campo | Tipo / regla |
|---|---|
| `direccion_entrega` | Texto no vacío; debe geocodificarse para calcular distancia e impacto |
| `tipo_transporte` | Texto que coincida con un factor CO₂ activo |
| `zona_id` | ID entero positivo de la zona seleccionada |
| `medio_pago` | Uno de `card`, `mercadopago`, `cash` |
| `pedidos` | Arreglo no vacío |
| `pedidos[].restaurante_id` | ID entero positivo de restaurante activo |
| `pedidos[].productos` | Arreglo no vacío |
| `pedidos[].productos[].producto_id` | ID entero positivo; debe pertenecer al restaurante y estar activo |
| `pedidos[].productos[].cantidad` | Entero positivo |
| `telefono_contacto` | Opcional; texto o `null` |
| `notas_entrega` | Opcional; texto o `null` |

```json
{
  "direccion_entrega": "Bandera de los Andes 1539, San Rafael, Mendoza",
  "tipo_transporte": "moto_electrica",
  "zona_id": 2,
  "telefono_contacto": "+54 260 4000000",
  "medio_pago": "card",
  "notas_entrega": "Tocar timbre",
  "pedidos": [
    {
      "restaurante_id": 8,
      "productos": [
        { "producto_id": 14, "cantidad": 1 },
        { "producto_id": 15, "cantidad": 2 }
      ]
    },
    {
      "restaurante_id": 9,
      "productos": [
        { "producto_id": 22, "cantidad": 1 }
      ]
    }
  ]
}
```

Los productos repetidos para un mismo restaurante se consolidan. La API calcula subtotales, costo de envío, distancia, CO₂ y envases; crea todos los pedidos en una transacción. El restaurante debe estar activo y abierto al momento de la compra. El ejemplo es ilustrativo: los IDs deben existir en la base de datos.

**Respuesta `201` (estructura):**

```json
{
  "message": "Compra creada correctamente",
  "compra": {
    "grupo_pedido_id": 100,
    "cantidad_pedidos": 2,
    "total_compra": 51200,
    "cantidad_total_envases": 4,
    "plasticos_evitados_unidades": 4,
    "distancia_total_km": 6.03,
    "co2_total_ahorrado_kg": 0.7049,
    "pedidos": [
      {
        "id": 100,
        "grupo_pedido_id": 100,
        "restaurante_id": 8,
        "restaurante_nombre": "Urban Grill",
        "direccion_entrega": "Bandera de los Andes 1539, San Rafael, Mendoza",
        "estado_pedido": "pendiente",
        "subtotal_productos": 36300,
        "costo_envio": 2500,
        "tipo_transporte": "moto_electrica",
        "total_pedido": 38800,
        "productos": [
          {
            "producto_id": 14,
            "nombre": "Entraña a las Brasas con Chimichurri",
            "cantidad": 1,
            "precio_unitario": 13900,
            "subtotal": 13900
          },
          {
            "producto_id": 15,
            "nombre": "Pizza Pulled Pork BBQ",
            "cantidad": 2,
            "precio_unitario": 11200,
            "subtotal": 22400
          }
        ],
        "entrega": { "distancia_km": 3.36, "co2_ahorrado_kg": 0.39278 },
        "envases": [
          {
            "tipo_envase_id": 2,
            "tipo_envase": "Compostable",
            "cantidad_envases": 3,
            "plasticos_evitados_unidades": 3
          }
        ],
        "cantidad_total_envases": 3,
        "plasticos_evitados_unidades": 3
      },
      {
        "id": 101,
        "grupo_pedido_id": 100,
        "restaurante_id": 9,
        "restaurante_nombre": "Pasta Verde",
        "direccion_entrega": "Bandera de los Andes 1539, San Rafael, Mendoza",
        "estado_pedido": "pendiente",
        "subtotal_productos": 9900,
        "costo_envio": 2500,
        "tipo_transporte": "moto_electrica",
        "total_pedido": 12400,
        "productos": [
          {
            "producto_id": 22,
            "nombre": "Ñoquis de Papa al Pesto",
            "cantidad": 1,
            "precio_unitario": 9900,
            "subtotal": 9900
          }
        ],
        "entrega": { "distancia_km": 2.67, "co2_ahorrado_kg": 0.31212 },
        "envases": [
          {
            "tipo_envase_id": 1,
            "tipo_envase": "Biodegradable",
            "cantidad_envases": 1,
            "plasticos_evitados_unidades": 1
          }
        ],
        "cantidad_total_envases": 1,
        "plasticos_evitados_unidades": 1
      }
    ]
  }
}
```

El ejemplo muestra la forma de respuesta; importes e impacto dependen del catálogo, el transporte y la distancia reales.

Errores `400`: el cuerpo contiene `{ "message": "<mensaje>" }`. Mensajes posibles: `"La dirección de entrega es obligatoria"`, `"Debes agregar al menos un pedido"`, `"El tipo de transporte es obligatorio"`, `"La zona seleccionada no es válida"`, `"El medio de pago no es válido"`, `"Las notas de entrega deben ser texto"`, `"El teléfono de contacto debe ser texto"`, `"Uno o más restaurantes tienen un ID inválido"`, `"Debes agregar productos al restaurante <id>"`, `"Uno o más productos tienen un ID inválido"`, `"Una o más cantidades son inválidas"`, `"No se pudo encontrar la dirección de entrega"`, `"No existe un factor activo para ese transporte"`, `"El restaurante <id> no existe o no está disponible"`, `"El restaurante <nombre> está cerrado en este momento"` o un mensaje que indique que el producto no existe, no pertenece al restaurante o no está disponible. Si falla un servicio interno, responde `500` con `"Error al crear la compra"`.

#### `GET /orders/me`

Requiere sesión. No lleva cuerpo. Devuelve `impacto_total` y los pedidos del usuario autenticado. Si no tiene pedidos, las cantidades e impacto acumulado son cero y `pedidos` es `[]`. Error interno: `500`, `{ "message": "No se pudieron obtener tus pedidos" }`.

```json
{
  "impacto_total": {
    "pedidos_realizados": 1,
    "co2_ahorrado_kg": 0.39278,
    "plasticos_evitados_unidades": 1
  },
  "pedidos": [
    {
      "id": 100,
      "restaurante_id": 8,
      "grupo_pedido_id": 100,
      "restaurante_nombre": "Urban Grill",
      "direccion_entrega": "San Martín 100, San Rafael, Mendoza",
      "zona_id": 2,
      "telefono_contacto": "+54 260 4000000",
      "medio_pago": "card",
      "notas_entrega": "Tocar timbre",
      "estado_pedido": "pendiente",
      "subtotal_productos": 13900,
      "costo_envio": 2500,
      "tipo_transporte": "bicicleta",
      "total_pedido": 16400,
      "fecha_pedido": "2026-12-04T14:00:00.000Z",
      "entrega": { "distancia_km": 3.36, "co2_ahorrado_kg": 0.39278 },
      "productos": [
        {
          "producto_id": 14,
          "nombre": "Bowl de quinoa",
          "cantidad": 1,
          "precio_unitario": 13900,
          "subtotal": 13900
        }
      ],
      "envases": [
        {
          "tipo_envase_id": 1,
          "tipo_envase": "Compostable",
          "cantidad_envases": 1,
          "plasticos_evitados_unidades": 1
        }
      ],
      "cantidad_total_envases": 1,
      "plasticos_evitados_unidades": 1
    }
  ]
}
```

#### `GET /orders/:id`

Requiere sesión; solo permite consultar pedidos del usuario autenticado. No lleva cuerpo. Respuesta `200`:

```json
{
  "pedido": {
    "id": 100,
    "restaurante_id": 8,
    "restaurante_nombre": "Urban Grill",
    "direccion_entrega": "San Martín 100, San Rafael, Mendoza",
    "zona_id": 2,
    "telefono_contacto": "+54 260 4000000",
    "medio_pago": "card",
    "notas_entrega": "Tocar timbre",
    "estado_pedido": "pendiente",
    "subtotal_productos": 13900,
    "costo_envio": 2500,
    "tipo_transporte": "bicicleta",
    "total_pedido": 16400,
    "fecha_pedido": "2026-12-04T14:00:00.000Z"
  },
  "productos": [
    {
      "producto_id": 14,
      "nombre": "Bowl de quinoa",
      "cantidad": 1,
      "precio_unitario": 13900,
      "subtotal": 13900
    }
  ],
  "impacto_ambiental": {
    "co2_ahorrado_kg": 0.39278,
    "distancia_km": 3.36,
    "envases": [
      {
        "tipo_envase_id": 1,
        "tipo_envase": "Compostable",
        "cantidad_envases": 1,
        "plasticos_evitados_unidades": 1
      }
    ],
    "cantidad_total_envases": 1,
    "plasticos_evitados_unidades": 1
  }
}
```

ID inválido: `400`, `{ "message": "ID de pedido inválido" }`; pedido inexistente o de otro usuario: `404`, `{ "message": "Pedido no encontrado" }`; error interno: `500`, `{ "message": "No se pudo obtener el detalle del pedido" }`.

#### `PATCH /orders/:id/cancel`

Requiere sesión; cancela un pedido del usuario autenticado si todavía es cancelable.

No lleva cuerpo.

**Respuesta `200`:**

```json
{
  "message": "Pedido cancelado correctamente",
  "pedido": { "id": 100, "estado_pedido": "cancelado" }
}
```

ID inválido: `400`, `{ "message": "ID de pedido inválido" }`; pedido ajeno/inexistente: `404`, `{ "message": "Pedido no encontrado" }`; estado que ya no permite cancelar: `409`, `{ "message": "Este pedido ya no se puede cancelar", "estado_actual": "en preparacion" }`; error interno: `500`, `{ "message": "No se pudo cancelar el pedido" }`.

#### `GET /orders/restaurant/me`

Requiere rol `restaurante`. No lleva cuerpo. Devuelve `total` y un arreglo `pedidos` para el restaurante asociado a la sesión. Cada pedido incluye `usuario_id`, `cliente_nombre`, `cliente_email`, `cliente_telefono` (teléfono guardado en la cuenta), `telefono_contacto` (teléfono indicado para ese pedido), importes, estado, entrega, productos y envases. El front puede construir una lista única de clientes agrupando los pedidos por `usuario_id`; los datos de contacto aparecen repetidos por cada pedido del mismo cliente.

```json
{
  "total": 1,
  "pedidos": [
    {
      "id": 100,
      "usuario_id": 20,
      "cliente_nombre": "Ana Pérez",
      "cliente_email": "ana@example.com",
      "cliente_telefono": "+54 260 4000000",
      "restaurante_id": 8,
      "direccion_entrega": "San Martín 100, San Rafael, Mendoza",
      "zona_id": 2,
      "telefono_contacto": "+54 260 4000000",
      "medio_pago": "card",
      "notas_entrega": "Tocar timbre",
      "estado_pedido": "pendiente",
      "subtotal_productos": 13900,
      "costo_envio": 2500,
      "tipo_transporte": "bicicleta",
      "total_pedido": 16400,
      "fecha_pedido": "2026-12-04T14:00:00.000Z",
      "entrega": { "distancia_km": 3.36, "co2_ahorrado_kg": 0.39278 },
      "productos": [
        {
          "producto_id": 14,
          "nombre": "Bowl de quinoa",
          "cantidad": 1,
          "precio_unitario": 13900,
          "subtotal": 13900
        }
      ],
      "envases": [
        {
          "tipo_envase_id": 1,
          "tipo_envase": "Compostable",
          "cantidad_envases": 1,
          "plasticos_evitados_unidades": 1
        }
      ],
      "cantidad_total_envases": 1,
      "plasticos_evitados_unidades": 1
    }
  ]
}
```

Si no existe un restaurante activo: `404`, `{ "message": "Restaurante no encontrado" }`; error interno: `500`, `{ "message": "No se pudieron obtener los pedidos" }`.

#### `PATCH /orders/:id/status`

Requiere rol `restaurante` y que el pedido pertenezca a ese restaurante. `estado_pedido` requerido; valores admitidos: `pendiente`, `en preparacion`, `listo`, `en camino`, `entregado`, `cancelado`.

```json
{ "estado_pedido": "en preparacion" }
```

**Respuesta `200`:**

```json
{
  "message": "Estado del pedido actualizado correctamente",
  "pedido": { "id": 100, "estado_pedido": "en preparacion" }
}
```

ID inválido: `400`, `"ID de pedido inválido"`; estado inválido: `400`, `"Estado de pedido inválido"`; restaurante no encontrado: `404`, `"Restaurante no encontrado"`; pedido de otro restaurante/inexistente: `404`, `"Pedido no encontrado en tu restaurante"`; error interno: `500`, `"Error al actualizar el estado del pedido"`.

### Transportes — `/transports`

#### `GET /transports`

Pública. Devuelve los factores de transporte activos, con el nombre usado por `POST /orders` y costo de envío:

```json
{
  "transportes": [
    { "tipo_transporte": "bicicleta", "costo_envio": 0 },
    { "tipo_transporte": "moto_electrica", "costo_envio": 2500 }
  ]
}
```

Los valores de ejemplo dependen de la configuración de base de datos. Error interno: `500`, `{ "message": "Error al obtener los tipos de transporte" }`.

### Usuario — `/users`

#### `GET /users/zones`

Pública. No requiere sesión ni lleva cuerpo. Devuelve las zonas disponibles, ordenadas por nombre:

```json
[
  { "id": 2, "nombre": "Centro" },
  { "id": 3, "nombre": "Norte" }
]
```

Si no hay zonas configuradas, devuelve `[]`. Error interno: `500`, `{ "message": "Error al obtener las zonas de cobertura" }`.

Las rutas de perfil que siguen requieren sesión.

#### `GET /users/me/address`

No lleva cuerpo. Devuelve la dirección habitual y sus coordenadas. Sin sesión: `401`; usuario inexistente: `404`, `{ "message": "Usuario no encontrado" }`; error interno: `500`, `{ "message": "Error al obtener la dirección" }`.

```json
{
  "direccion": "San Rafael, Mendoza",
  "latitud": "-34.63267190",
  "longitud": "-68.33730980"
}
```

#### `PATCH /users/me/address`

Requiere `direccion`, texto no vacío y geocodificable.

```json
{ "direccion": "San Martín 100, San Rafael, Mendoza" }
```

**Respuesta `200`:**

```json
{
  "message": "Dirección actualizada correctamente",
  "direccion": "San Martín 100, San Rafael, Mendoza",
  "latitud": "-34.63267190",
  "longitud": "-68.33730980"
}
```

Las coordenadas se obtienen del servicio de geolocalización; sus valores varían según la dirección. Dirección faltante/no encontrada: `400`.

Errores: `400` con `"La dirección es obligatoria"` o `"No se pudo encontrar la dirección"`; `404` con `"Usuario no encontrado"`; `500` con `"Error al actualizar la dirección"`.

#### `PATCH /users/me/name`

Requiere `nombre` no vacío, de 2 a 100 caracteres después de quitar espacios.

```json
{ "nombre": "Ana Pérez" }
```

**Respuesta `200`:** `{ "message": "Nombre actualizado correctamente", "nombre": "Ana Pérez" }`. Validación: `400`.

Errores `400`: `"El nombre es obligatorio"`, `"El nombre debe tener al menos 2 caracteres"` o `"El nombre no puede superar los 100 caracteres"`; `404`: `"Usuario no encontrado"`; `500`: `"Error al actualizar el nombre"`.

#### `PUT /users/me/phone`

Actualiza el teléfono del usuario autenticado. `telefono` debe ser texto no vacío y tener como máximo 30 caracteres.

```json
{ "telefono": "+54 260 4000000" }
```

**Respuesta `200`:** `{ "message": "Teléfono actualizado correctamente", "telefono": "+54 260 4000000" }`. Errores `400`: `"El teléfono es obligatorio"` o `"El teléfono no puede superar los 30 caracteres"`; `500`: `"Error al actualizar el teléfono"`.

#### `PATCH /users/me/zone`

Reemplaza la zona de cobertura del usuario. `zona_id` debe ser un ID entero positivo existente.

```json
{ "zona_id": 2 }
```

**Respuesta `200`:** `{ "message": "Zona de cobertura actualizada correctamente", "zona_id": 2 }`. Errores: `400`, `"Debes seleccionar una zona válida"`; `404`, `"Zona de cobertura no encontrada"`; `500`, `"Error al actualizar la zona de cobertura"`.

#### `PATCH /users/me`

Actualiza parcialmente el perfil autenticado. Acepta cualquier combinación de `nombre`, `telefono`, `direccion` y `zona_id`. Para borrar teléfono o dirección, enviar `null` o `""`; ambos se guardan como `NULL`. Al borrar la dirección, también se limpian latitud y longitud. Una dirección no vacía debe ser geocodificable y actualiza sus coordenadas. `zona_id` debe ser un ID positivo existente y reemplaza la zona anterior del usuario.

```json
{
  "nombre": "Ana Pérez",
  "telefono": "+54 260 4000000",
  "direccion": "San Martín 100, San Rafael, Mendoza",
  "zona_id": 2
}
```

**Respuesta `200` al actualizar los campos del ejemplo:**

```json
{
  "message": "Perfil actualizado correctamente",
  "datos": {
    "nombre": "Ana Pérez",
    "telefono": "+54 260 4000000",
    "direccion": "San Martín 100, San Rafael, Mendoza",
    "latitud": -34.6,
    "longitud": -68.33,
    "zona_id": 2
  }
}
```

Ejemplo para borrar solo el teléfono y la dirección:

```json
{
  "telefono": "",
  "direccion": null
}
```

La respuesta confirma los campos borrados con valores `null`:

```json
{
  "message": "Perfil actualizado correctamente",
  "datos": {
    "telefono": null,
    "direccion": null,
    "latitud": null,
    "longitud": null
  }
}
```

Errores: `400` para nombre/teléfono/dirección/zona inválidos, dirección no encontrada o cuerpo vacío; `404` con `"Usuario no encontrado"` o `"Zona de cobertura no encontrada"`; `500` con `"Error al actualizar el perfil"`. También se mantienen disponibles los endpoints específicos de cada campo.

### Administración — `/admin`

Todas las rutas requieren sesión y rol `admin`. La lista incluye restaurantes activos e inactivos.

#### `GET /admin/restaurants`

No lleva cuerpo. Devuelve restaurantes activos e inactivos. **Respuesta `200` (elemento representativo; `horarios` siempre contiene los siete días):**

```json
{
  "total": 1,
  "restaurantes": [
    {
      "id": 8,
      "usuario_id": 12,
      "nombre": "Urban Grill",
      "descripcion": "Parrilla y cocina de estación",
      "direccion": "San Martín 840, San Rafael, Mendoza",
      "latitud": "-34.60",
      "longitud": "-68.33",
      "imagen_url": "https://example.com/urban-grill.jpg",
      "envases_biodegradables": 1,
      "entrega_sin_emisiones": 0,
      "activo": true,
      "created_at": "2026-01-15T12:00:00.000Z",
      "updated_at": "2026-12-01T12:00:00.000Z",
      "badge_sustentabilidad": ["biodegradable"],
      "categoria_restaurante_id": 2,
      "email_contacto": "restaurante@example.com",
      "zona": "Centro",
      "cantidad_pedidos": 15,
      "co2_total_ahorrado": 12.345,
      "horarios": [
        { "dia_semana": 0, "dia": "Lunes", "hora_apertura": "09:00:00", "hora_cierre": "18:00:00" },
        { "dia_semana": 1, "dia": "Martes", "hora_apertura": null, "hora_cierre": null },
        { "dia_semana": 2, "dia": "Miércoles", "hora_apertura": null, "hora_cierre": null },
        { "dia_semana": 3, "dia": "Jueves", "hora_apertura": null, "hora_cierre": null },
        { "dia_semana": 4, "dia": "Viernes", "hora_apertura": null, "hora_cierre": null },
        { "dia_semana": 5, "dia": "Sábado", "hora_apertura": null, "hora_cierre": null },
        { "dia_semana": 6, "dia": "Domingo", "hora_apertura": null, "hora_cierre": null }
      ]
    }
  ]
}
```

Error interno: `500`, `{ "message": "Error al obtener los restaurantes" }`.

#### `GET /admin/categories`

No lleva cuerpo. Lista las categorías de restaurantes. **Respuesta `200`:**

```json
{
  "total": 2,
  "categorias": [
    { "id": 1, "nombre": "Comida rápida" },
    { "id": 2, "nombre": "Parrilla" }
  ]
}
```

Error interno: `500`, `{ "message": "Error al obtener las categorías de restaurantes" }`.

#### `GET /admin/metrics`

No lleva cuerpo. Devuelve los totales del mes calendario actual. **Respuesta `200`:**

```json
{
  "metricas": {
    "ventas_mes": 125000,
    "pedidos_mes": 18,
    "co2_ahorrado_mes": 4.71234
  }
}
```

Error interno: `500`, `{ "message": "Error al obtener las métricas del panel" }`.

#### `GET /admin/zones`

No lleva cuerpo. Lista las zonas de cobertura. **Respuesta `200`:**

```json
{
  "total": 2,
  "zonas": [
    { "id": 2, "nombre": "Centro", "created_at": "2026-01-15T12:00:00.000Z" },
    { "id": 3, "nombre": "Norte", "created_at": "2026-01-16T12:00:00.000Z" }
  ]
}
```

Error interno: `500`, `{ "message": "Error al obtener las zonas de cobertura" }`.

#### `POST /admin/zones`

Crea una zona. `nombre` es obligatorio, texto no vacío de hasta 100 caracteres.

```json
{ "nombre": "Centro" }
```

**Respuesta `201`:**

```json
{
  "message": "Zona de cobertura creada correctamente",
  "zona": { "id": 2, "nombre": "Centro", "created_at": "2026-12-15T12:00:00.000Z" }
}
```

Errores: `400`, `{ "message": "El nombre de la zona es obligatorio" }` o `{ "message": "El nombre no puede superar los 100 caracteres" }`; `409`, `{ "message": "Ya existe una zona con ese nombre" }`; `500`, `{ "message": "Error al crear la zona de cobertura" }`.

#### `DELETE /admin/zones/:id`

No lleva cuerpo. Elimina una zona existente. **Respuesta `200`:**

```json
{ "message": "Zona de cobertura eliminada correctamente" }
```

Errores: `400`, `{ "message": "ID de zona inválido" }`; `404`, `{ "message": "Zona de cobertura no encontrada" }`; `500`, `{ "message": "Error al eliminar la zona de cobertura" }`.

#### `PATCH /admin/restaurants/:id/changeStatus`

Requiere `activo` booleano.

```json
{ "activo": false }
```

**Respuesta `200`:**

```json
{
  "message": "Restaurante desactivado correctamente",
  "restaurante": { "id": 8, "activo": false }
}
```

Para activar, enviar `{ "activo": true }`; la respuesta utiliza `"Restaurante activado correctamente"` y `"activo": true`. Errores: `400`, `{ "message": "ID de restaurante inválido" }` o `{ "message": "El campo activo debe ser true o false" }`; `404`, `{ "message": "Restaurante no encontrado" }`; `500`, `{ "message": "Error al actualizar el estado del restaurante" }`.

#### `PATCH /admin/restaurants/:id/badge`

Requiere `badge_sustentabilidad`, que puede ser `null` o un arreglo sin duplicados. Valores aceptados: `biodegradable`, `SinEmisiones`, `ecofriendly`. `null` quita todos los badges.

```json
{ "badge_sustentabilidad": ["ecofriendly", "SinEmisiones"] }
```

**Respuesta `200`:**

```json
{
  "message": "Badges de sustentabilidad actualizados correctamente",
  "restaurante": {
    "id": 8,
    "badge_sustentabilidad": ["ecofriendly", "SinEmisiones"]
  }
}
```

Errores: `400` con `{ "message": "ID de restaurante inválido" }`, `{ "message": "Debes enviar badge_sustentabilidad" }`, `{ "message": "Los badges deben enviarse como un arreglo o null" }` o `{ "message": "Los badges permitidos son SinEmisiones, biodegradable y ecofriendly" }`; `404`, `{ "message": "Restaurante no encontrado" }`; `500`, `{ "message": "Error al actualizar los badges del restaurante" }`.

#### `PATCH /admin/restaurants/:id/category`

Requiere `categoria_restaurante_id`, entero positivo de una categoría existente.

```json
{ "categoria_restaurante_id": 2 }
```

**Respuesta `200`:**

```json
{
  "message": "Categoría asignada correctamente",
  "restaurante": {
    "id": 8,
    "categoria_restaurante_id": 2,
    "categoria": "Parrilla"
  }
}
```

Errores: `400`, `{ "message": "ID de restaurante inválido" }` o `{ "message": "Debes enviar un ID de categoría válido" }`; `404`, `{ "message": "Restaurante no encontrado" }` o `{ "message": "Categoría de restaurante no encontrada" }`; `500`, `{ "message": "Error al asignar la categoría al restaurante" }`.

#### `DELETE /admin/restaurants/:id/category`

Quita la categoría asignada al restaurante. Errores: `400`, `"ID de restaurante inválido"`; `404`, `"Restaurante no encontrado"`; `500`, `"Error al eliminar la categoría del restaurante"`.

**Respuesta `200`:** `{ "message": "Categoría eliminada del restaurante correctamente", "restaurante": { "id": 8, "categoria_restaurante_id": null } }`.

## Resumen de pruebas realizadas

Prueba de humo ejecutada contra el servidor ya iniciado en `http://localhost:3000`, usando las cuentas de prueba proporcionadas por el usuario. No se escribieron credenciales, cookies, tokens ni datos personales de las respuestas en este documento.

| Área | Pruebas | Resultado observado |
|---|---|---|
| Público | `GET /`, `GET /restaurants`, detalle y menú de restaurante, productos públicos, categorías, productos por restaurante, transportes | `200` |
| Sesión | Login de usuario, restaurante y admin; `GET /auth/me` para cada rol | `200` en los seis requests; todos incluyeron campos de perfil leídos desde la cuenta |
| Cookie / JWT | Cookie `HttpOnly`; comparar `Max-Age` de cookie con `exp - iat` del JWT | ambos `7200` segundos |
| Autenticación inválida | `GET /auth/me` sin cookie, con token inválido y con JWT expirado | `401`; `"No authentication token provided"` o `"Invalid or expired authentication token"` |
| Errores de credenciales | Login con contraseña incorrecta y registro con email ya existente | `401`, `"Email o contraseña incorrectos"`; `409`, `"El email ya está registrado"` |
| Logout | `POST /auth/logout` con cookie de prueba | `200`, `"Logout exitoso"` y cookie expirada |
| Usuario | Dirección e historial; tipos de envase; acceso prohibido a recursos de restaurante/admin | `200` en consultas; `403` para roles no autorizados |
| Restaurante | Restaurante propio, horarios, productos y pedidos; acceso no autorizado como usuario | `200` en consultas; `403` para usuario |
| Admin | Restaurantes, categorías, métricas y zonas; acceso no autorizado como usuario | `200` en consultas; `403` para usuario |
| Validaciones seguras | Cuerpos vacíos/IDs inválidos en perfil, horarios, productos, zonas admin y pedidos | `400`, con JSON `{ "message": "<descripción del error>" }` |
| Direcciones y errores de rutas | Callback OAuth sin `code`, IDs inválidos/no existentes | `400` o `404` según el recurso |

Ejemplos de mensajes confirmados en el servidor:

```json
{ "message": "No authentication token provided" }
```

```json
{ "message": "Invalid or expired authentication token" }
```

```json
{ "message": "La dirección de entrega es obligatoria" }
```

Las rutas de escritura de datos de negocio (`POST`, `PUT`, `PATCH`, `DELETE`) se probaron solo con cuerpos/IDs inválidos para ejercitar validaciones sin alterar datos. Se verificaron también logout y registro duplicado, que no crean datos. No se creó un pedido, producto, zona ni cambio de perfil con datos válidos; los ejemplos de éxito de escritura describen el contrato del controlador y no son una confirmación de una escritura de prueba. Google OAuth real y llamadas externas de geocodificación tampoco se ejecutaron durante esta prueba.

## Variables de entorno

El backend carga su configuración con `dotenv`. Configuración habitual:

```dotenv
PORT=3000
FRONTEND_URL=http://localhost:5173
SECRET_KEY_JWT=...
DB_HOST=localhost
DB_PORT=3306
DB_USER=...
DB_PASSWORD=...
DB_NAME=...
DB_SSL_CA=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
```

No guardar credenciales reales en este documento ni en el repositorio.
