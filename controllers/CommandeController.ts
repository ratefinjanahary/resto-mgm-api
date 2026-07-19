import { Request, Response } from "express";
import CommandeService from "../services/CommandeService";

class CommandeController {
  static async getAllCommandes(req: any, res: Response): Promise<void> {
    try {
      const page = parseInt((req.query.page as string) || "1", 10);
      const limit = parseInt((req.query.limit as string) || "10", 10);
      
      let utilisateur_id = req.query.utilisateur_id ? parseInt(req.query.utilisateur_id as string, 10) : undefined;
      const statut = req.query.statut as string | undefined;
      
      // Si c'est un client, on force son propre ID pour qu'il ne voit que ses commandes
      if (req.userRole === "client") {
        utilisateur_id = req.userId;
      }

      if (page < 1 || limit < 1) {
        res.status(400).json({ success: false, error: "Paramètres page et limit invalides" });
        return;
      }
      const result = await CommandeService.getAllCommandes(page, limit, utilisateur_id, statut);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getCommandeById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID commande invalide" });
        return;
      }

      const commande = await CommandeService.getCommandeById(id);
      res.status(200).json({ success: true, data: commande });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async createCommande(req: Request, res: Response): Promise<void> {
    try {
      const { utilisateur_id, details } = req.body;
      if (!utilisateur_id || !Array.isArray(details) || details.length === 0) {
        res.status(400).json({ success: false, error: "utilisateur_id et details sont requis" });
        return;
      }

      const commande = await CommandeService.createCommande({ utilisateur_id, details });
      res.status(201).json({ success: true, data: commande });
    } catch (error) {
      console.error("Erreur dans createCommande:", error);
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async updateCommande(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID commande invalide" });
        return;
      }

      const { statut, utilisateur_id } = req.body;
      const updated = await CommandeService.updateCommande(id, { statut, utilisateur_id });
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      console.error("Erreur dans updateCommande:", error);
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async deleteCommande(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (Number.isNaN(id)) {
        res.status(400).json({ success: false, error: "ID commande invalide" });
        return;
      }

      await CommandeService.deleteCommande(id);
      res.status(200).json({ success: true, message: "Commande supprimée" });
    } catch (error) {
      res.status(404).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getStatutsRepartition(req: any, res: Response): Promise<void> {
    try {
      const role = req.userRole;
      const userId = req.userId;
      
      const targetUserId = role === "client" ? userId : undefined;
      
      const stats = await CommandeService.getStatutsRepartition(targetUserId);
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }
}

export default CommandeController;
