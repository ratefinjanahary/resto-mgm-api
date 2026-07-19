
import { Request, Response } from "express";
import CategorieService from "../services/CategorieService";

class CategorieController {
  static async getAllCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await CategorieService.getAllCategories();
      res.status(200).json({ success: true, data: categories });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getCategorieById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID catégorie invalide" });
        return;
      }

      const categorie = await CategorieService.getCategorieById(id);
      res.status(200).json({ success: true, data: categorie });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async createCategorie(req: Request, res: Response): Promise<void> {
    try {
      const { nom } = req.body;
      const created = await CategorieService.createCategorie({ nom });
      res.status(201).json({ success: true, data: created });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async updateCategorie(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      const { nom } = req.body;
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID catégorie invalide" });
        return;
      }
      
      const updated = await CategorieService.updateCategorie(id, { nom });
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async deleteCategorie(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID catégorie invalide" });
        return;
      }
      await CategorieService.deleteCategorie(id);
      res.status(200).json({ success: true, message: "Catégorie supprimée" });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }
}

export default CategorieController;
