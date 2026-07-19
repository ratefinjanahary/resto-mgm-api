import { Request, Response } from "express";
import PaiementService from "../services/PaiementService";

class PaiementController {
  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { commande_id, reference_transaction, mode_paiement } = req.body;
      if (!commande_id || !reference_transaction || !mode_paiement) {
        res.status(400).json({ success: false, error: "Tous les champs sont requis" });
        return;
      }
      const paiement = await PaiementService.createPaiement({
        commande_id: parseInt(commande_id, 10),
        reference_transaction,
        mode_paiement,
      });
      res.status(201).json({ success: true, data: paiement });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getByCommandeId(req: Request, res: Response): Promise<void> {
    try {
      const commandeId = parseInt(req.params.id as string, 10);
      if (isNaN(commandeId)) {
        res.status(400).json({ success: false, error: "ID commande invalide" });
        return;
      }
      const paiement = await PaiementService.getPaiementByCommandeId(commandeId);
      res.status(200).json({ success: true, data: paiement });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async updateStatut(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string, 10);
      if (isNaN(id)) {
        res.status(400).json({ success: false, error: "ID paiement invalide" });
        return;
      }
      const { statut } = req.body;
      if (!statut) {
        res.status(400).json({ success: false, error: "Statut requis" });
        return;
      }
      const updated = await PaiementService.updateStatut(id, statut);
      res.status(200).json({ success: true, data: updated });
    } catch (error) {
      res.status(400).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }

  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const paiements = await PaiementService.getAllPaiements();
      res.status(200).json({ success: true, data: paiements });
    } catch (error) {
      res.status(500).json({ success: false, error: error instanceof Error ? error.message : "Erreur serveur" });
    }
  }
}

export default PaiementController;
