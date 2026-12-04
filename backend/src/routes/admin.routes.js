import { Router } from "express";

import { requireAuth } from "../middleware/requireAuth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

import {
  getAllRestaurantsController,
  updateRestaurantStatusController,
  updateRestaurantBadgeController,
  assignRestaurantCategoryController,
  deleteRestaurantCategoryController
} from "../controllers/admin.controllers.js";

const router = Router();

// Todas las rutas de administración requieren autenticación y rol admin
router.use(requireAuth, requireAdmin);

// Listar todos los restaurantes
router.get("/restaurants", getAllRestaurantsController);

// Cambiar el estado de un restaurante
router.patch(
  "/restaurants/:id/changeStatus",
    updateRestaurantStatusController
);

router.patch(
  "/restaurants/:id/badge",
  updateRestaurantBadgeController
);

// Asignar categoría a un restaurante
router.patch(
  "/restaurants/:id/category",
  assignRestaurantCategoryController
);

// Eliminar categoría de un restaurante
router.delete(
  "/restaurants/:id/category",
  deleteRestaurantCategoryController
);

export default router;