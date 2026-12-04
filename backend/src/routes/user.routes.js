import { Router } from "express";

import { actualizarDireccionController, obtenerDireccionController,  actualizarNombreController } from "../controllers/user.controllers.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Actualizar domicilio habitual del usuario
router.get("/me/address", requireAuth, obtenerDireccionController);
router.patch("/me/address", requireAuth, actualizarDireccionController);
router.patch("/me/name", requireAuth, actualizarNombreController);

export default router;