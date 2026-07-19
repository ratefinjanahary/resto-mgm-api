import PlatModel from "../models/PlatModel";

export type PlatCreateInput = {
  nom: string;
  description?: string;
  prix: number;
  image?: string;
  disponible?: boolean;
  categorie_id: number;
};

export type PlatUpdateInput = Partial<PlatCreateInput>;

class PlatService {
  static async getAllPlats(page = 1, limit = 10, categorie_id?: number, search?: string, disponible?: boolean) {
    return PlatModel.getAllPlats(page, limit, categorie_id, search, disponible);
  }

  static async getPlatById(id: number) {
    return PlatModel.getPlatById(id);
  }

  static async createPlat(data: PlatCreateInput) {
    if (!data.nom || data.nom.trim().length === 0) {
      throw new Error("Le nom du plat est requis");
    }

    if (typeof data.prix !== "number" || data.prix < 0) {
      throw new Error("Le prix du plat doit être un nombre positif");
    }

    if (!data.categorie_id) {
      throw new Error("L'ID de catégorie est requis");
    }

    return PlatModel.createPlat(data);
  }

  static async updatePlat(id: number, data: PlatUpdateInput) {
    const existing = await PlatModel.getPlatById(id);
    if (!existing) {
      throw new Error("Plat non trouvé");
    }

    if (data.prix !== undefined && (typeof data.prix !== "number" || data.prix < 0)) {
      throw new Error("Le prix du plat doit être un nombre positif");
    }

    return PlatModel.updatePlat(id, data);
  }

  static async deletePlat(id: number) {
    const existing = await PlatModel.getPlatById(id);
    if (!existing) {
      throw new Error("Plat non trouvé");
    }

    await PlatModel.deletePlat(id);
  }

  static async getTopSellingPlats(limit?: number) {
    return PlatModel.getTopSellingPlats(limit);
  }
}

export default PlatService;
