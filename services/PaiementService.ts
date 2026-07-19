import PaiementModel, { StatutPaiement } from "../models/PaiementModel";

class PaiementService {
  static async createPaiement(data: { commande_id: number; reference_transaction: string; mode_paiement: string }) {
    // On pourrait ajouter une vérification si un paiement existe déjà pour cette commande
    const existing = await PaiementModel.getPaiementByCommandeId(data.commande_id);
    if (existing && existing.statut === "valide") {
      throw new Error("Cette commande est déjà payée et validée.");
    }
    return PaiementModel.createPaiement(data);
  }

  static async getPaiementByCommandeId(commande_id: number) {
    return PaiementModel.getPaiementByCommandeId(commande_id);
  }

  static async updateStatut(id: number, statut: StatutPaiement) {
    return PaiementModel.updateStatut(id, statut);
  }

  static async getAllPaiements() {
    return PaiementModel.getAllPaiements();
  }
}

export default PaiementService;
