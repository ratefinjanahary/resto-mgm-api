import DetailCommandeModel from "../models/DetailCommandeModel";

export type DetailCommandeCreateInput = {
  id_commande: number;
  plat_id: number;
  quantite: number;
  prix_fixe: number;
};

export type DetailCommandeUpdateInput = Partial<{ quantite: number; prix_fixe: number }>;

class DetailCommandeService {
  static async getAllDetailsCommande() {
    return DetailCommandeModel.getAllDetailsCommande();
  }

  static async getDetailCommandeById(id: number) {
    const detail = await DetailCommandeModel.getDetailCommandeById(id);
    if (!detail) {
      throw new Error("Détail de commande non trouvé");
    }
    return detail;
  }

  static async createDetailCommande(data: DetailCommandeCreateInput) {
    if (!data.id_commande || !data.plat_id || !data.quantite || data.quantite < 1 || data.prix_fixe < 0) {
      throw new Error("Données de détail de commande invalides");
    }
    return DetailCommandeModel.createDetailCommande(data);
  }

  static async updateDetailCommande(id: number, data: DetailCommandeUpdateInput) {
    const existing = await DetailCommandeModel.getDetailCommandeById(id);
    if (!existing) {
      throw new Error("Détail de commande non trouvé");
    }

    return DetailCommandeModel.updateDetailCommande(id, data);
  }

  static async deleteDetailCommande(id: number) {
    const existing = await DetailCommandeModel.getDetailCommandeById(id);
    if (!existing) {
      throw new Error("Détail de commande non trouvé");
    }

    await DetailCommandeModel.deleteDetailCommande(id);
  }
}

export default DetailCommandeService;
