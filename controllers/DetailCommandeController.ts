import { Request, Response } from "express";
import DetailCommandeService from "../services/DetailCommandeService";

class DetailCommandeController {
  static async getAllDetailsCommande(req: Request, res: Response): Promise<void> {
    try {
      const details = await DetailCommandeService.getAllDetailsCommande();
      res.status(200).json({ success: true, data: details });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getDetailCommandeById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID détail commande invalide" });
        return;
      }

      const detail = await DetailCommandeService.getDetailCommandeById(id);
      res.status(200).json({ success: true, data: detail });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async createDetailCommande(req: Request, res: Response): Promise<void> {
    try {
      const { id_commande, plat_id, quantite, prix_fixe } = req.body;
      const detail = await DetailCommandeService.createDetailCommande({ id_commande, plat_id, quantite, prix_fixe });
      res.status(201).json({ success: true, data: detail });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async updateDetailCommande(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID détail commande invalide" });
        return;
      }

      const { quantite, prix_fixe } = req.body;
      const updated = await DetailCommandeService.updateDetailCommande(id, { quantite, prix_fixe });
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async deleteDetailCommande(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID détail commande invalide" });
        return;
      }

      await DetailCommandeService.deleteDetailCommande(id);
      res.status(200).json({ success: true, message: "Détail de commande supprimé" });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }
}

export default DetailCommandeController;
