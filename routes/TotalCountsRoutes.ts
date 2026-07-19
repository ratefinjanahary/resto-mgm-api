import { Router } from "express";
import TotalCountsController from "../controllers/TotalCountsController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

/**
 * GET /api/total-counts - Récupère les comptes totaux de plats, commandes et utilisateurs
 */
router.get("/", authenticateToken, authorizeRoles(["admin", "client"]), TotalCountsController.getTotalCounts);

export default router;
