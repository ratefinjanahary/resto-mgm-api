import { Router } from "express";
import DetailCommandeController from "../controllers/DetailCommandeController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authenticateToken, authorizeRoles(["admin", "client"]), DetailCommandeController.getAllDetailsCommande);
router.get("/:id", authenticateToken, authorizeRoles(["admin", "client"]), DetailCommandeController.getDetailCommandeById);
router.post("/", authenticateToken, authorizeRoles(["client", "admin"]), DetailCommandeController.createDetailCommande);
router.put("/:id", authenticateToken, authorizeRoles(["admin", "client"]), DetailCommandeController.updateDetailCommande);
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), DetailCommandeController.deleteDetailCommande);

export default router;
