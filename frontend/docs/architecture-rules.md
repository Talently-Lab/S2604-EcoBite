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
- **El estado compartido va en stores de Zustand**, dentro de `stores/` del módulo. Si lo usa más de un módulo va en `shared/stores/` (sesión, catálogo de restaurantes, platos, carrito y pedidos), con sus tipos en `shared/types/` y sus datos mock en `shared/mocks/`. No se usa Context ni estado local para datos que comparten varios componentes o páginas.
  - `useState` queda para estado efímero de un solo componente: inputs de un formulario, búsqueda y filtros de una pantalla, si un diálogo está abierto.
  - Los componentes leen el store con selectores (`useStore((state) => state.items)`), no el store entero.
  - Mientras no haya backend, los datos se guardan con el middleware `persist` y `skipHydration: true`; el layout del módulo llama a `persist.rehydrate()` al montarse. Los stores de `shared/stores/` se hidratan todos juntos con `rehydrateSharedStores()` (o el componente `SharedStoresHydrator` en layouts de servidor). Si un formulario copia datos del store a un borrador local, se monta después de hidratar con `usePersistHydrated` (`shared/lib`).
  - Las páginas que muestran datos de un store persistido esperan a que se hidrate (skeleton o nada) para no mostrar el seed ni generar diferencias de hidratación.
  - Lo único que todavía usa `createMockStore` es el inventario de materiales del portal; se va a migrar a Zustand más adelante.
- **Avisos (toasts):** se usa [sonner](https://sonner.emilkowal.ski). Hay un único `<Toaster />` (`shared/ui/Toaster.tsx`, con los tokens de `globals.css`) montado en el layout raíz; los componentes llaman a `toast.success` / `toast.error` de `sonner`, sin store propio.
- **Modo mock:** la variable `NEXT_PUBLIC_USE_MOCKS=true` (leída como `USE_MOCKS` en `shared/config/env.ts`) hace que toda la app use datos mock. No hay fallback automático si el backend falla.
- **Cada servicio o hook de datos tiene dos ramas:** la mock (lee y escribe los stores) y la API (llama al backend y traduce los campos). Se elige con `USE_MOCKS`; en los hooks se elige la función entera (`export const useX = USE_MOCKS ? useMockX : useApiX`) para no llamar hooks de forma condicional. Al integrar un endpoint se cambia solo la rama API; las que todavía no tienen endpoint quedan con un `TODO`.
- **Rutas protegidas del cliente** (`/checkout`, `/account`): la página se envuelve en `RequireSession` (`shared/layout`), que redirige a `/login?next=<ruta>` después de hidratar la sesión, sin mostrar contenido protegido mientras tanto. El parámetro `next` se valida con `safeNextPath` (solo rutas del mismo sitio).
