import { Router } from "express";
import UtilisateurController from "../controllers/UtilisateurController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

router.get("/", authenticateToken, authorizeRoles(["admin", "client"]), UtilisateurController.getAllUtilisateurs);
router.get("/:id", authenticateToken, authorizeRoles(["admin", "client"]), UtilisateurController.getUtilisateurById);
router.post("/", UtilisateurController.createUtilisateur); // Le register est géré par AuthRoutes
router.put("/:id", authenticateToken, authorizeRoles(["admin", "client"]), UtilisateurController.updateUtilisateur);
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), UtilisateurController.deleteUtilisateur);

export default router;
