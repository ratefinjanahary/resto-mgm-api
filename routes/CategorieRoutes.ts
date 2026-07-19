import { Router } from "express";
import CategorieController from "../controllers/CategorieController";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware";

const router = Router();

router.get("/", CategorieController.getAllCategories); // Public
router.get("/:id", CategorieController.getCategorieById); // Public
router.post("/", authenticateToken, authorizeRoles(["admin"]), CategorieController.createCategorie);
router.put("/:id", authenticateToken, authorizeRoles(["admin"]), CategorieController.updateCategorie);
router.delete("/:id", authenticateToken, authorizeRoles(["admin"]), CategorieController.deleteCategorie);

export default router;
