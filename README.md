<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg" />
    <img src=".github/assets/logo.svg" alt="EcoBite" width="360" />
  </picture>
</p>

<p align="center"><strong>Comé rico. Elegí mejor.</strong></p>

<p align="center">
  <img src=".github/assets/hero.jpg" alt="Página de inicio de EcoBite" width="100%" />
</p>

## Sobre el proyecto

EcoBite es una plataforma de delivery de comida pensada para reducir el impacto ambiental de cada pedido. Conecta a las personas con restaurantes de su barrio que usan **envases compostables** y entregan en **bici o vehículos eléctricos**.

En cada pedido, EcoBite calcula cuánto **CO₂ se evitó** respecto de un delivery tradicional, según la distancia y el transporte elegido. Así, cada cliente ve el impacto de sus compras y cada restaurante puede mostrar sus prácticas sustentables.

La primera etapa funciona en una **zona piloto: Belgrano, Palermo y Recoleta** (CABA).

## Funcionalidades

### Para clientes

- Explorar los restaurantes, filtrarlos por tipo de cocina o por sello eco y ordenarlos.
- Ver el menú de cada local, con el tipo de envase de cada plato.
- Armar un carrito con platos de varios restaurantes y hacer el pedido en un solo checkout.
- Elegir el transporte de entrega y ver el CO₂ evitado al confirmar el pedido.
- Seguir el estado de los pedidos y consultar el historial y el impacto acumulado desde la cuenta.
- Registrarse con email y contraseña o con Google.

### Para restaurantes

- Recibir los pedidos y actualizar su estado.
- Gestionar los platos: precios, envases, categorías y disponibilidad.
- Ver sus clientes: recurrentes, nuevos e inactivos.
- Editar el perfil del local, los horarios de atención y la zona.

### Para administradores

- Ver las métricas generales de la plataforma.
- Supervisar los restaurantes: activarlos o desactivarlos y asignarles insignias de sustentabilidad.
- Gestionar las zonas de cobertura.

> El pago funciona en **modo demostración**: se elige el medio de pago, pero no se piden datos de tarjeta ni se hacen cobros.

## Estructura del repositorio

```
frontend/   Aplicación web (Next.js)
backend/    API REST (Node.js + Express + MySQL)
```

### Frontend

Las tecnologías, la arquitectura y los comandos están en [frontend/README.md](frontend/README.md). Las reglas de arquitectura están en [frontend/docs/](frontend/docs/).

### Backend

Las rutas, los roles y los ejemplos de uso están en [backend/document/API.md](backend/document/API.md).

## Cómo correrlo en local

Los dos proyectos usan **[pnpm](https://pnpm.io)**.

```bash
# Backend (http://localhost:3000)
cd backend
pnpm install
pnpm dev

# Frontend (en otra terminal)
cd frontend
pnpm install
cp .env.example .env      # completar NEXT_PUBLIC_API_URL con la URL del backend
pnpm dev -p 3001
```

El backend necesita un archivo `backend/.env` con el puerto, los datos de conexión a MySQL, las credenciales de Google OAuth y `FRONTEND_URL` (la URL del frontend, para CORS).
