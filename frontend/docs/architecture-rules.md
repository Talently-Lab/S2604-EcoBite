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
- **El estado compartido va en stores de Zustand**, dentro de `stores/` del módulo (o en `shared/` si lo usa más de un módulo, como el toast). No se usa Context ni estado local para datos que comparten varios componentes o páginas.
  - `useState` queda para estado efímero de un solo componente: inputs de un formulario, búsqueda y filtros de una pantalla, si un diálogo está abierto.
  - Los componentes leen el store con selectores (`useStore((state) => state.items)`), no el store entero.
  - Mientras no haya backend, los datos se guardan con el middleware `persist` y `skipHydration: true`; el layout del módulo llama a `persist.rehydrate()` al montarse. Si un formulario copia datos del store a un borrador local, se monta después de hidratar con `usePersistHydrated` (`shared/lib`).
  - Los módulos que todavía usan `createMockStore` o Context se van a migrar a Zustand más adelante.
