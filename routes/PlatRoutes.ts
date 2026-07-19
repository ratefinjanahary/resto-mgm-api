import { Router } from "express";
import PlatController from "../controllers/PlatController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

/**
 * GET /api/plats - Récupère tous les plats
 */
router.get("/", PlatController.getAllPlatController); // Public

/**
 * GET /api/plats/top-selling - Récupère les 5 plats les plus vendus
 */
router.get("/top-selling", authenticateToken,  authorizeRoles(["admin", "client"]), PlatController.getTopSellingPlatsController); // Public

/**
 * GET /api/plats/:id - Récupère un plat par son ID
 */
router.get("/:id", PlatController.getPlatByIdController); // Public

/**
 * POST /api/plats - Crée un nouveau plat
 * Body: { nom, description?, prix, image?, disponible?, categorie_id }
 */
router.post("/", authenticateToken, authorizeRoles(["admin"]), PlatController.createPlatController);

/**
 * PUT /api/plats/:id - Met à jour un plat
 * Body: { nom?, description?, prix?, image?, disponible?, categorie_id? }
 */
router.put("/:id", authenticateToken, authorizeRoles(["admin"]), PlatController.updatePlatController);

/**
 * DELETE /api/plats/:id - Supprime un plat
 */
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), PlatController.deletePlatController);

export default router;
