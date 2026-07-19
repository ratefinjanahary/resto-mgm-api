import { Router } from "express";
import CommandeController from "../controllers/CommandeController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authenticateToken, authorizeRoles(["admin", "client"]), CommandeController.getAllCommandes);
router.get("/stats/repartition", authenticateToken, authorizeRoles(["admin", "client"]), CommandeController.getStatutsRepartition);
router.get("/:id", authenticateToken, authorizeRoles(["admin", "client"]), CommandeController.getCommandeById);
router.post("/", authenticateToken, authorizeRoles(["client", "admin"]), CommandeController.createCommande);
router.put("/:id", authenticateToken, authorizeRoles(["admin"]), CommandeController.updateCommande);
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), CommandeController.deleteCommande);

export default router;
