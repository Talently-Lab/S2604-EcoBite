import { Router } from "express";
import {
  obtenerTransportesController,
} from "../controllers/transport.controllers.js";

const router = Router();

router.get("/", obtenerTransportesController);

export default router;