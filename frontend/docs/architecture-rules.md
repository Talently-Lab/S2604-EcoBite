# Reglas de arquitectura

Reglas que sigue el frontend de EcoBite. La descripción de la arquitectura está en el [README](../README.md#arquitectura).

- **`app/` no tiene lógica:** solo define rutas, metadata y re-exporta páginas de los módulos.
- **Los módulos se nombran por dominio de negocio** (`restaurant`, `orders`), no por página (`explore`, `restaurant-portal`). Las páginas van dentro de `pages/` del módulo al que pertenecen.
  - Excepción: `admin` agrupa el panel de administración (supervisión de restaurantes y ajustes de la plataforma) aunque es un rol y no un dominio.
- **Cada módulo expone su API pública en `index.ts`.** Desde afuera se importa solo de ahí (`@/modules/auth`), nunca de archivos internos.
- **Los módulos no se importan entre sí.** Lo que se comparte va a `shared/`.
- **Las URLs se definen en `shared/config/routes.ts`.** No se escriben rutas a mano en los componentes.
- **Las variables de entorno se leen desde `shared/config/env.ts`**, no con `process.env` directo.
- **Los servicios traducen la API.** El backend usa nombres de campos en español (`nombre`, `rol`…); los servicios de cada módulo los convierten a los tipos en inglés del frontend.
- **El estado compartido va en stores de Zustand**, dentro de `stores/` del módulo. Si lo usa más de un módulo va en `shared/stores/` (sesión y carrito), con sus tipos en `shared/types/`. No se usa Context ni estado local para datos que comparten varios componentes o páginas.
  - `useState` queda para estado efímero de un solo componente: inputs de un formulario, búsqueda y filtros de una pantalla, si un diálogo está abierto.
  - Los componentes leen el store con selectores (`useStore((state) => state.items)`), no el store entero.
  - Lo que se guarda en el navegador (el carrito) usa el middleware `persist` con `skipHydration: true`. Los stores de `shared/stores/` se hidratan todos juntos con `rehydrateSharedStores()` (o el componente `SharedStoresHydrator` en layouts de servidor). Si un formulario copia datos del store a un borrador local, se monta después de hidratar con `usePersistHydrated` (`shared/lib`).
  - Las páginas que muestran datos de un store persistido esperan a que se hidrate (skeleton o nada) para no mostrar el seed ni generar diferencias de hidratación.
- **Avisos (toasts):** se usa [sonner](https://sonner.emilkowal.ski). Hay un único `<Toaster />` (`shared/ui/Toaster.tsx`, con los tokens de `globals.css`) montado en el layout raíz; los componentes llaman a `toast.success` / `toast.error` de `sonner`, sin store propio.
- **Backend en todos los flujos:** no hay datos mock ni un flag para usarlos. Todas las pantallas leen y guardan en el backend (`NEXT_PUBLIC_API_URL`). El plan de la integración está en [plan-integracion-back.md](../../plan-integracion-back.md).
  - Cliente: sesión y perfil, catálogo (`/explore`, detalle del restaurante y disponibilidad del carrito) y pedidos (checkout, confirmación e historial de `/account`).
  - Portal del restaurante: pedidos, platos, clientes (se calculan desde los pedidos) y perfil y horarios.
  - Panel admin: resumen y métricas, restaurantes (activar, desactivar, categoría e insignias) y zonas de cobertura.
  - Fuera del MVP, sin pantalla: materiales eco y eco-puntos del portal, y los datos generales de la plataforma en el admin.
- **Llamadas al backend:** se hacen con `apiFetch` (`shared/lib/api.ts`), que manda la cookie de sesión y convierte los errores en `ApiError` con el `message` del backend. `apiErrorMessage` da el texto para mostrar. No hay fallback automático si el backend falla.
- **Lecturas del backend:** los hooks usan `useRemoteData` (`shared/lib/useRemoteData.ts`), que devuelve `data`, `loading`, `error` y `reload` (para recargar después de un cambio). No se guardan en stores: el backend es la fuente de verdad.
- **Servicios compartidos:** los que usan varios módulos están en `shared/services/`: catálogo (`catalogService`, lo leen `restaurant`, el carrito y "pedir de nuevo"), pedidos (`ordersService`, lo usan `orders`, `account` y los clientes del portal) y zonas (`zonesService`, lee `GET /users/zones`). Los que usa un solo módulo están en su `services/`: el portal (`restaurant/services/restaurantService`) y el admin (`admin/services/adminService`).
- **Insignias:** `badge_sustentabilidad` es un arreglo JSON. Se lee con `parseBadges` (`shared/lib/badges.ts`). El admin asigna varias y el catálogo muestra la primera.
- **Horarios:** igual que el backend, un restaurante sin horario cargado para el día cuenta como cerrado (`isScheduleOpen`, `shared/lib/openingHours.ts`).
- **Sesión:** el backend la guarda en la cookie httpOnly `access_token`. El store de sesión (`shared/stores/sessionStore`) no se persiste ni tiene datos mock: al montarse, `SharedStoresHydrator` llama a `syncSession()` (`shared/services/sessionService`), que lee el usuario de `GET /auth/me` (y la dirección del cliente de `GET /users/me/address`). Si el backend responde error o no responde, no hay sesión. Hasta terminar esa lectura, `checked` del store es `false` y las páginas que dependen de la sesión no la muestran.
- **Perfil del cliente:** se guarda con `PATCH /users/me` (nombre, teléfono, dirección). El email no se puede editar; el teléfono y la zona no tienen endpoint de lectura y solo viven en memoria hasta recargar.
- **Rutas protegidas** (`/checkout`, `/account`, `/restaurant-portal`, `/admin`): se envuelven en `RequireSession` (`shared/layout`). Espera a que la sesión esté verificada sin mostrar contenido protegido y redirige a `/login?next=<ruta>` si no hay sesión. Con la prop `roles`, un usuario de otro rol va a su inicio (`homeForRole` en `shared/config/routes.ts`): cliente → `next` o `/account`, restaurante → portal, admin → panel. El parámetro `next` se valida con `safeNextPath` (solo rutas del mismo sitio).
- **Google OAuth:** el botón navega a `GET /auth/google` del backend. Si la cuenta existe, el backend vuelve a `/` con la cookie de sesión. Si es nueva, vuelve a `/register` con la cookie temporal `registration_token`: la página la detecta con `GET /auth/registration-data` y muestra el paso para completar la cuenta (`POST /auth/complete-registration`).
