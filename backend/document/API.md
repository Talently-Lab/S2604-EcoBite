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

En navegador usar `fetch(url, { credentials: "include" })`; en Axios, `withCredentials: true`. El inicio de sesión establece una cookie con duración de una hora. En producción la cookie se marca `Secure`; además usa `SameSite=Strict`.

Los errores JSON suelen tener el formato `{ "message": "Descripción" }`. Los estados HTTP y mensajes concretos dependen del endpoint. La implementación actual de `requireAuth` responde `401` cuando falta la cookie; si el token existe pero falla su verificación, su `catch` responde `500`.

## Roles

| Rol | Acceso |
|---|---|
| Público | Consultas públicas, login/registro y rutas OAuth |
| Usuario (`usuario`) | Cuenta, dirección, pedidos e historial |
| Restaurante (`restaurante`) | Gestión del restaurante, horarios, productos y estados de pedidos propios |
| Administrador (`admin`) | Rutas bajo `/admin` |

El rol se obtiene del token de sesión, no de un campo enviado por el cliente en cada solicitud. Las credenciales de prueba no se incluyen en esta documentación.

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

Pública. Inicia OAuth y responde con una redirección a Google (`302`). Requiere `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_REDIRECT_URI`.

#### `GET /auth/google/callback?code=...`

Callback OAuth. Con un código válido, establece una de estas cookies y redirige al frontend:

- Usuario existente: `access_token`, luego redirige a `${FRONTEND_URL}/`.
- Usuario nuevo: `registration_token`, luego redirige a `${FRONTEND_URL}/crear-cuenta`.

Sin `code` responde `400` con `{ "message": "No code provided" }`.

#### `POST /auth/register`

Registra una cuenta local. Campos requeridos: `nombre`, `email`, `password`, `rol`. `rol` admite `usuario` o `restaurante`; para restaurante también se requiere `direccion`, que debe poder geocodificarse. La contraseña se guarda cifrada y, al completar el registro, se establece la cookie `access_token`.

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

Errores habituales: `400` por campos faltantes, rol inválido o dirección no encontrada; `409` si el email ya existe.

#### `POST /auth/login`

Campos requeridos: `email`, `password`.

```json
{ "email": "ana@example.com", "password": "contraseña-de-ejemplo" }
```

**Respuesta `200`** (también establece `access_token`):

```json
{ "message": "Login exitoso" }
```

Errores: `400` si faltan campos; `401` si el email o la contraseña no coinciden.

#### `GET /auth/registration-data`

Requiere la cookie temporal `registration_token` creada por el callback OAuth. No requiere `access_token`.

**Respuesta `200`:**

```json
{
  "email": "ana@example.com",
  "name": "Ana Pérez",
  "avatar_url": null
}
```

Sin token, token incorrecto o token vencido: `401`.

#### `POST /auth/complete-registration`

Completa un registro OAuth. Requiere `registration_token` y los campos `nombre` y `rol`; acepta los roles `usuario` o `restaurante`. Para restaurante también requiere `direccion` geocodificable. Al completar, elimina la cookie temporal y establece `access_token`.

```json
{
  "nombre": "Ana Pérez",
  "rol": "restaurante",
  "direccion": "San Martín 840, San Rafael, Mendoza"
}
```

**Respuesta `201`:** `{ "message": "Cuenta creada correctamente" }`. Puede responder `400` por validación o dirección no encontrada, `401` por token temporal ausente/incorrecto y `500` ante un error interno.

#### `GET /auth/me`

Requiere sesión. Devuelve los datos de la cuenta autenticada.

**Respuesta `200`:**

```json
{
  "id": 12,
  "name": "Ana Pérez",
  "email": "ana@example.com",
  "avatar_url": null,
  "rol": "usuario",
  "perfil_completado": true
}
```

#### `POST /auth/logout`

Pública. Borra la cookie `access_token`.

**Respuesta `200`:** `{ "message": "Logout successful" }`.

### Restaurantes — `/restaurants`

#### `GET /restaurants`

Pública. Lista restaurantes activos, incluyendo sus horarios de lunes a domingo y CO₂ ahorrado. Un día cerrado presenta `hora_apertura` y `hora_cierre` como `null`. Devuelve un arreglo; si no hay resultados, `[]`.

#### `GET /restaurants/:id`

Pública. Devuelve el registro del restaurante con el ID indicado (`400` si el ID no es válido; `404` si no existe).

#### `GET /restaurants/:id/menu`

Pública. Devuelve los productos activos del restaurante, ordenados por nombre. Si no tiene productos disponibles, la forma de respuesta cambia a:

```json
{
  "message": "Este restaurante todavía no tiene platos disponibles.",
  "menu": []
}
```

Responde `400` con ID inválido y `404` si el restaurante no existe.

#### `GET /restaurants/me`

Requiere rol `restaurante`. Devuelve el restaurante asociado a la sesión:

```json
{ "restaurante": { "id": 8, "nombre": "Urban Grill" } }
```

Si la cuenta no tiene restaurante activo asociado: `404`.

#### `GET /restaurants/me/schedule`

Requiere rol `restaurante`. Devuelve los siete días, con `dia_semana` de `0` (lunes) a `6` (domingo) y horas nulas para días cerrados.

#### `PUT /restaurants/me/schedule`

Requiere rol `restaurante`. `horarios` es obligatorio y debe contener exactamente siete elementos, uno por día, sin duplicados. `dia_semana` debe ser un entero de `0` a `6`. Las horas deben ser `HH:mm` de 24 horas, o ambas `null` para un día cerrado.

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

**Respuesta `200`:** `{ "message": "Horarios actualizados correctamente", "horarios": [...] }`. Si los datos no cumplen las reglas, responde `400`.

#### `PUT /restaurants/me/profile`

Requiere rol `restaurante`. Enviar `descripcion` e `imagen_url`; cada campo acepta texto o `null`. La URL, si no es `null`, debe usar `http` o `https`.

```json
{
  "descripcion": "Comida casera de estación",
  "imagen_url": "https://example.com/restaurante.jpg"
}
```

**Respuesta `200`:** `{ "message": "Perfil del restaurante actualizado correctamente", "restaurant": {...} }`. Error de tipo/URL: `400`; restaurante no encontrado: `404`.

### Productos — `/products`

#### `GET /products`

Pública. Lista todos los productos disponibles de restaurantes activos. La respuesta es un arreglo de productos con datos de restaurante, categoría y tipo de envase.

#### `GET /products/categories`

Pública. Devuelve las categorías disponibles como arreglo `{ "id", "nombre" }`.

#### `GET /products/tipos-envase`

Requiere sesión autenticada. Devuelve los tipos de envase como arreglo `{ "id", "nombre" }`.

#### `GET /products/restaurant/:id`

Pública. Lista los productos activos de un restaurante (`400` para ID inválido).

#### `GET /products/mine-products`

Requiere rol `restaurante`. Devuelve productos activos e inactivos del restaurante asociado:

```json
{ "total": 1, "productos": [{ "id": 8, "nombre": "Bowl de quinoa", "activo": true }] }
```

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

**Respuesta `201`:** `{ "message": "Plato creado correctamente", "producto": {...} }`. Validación o referencias inválidas: `400`; cuenta sin restaurante activo: `404`.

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

**Respuesta `200`:** `{ "message": "Plato actualizado correctamente", "producto": {...} }`. ID inválido o campos incorrectos: `400`; producto no asociado/no disponible: `404`.

#### `PATCH /products/:id/status`

Requiere rol `restaurante`. El cuerpo requiere `activo` booleano:

```json
{ "activo": false }
```

**Respuesta `200`:** `{ "message": "...", "producto": {...} }`. ID o tipo inválido: `400`; producto fuera del restaurante: `404`.

### Pedidos — `/orders`

#### `POST /orders`

Requiere sesión. Esta ruta crea una compra que puede contener pedidos para uno o varios restaurantes. El cuerpo correcto usa `pedidos` (no una propiedad superior llamada `productos`).

Campos requeridos:

| Campo | Tipo / regla |
|---|---|
| `direccion_entrega` | Texto no vacío; debe geocodificarse para calcular distancia e impacto |
| `tipo_transporte` | Texto que coincida con un factor CO₂ activo |
| `pedidos` | Arreglo no vacío |
| `pedidos[].restaurante_id` | ID entero positivo de restaurante activo |
| `pedidos[].productos` | Arreglo no vacío |
| `pedidos[].productos[].producto_id` | ID entero positivo; debe pertenecer al restaurante y estar activo |
| `pedidos[].productos[].cantidad` | Entero positivo |

```json
{
  "direccion_entrega": "Bandera de los Andes 1539, San Rafael, Mendoza",
  "tipo_transporte": "moto_electrica",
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

Los productos repetidos para un mismo restaurante se consolidan. La API calcula subtotales, costo de envío, distancia, CO₂ y envases; crea los pedidos en una transacción.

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

El ejemplo muestra la forma de respuesta; importes e impacto dependen del catálogo, el transporte y la distancia reales. Errores de campos, dirección, transporte, restaurante o productos: `400`.

#### `GET /orders/me`

Requiere sesión. Devuelve `impacto_total` y los pedidos del usuario autenticado:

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
      "direccion_entrega": "San Rafael, Mendoza",
      "estado_pedido": "pendiente",
      "subtotal_productos": 13900,
      "costo_envio": 2500,
      "tipo_transporte": "bicicleta",
      "total_pedido": 16400,
      "fecha_pedido": "2026-12-04T14:00:00.000Z",
      "entrega": { "distancia_km": 3.36, "co2_ahorrado_kg": 0.39278 },
      "productos": [],
      "envases": [],
      "cantidad_total_envases": 0,
      "plasticos_evitados_unidades": 0
    }
  ]
}
```

#### `GET /orders/:id`

Requiere sesión; solo permite consultar pedidos del usuario autenticado. Responde con `pedido`, `productos` e `impacto_ambiental`. ID inválido: `400`; pedido inexistente o de otro usuario: `404`.

#### `PATCH /orders/:id/cancel`

Requiere sesión; cancela un pedido del usuario autenticado si todavía es cancelable.

**Respuesta `200`:** `{ "message": "Pedido cancelado correctamente", "pedido": { "id": 100, "estado_pedido": "cancelado" } }`.

ID inválido: `400`; pedido ajeno/inexistente: `404`; estado que ya no permite cancelar: `409`, con `estado_actual`.

#### `GET /orders/restaurant/me`

Requiere rol `restaurante`. Devuelve `{ "total": n, "pedidos": [...] }` para el restaurante activo de la sesión. Cada elemento incluye cliente, importes, estado, entrega y productos.

#### `PATCH /orders/:id/status`

Requiere rol `restaurante` y que el pedido pertenezca a ese restaurante. `estado_pedido` requerido; valores admitidos: `pendiente`, `en preparacion`, `listo`, `en camino`, `entregado`, `cancelado`.

```json
{ "estado_pedido": "en preparacion" }
```

**Respuesta `200`:** `{ "message": "Estado del pedido actualizado correctamente", "pedido": { "id": 100, "estado_pedido": "en preparacion" } }`. ID/estado inválido: `400`; pedido ajeno: `404`.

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

Los valores de ejemplo dependen de la configuración de base de datos.

### Usuario — `/users`

Todas estas rutas requieren sesión.

#### `GET /users/me/address`

Devuelve la dirección habitual y sus coordenadas:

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

**Respuesta `200`:** `{ "message": "Dirección actualizada correctamente", "direccion": "...", "latitud": "...", "longitud": "..." }`. Dirección faltante/no encontrada: `400`.

#### `PATCH /users/me/name`

Requiere `nombre` no vacío, de 2 a 100 caracteres después de quitar espacios.

```json
{ "nombre": "Ana Pérez" }
```

**Respuesta `200`:** `{ "message": "Nombre actualizado correctamente", "nombre": "Ana Pérez" }`. Validación: `400`.

### Administración — `/admin`

Todas las rutas requieren sesión y rol `admin`. La lista incluye restaurantes activos e inactivos.

#### `GET /admin/restaurants`

Devuelve `{ "total": n, "restaurantes": [...] }`, con los siete horarios y estadísticas de CO₂.

#### `PATCH /admin/restaurants/:id/changeStatus`

Requiere `activo` booleano.

```json
{ "activo": false }
```

**Respuesta `200`:** `{ "message": "Restaurante desactivado correctamente", "restaurante": { "id": 8, "activo": false } }`. ID/tipo inválido: `400`; no existe: `404`.

#### `PATCH /admin/restaurants/:id/badge`

Requiere `badge_sustentabilidad`, que puede ser `null` o un arreglo sin duplicados. Valores aceptados: `ecofriendly`, `SinEmisiones`. `null` quita todos los badges.

```json
{ "badge_sustentabilidad": ["ecofriendly", "SinEmisiones"] }
```

**Respuesta `200`:** `{ "message": "Badges de sustentabilidad actualizados correctamente", "restaurante": {...} }`.

#### `PATCH /admin/restaurants/:id/category`

Requiere `categoria_restaurante_id`, entero positivo de una categoría existente.

```json
{ "categoria_restaurante_id": 2 }
```

**Respuesta `200`:** `{ "message": "Categoría asignada correctamente", "restaurante": { "id": 8, "categoria_restaurante_id": 2, "categoria": "..." } }`. ID inválido: `400`; restaurante o categoría inexistentes: `404`.

#### `DELETE /admin/restaurants/:id/category`

Quita la categoría asignada al restaurante.

**Respuesta `200`:** `{ "message": "Categoría eliminada del restaurante correctamente", "restaurante": { "id": 8, "categoria_restaurante_id": null } }`. ID inválido: `400`; restaurante inexistente: `404`.

## Resumen de pruebas realizadas

Prueba de humo contra el servidor activo en `http://localhost:3000`. Las tres cuentas proporcionadas pudieron iniciar sesión y `GET /auth/me` confirmó sus roles (`usuario`, `restaurante`, `admin`) con HTTP `200`.

| Prueba | Resultado |
|---|---:|
| `GET /` | `200` |
| `GET /restaurants` | `200` |
| `GET /products`, `GET /products/categories`, `GET /transports` | `200` |
| Inicio de sesión y `GET /auth/me` para los tres roles | `200` |
| `GET /users/me/address`, `GET /orders/me` como usuario | `200` |
| `GET /products/tipos-envase`, `GET /restaurants/me`, `GET /restaurants/me/schedule`, `GET /products/mine-products`, `GET /orders/restaurant/me` como restaurante | `200` |
| `GET /admin/restaurants` como admin | `200` |
| `POST /orders` con cuerpo vacío (validación, sin insertar registros) | `400`, `{"message":"La dirección de entrega es obligatoria"}` |

Estas consultas no modificaron datos. No se ejecutó una creación real de pedido o producto durante la prueba de humo, porque generaría registros persistentes; las formas de solicitud/respuesta de escritura están descritas a partir de las validaciones y controladores actuales.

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
