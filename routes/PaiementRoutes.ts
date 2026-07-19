import { Router } from "express";
import PaiementController from "../controllers/PaiementController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

// Créer un paiement (Client ou Admin)
router.post("/", authenticateToken, authorizeRoles(["client", "admin"]), PaiementController.create);

// Récupérer le paiement d'une commande
router.get("/commande/:id", authenticateToken, authorizeRoles(["client", "admin"]), PaiementController.getByCommandeId);

// Récupérer tous les paiements (Admin seulement)
router.get("/", authenticateToken, authorizeRoles(["admin"]), PaiementController.getAll);

// Mettre à jour le statut (Admin seulement)
router.put("/:id/statut", authenticateToken, authorizeRoles(["admin"]), PaiementController.updateStatut);

export default router;
