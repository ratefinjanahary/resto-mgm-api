import CommandeModel from "../models/CommandeModel";

export type CommandeDetailInput = {
  plat_id: number;
  quantite: number;
};

export type CommandeCreateInput = {
  utilisateur_id: number;
  details: CommandeDetailInput[];
};

export type CommandeUpdateInput = Partial<{ statut: "en_attente" | "en_cours" | "livree" | "annulee"; utilisateur_id: number }>;

class CommandeService {
  static async getAllCommandes(page = 1, limit = 5, utilisateur_id?: number, statut?: string) {
    return CommandeModel.getAllCommandes(page, limit, utilisateur_id, statut);
  }

  static async getCommandeById(id: number) {
    const commande = await CommandeModel.getCommandeById(id);
    if (!commande) {
      throw new Error("Commande non trouvée");
    }
    return commande;
  }

  static async createCommande(data: CommandeCreateInput) {
    return CommandeModel.createCommande(data.utilisateur_id, data.details);
  }

  static async updateCommande(id: number, data: CommandeUpdateInput) {
    const existing = await CommandeModel.getCommandeById(id);
    if (!existing) {
      throw new Error("Commande non trouvée");
    }

    return CommandeModel.updateCommande(id, data);
  }

  static async deleteCommande(id: number) {
    const existing = await CommandeModel.getCommandeById(id);
    if (!existing) {
      throw new Error("Commande non trouvée");
    }

    await CommandeModel.deleteCommande(id);
  }

  static async getStatutsRepartition(utilisateur_id?: number) {
    return CommandeModel.getStatutsRepartition(utilisateur_id);
  }
}

export default CommandeService;
