import { pool } from "../src/db";

export interface CommandeSummary {
  id: number;
  utilisateur_id: number;
  statut: string;
  total: number;
  date_commande: Date;
}

export interface PlatSummary {
  id: number;
  nom: string;
  prix: number;
}

export interface DetailCommande {
  id: number;
  id_commande: number; // Renommé de commande_id
  plat_id: number;
  quantite: number;
  prix_fixe: number;
  commande: CommandeSummary;
  plat: PlatSummary;
}

export default class DetailCommandeModel {
  private static mapRow(row: any): DetailCommande {
    return {
      id: row.id,
      id_commande: row.id_commande, // Utilisation de id_commande
      plat_id: row.plat_id,
      quantite: row.quantite,
      prix_fixe: parseFloat(row.prix_fixe),
      commande: {
        id: row.id_commande, // Utilisation de id_commande
        utilisateur_id: row.commande_utilisateur_id,
        statut: row.commande_statut,
        total: parseFloat(row.commande_total),
        date_commande: row.commande_date_commande,
      },
      plat: {
        id: row.plat_id,
        nom: row.plat_nom,
        prix: parseFloat(row.plat_prix),
      },
    };
  }

  static async getAllDetailsCommande(): Promise<DetailCommande[]> {
    const result = await pool.query(
      `SELECT dc.id, dc.id_commande, dc.plat_id, dc.quantite, dc.prix_fixe,
        c.utilisateur_id AS commande_utilisateur_id, c.statut AS commande_statut,
        c.total AS commande_total, c.date_commande AS commande_date_commande,
        p.nom AS plat_nom, p.prix AS plat_prix
       FROM detail_commande dc
       JOIN commande c ON dc.id_commande = c.id 
       JOIN plat p ON dc.plat_id = p.id`
    );

    return result.rows.map(DetailCommandeModel.mapRow);
  }

  static async getDetailCommandeById(id: number): Promise<DetailCommande | null> {
    const result = await pool.query(
      `SELECT dc.id, dc.id_commande, dc.plat_id, dc.quantite, dc.prix_fixe,
        c.utilisateur_id AS commande_utilisateur_id, c.statut AS commande_statut,
        c.total AS commande_total, c.date_commande AS commande_date_commande,
        p.nom AS plat_nom, p.prix AS plat_prix
       FROM detail_commande dc
       JOIN commande c ON dc.id_commande = c.id 
       JOIN plat p ON dc.plat_id = p.id
       WHERE dc.id = $1`,
      [id]
    );

    return result.rows[0] ? DetailCommandeModel.mapRow(result.rows[0]) : null;
  }

  static async createDetailCommande(data: { id_commande: number; plat_id: number; quantite: number; prix_fixe: number }): Promise<DetailCommande> {
    const insertResult = await pool.query(
      `INSERT INTO detail_commande (id_commande, plat_id, quantite, prix_fixe)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [data.id_commande, data.plat_id, data.quantite, data.prix_fixe]
    );

    return this.getDetailCommandeById(insertResult.rows[0].id) as Promise<DetailCommande>;
  }

  static async updateDetailCommande(id: number, data: Partial<{ quantite: number; prix_fixe: number }>): Promise<DetailCommande> {
    await pool.query(
      `UPDATE detail_commande SET quantite = COALESCE($1, quantite), prix_fixe = COALESCE($2, prix_fixe) WHERE id = $3`,
      [data.quantite ?? null, data.prix_fixe ?? null, id]
    );

    return this.getDetailCommandeById(id) as Promise<DetailCommande>;
  }

  static async deleteDetailCommande(id: number): Promise<void> {
    await pool.query("DELETE FROM detail_commande WHERE id = $1", [id]);
  }
}
