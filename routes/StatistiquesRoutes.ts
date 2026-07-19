import { Router } from "express";
import StatistiquesController from "../controllers/StatistiquesController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

/**
 * GET /api/statistiques/ca - Récupère le chiffre d'affaires par jour, semaine ou mois
 */
router.get("/ca", authenticateToken, authorizeRoles(["admin"]), StatistiquesController.getChiffreAffaires);

export default router;
