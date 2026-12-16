/**
 * The backend answers 404 to every "my restaurant" endpoint while the
 * restaurant is inactive (new restaurants start inactive until an admin
 * activates them). Pass it as `notFoundError` to those reads.
 */
export const inactiveRestaurantError =
  "Tu restaurante todavía no está activo. Cuando el equipo de EcoBite lo active, vas a poder cargar tu perfil, tus horarios y tus platillos, y recibir pedidos.";
