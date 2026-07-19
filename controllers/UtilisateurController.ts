import { Request, Response } from "express";
import UtilisateurService from "../services/UtilisateurService";

class UtilisateurController {
  static async getAllUtilisateurs(req: Request, res: Response): Promise<void> {
    try {
       const page = parseInt(req.query.page as string, 10) || 1;
       const limit = parseInt(req.query.limit as string, 10) || 10;
       const search = req.query.search as string || undefined;
       const role = req.query.role as string || undefined;
       
       const result = await UtilisateurService.getAllUtilisateurs(page, limit, search, role);
      res.status(200).json({ 
        success: true, 
        data: result.utilisateurs,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getUtilisateurById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID utilisateur invalide" });
        return;
      }

      const utilisateur = await UtilisateurService.getUtilisateurById(id);
      res.status(200).json({ success: true, data: utilisateur });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur serveur";
      res.status(404).json({ success: false, error: message });
    }
  }

  static async createUtilisateur(req: Request, res: Response): Promise<void> {
    try {
      const { email, mot_de_passe, nom, role } = req.body;
      const newUtilisateur = await UtilisateurService.createUtilisateur({ email, mot_de_passe, nom, role });
      res.status(201).json({ success: true, data: newUtilisateur });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur serveur";
      res.status(400).json({ success: false, error: message });
    }
  }

  static async updateUtilisateur(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID utilisateur invalide" });
        return;
      }

      const { email, mot_de_passe, nom, role } = req.body;
      const updatedUtilisateur = await UtilisateurService.updateUtilisateur(id, { email, mot_de_passe, nom, role });
      res.status(200).json({ success: true, data: updatedUtilisateur });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur serveur";
      res.status(400).json({ success: false, error: message });
    }
  }

  static async deleteUtilisateur(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID utilisateur invalide" });
        return;
      }

      await UtilisateurService.deleteUtilisateur(id);
      res.status(200).json({ success: true, message: "Utilisateur supprimé" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur serveur";
      res.status(404).json({ success: false, error: message });
    }
  }
}

export default UtilisateurController;
