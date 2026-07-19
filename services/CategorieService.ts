import CategorieModel from "../models/CategorieModel";

export type CategorieCreateInput = {
  nom: string;
};

export type CategorieUpdateInput = Partial<CategorieCreateInput>;

class CategorieService {
  static async getAllCategories() {
    return CategorieModel.getAllCategories();
  }

  static async getCategorieById(id: number) {
    return CategorieModel.getCategorieById(id);
  }

  static async createCategorie(data: CategorieCreateInput) {
    if (!data.nom || data.nom.trim().length === 0) {
      throw new Error("Le nom de la catégorie est requis");
    }

    return CategorieModel.createCategorie(data);
  }

  static async updateCategorie(id: number, data: CategorieUpdateInput) {
    return CategorieModel.updateCategorie(id, { nom: data.nom! });
  }

  static async deleteCategorie(id: number) {
    await CategorieModel.deleteCategorie(id);
  }
}

export default CategorieService;
