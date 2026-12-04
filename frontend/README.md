# EcoBite · Frontend

## Tecnologías

| Tecnología                                   | Versión | Uso                                                              |
| -------------------------------------------- | ------- | ---------------------------------------------------------------- |
| [Next.js](https://nextjs.org) (App Router)   | 16.3    | Framework, ruteo y build                                         |
| [React](https://react.dev)                   | 19.2    | Interfaz de usuario                                              |
| [TypeScript](https://www.typescriptlang.org) | 5       | Tipado estático (modo `strict`)                                  |
| [Tailwind CSS](https://tailwindcss.com)      | 4       | Estilos, con los tokens de diseño definidos en `app/globals.css` |
| [Motion](https://motion.dev)                 | 14      | Animaciones y transiciones entre páginas                         |
| [Zustand](https://zustand.docs.pmnd.rs)      | 5       | Estado compartido (stores por módulo, persistencia mock)         |
| [Sonner](https://sonner.emilkowal.ski)       | 2       | Avisos (toasts) de toda la app                                   |
| [ESLint](https://eslint.org)                 | 9       | Linter (`eslint-config-next`)                                    |
| `next/font`                                  | —       | Tipografías Bricolage Grotesque y DM Sans                        |

## Arquitectura

El frontend es un **monolito modular**: el código se agrupa por **dominio de negocio**, no por tipo de archivo ni por página.

```
app/            Solo rutas de Next.js. Cada page.tsx / layout.tsx re-exporta desde un módulo.
modules/        Un módulo por dominio de negocio.
  auth/         Login y registro.
  account/      Cuenta del cliente: impacto, historial de pedidos y datos personales.
  restaurant/   Exploración y detalle de restaurantes, y portal del restaurante.
  orders/       Pedidos: checkout, confirmación y gestión de pedidos del restaurante.
  admin/        Panel de administración: supervisión de restaurantes y ajustes de la plataforma.
  landing/      Página de inicio.
shared/         Código reutilizable entre módulos.
  config/       Rutas de la app (routes.ts) y variables de entorno (env.ts).
  layout/       Header, carrito, footer, layout del sitio, protección de rutas y shell de los dashboards.
  lib/          Helpers (formato, envío y CO₂, pedidos, hidratación de stores, store mock temporal).
  stores/       Stores de Zustand compartidos (sesión, catálogo, platos, carrito, pedidos).
  services/     Servicios compartidos (cierre de sesión, datos del perfil).
  types/        Tipos de dominio compartidos.
  mocks/        Datos mock de los stores compartidos.
  ui/           Componentes de UI genéricos (botones, inputs, logo, íconos, piezas de dashboard).
```

Cada módulo sigue la misma estructura interna (solo las carpetas que necesite):

```
modules/<dominio>/
  components/   Componentes propios del módulo.
  context/      Contextos de React (solo lo que no puede ser un store).
  stores/       Stores de Zustand del módulo.
  lib/          Lógica pura y helpers.
  pages/        Componentes de página que usan las rutas de app/.
  services/     Llamadas al backend y mapeo de sus respuestas.
  types.ts      Tipos del dominio.
  index.ts      API pública del módulo.
```

Las reglas que hay que respetar están en [docs/architecture-rules.md](docs/architecture-rules.md).

## Gestor de paquetes

El proyecto usa **[pnpm](https://pnpm.io)**. Si no lo tienes, sigue las instrucciones que provee la página oficial.

```bash
pnpm install              # instalar dependencias
cp .env.example .env      # NEXT_PUBLIC_API_URL (backend) y NEXT_PUBLIC_USE_MOCKS (true = datos mock)
pnpm dev                  # servidor de desarrollo en http://localhost:3000
pnpm build                # build de producción
pnpm start                # servir el build de producción
pnpm lint                 # correr ESLint
```
