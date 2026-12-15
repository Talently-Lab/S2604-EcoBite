import { Router } from "express";

import { actualizarDireccionController, obtenerDireccionController, obtenerZonasController, actualizarNombreController, actualizarTelefonoController, actualizarPerfilController, actualizarZonaUsuarioController} from "../controllers/user.controllers.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Listar zonas de cobertura disponibles para cualquier visitante
router.get("/zones", obtenerZonasController);

// Actualizar domicilio habitual del usuario
router.get("/me/address", requireAuth, obtenerDireccionController);
router.patch("/me/address", requireAuth, actualizarDireccionController);
router.patch("/me/name", requireAuth, actualizarNombreController);
router.put("/me/phone", requireAuth, actualizarTelefonoController);
router.patch("/me/zone", requireAuth, actualizarZonaUsuarioController);
router.patch("/me", requireAuth, actualizarPerfilController);   

export default router;