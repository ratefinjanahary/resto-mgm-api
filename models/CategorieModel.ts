import { pool } from "../src/db";

export interface Categorie {
  id: number;
  nom: string;
}

class CategorieModel {
  static async getAllCategories(): Promise<Categorie[]> {
    const result = await pool.query("SELECT id_categorie AS id, nom FROM categorie ORDER BY nom ASC");
    return result.rows;
  }

  static async getCategorieById(id: number): Promise<Categorie | null> {
    const result = await pool.query("SELECT id_categorie AS id, nom FROM categorie WHERE id_categorie = $1", [id]);
    return result.rows[0] ?? null;
  }

  static async createCategorie(data: { nom: string }): Promise<Categorie> {
    const result = await pool.query(
      "INSERT INTO categorie (nom) VALUES ($1) RETURNING id_categorie AS id, nom",
      [data.nom]
    );
    return result.rows[0];
  }

  static async updateCategorie(id: number, data: Partial<{ nom: string }>): Promise<Categorie> {
    if (data.nom === undefined) {
      throw new Error("Aucune valeur de catégorie fournie pour la mise à jour");
    }

    const result = await pool.query(
      "UPDATE categorie SET nom = $1 WHERE id_categorie = $2 RETURNING id_categorie AS id, nom",
      [data.nom, id]
    );

    if (result.rowCount === 0) {
      throw new Error("Catégorie introuvable");
    }

    return result.rows[0];
  }

  static async deleteCategorie(id: number): Promise<void> {
    await pool.query("DELETE FROM categorie WHERE id_categorie = $1", [id]);
  }
}

export default CategorieModel;
