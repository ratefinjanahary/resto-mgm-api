import { pool } from "../src/db";

export type StatutPaiement = "en_attente_verification" | "valide" | "rejete";

export interface Paiement {
  id: number;
  commande_id: number;
  reference_transaction: string;
  mode_paiement: string;
  statut: StatutPaiement;
  date_paiement: Date;
}

class PaiementModel {
  private static mapRow(row: any): Paiement {
    return {
      id: row.id,
      commande_id: row.commande_id,
      reference_transaction: row.reference_transaction,
      mode_paiement: row.mode_paiement,
      statut: row.statut,
      date_paiement: row.date_paiement,
    };
  }

  static async createPaiement(data: { commande_id: number; reference_transaction: string; mode_paiement: string }): Promise<Paiement> {
    const result = await pool.query(
      `INSERT INTO paiement (commande_id, reference_transaction, mode_paiement)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [data.commande_id, data.reference_transaction, data.mode_paiement]
    );
    return this.mapRow(result.rows[0]);
  }

  static async getPaiementByCommandeId(commande_id: number): Promise<Paiement | null> {
    const result = await pool.query(
      "SELECT * FROM paiement WHERE commande_id = $1 ORDER BY date_paiement DESC LIMIT 1",
      [commande_id]
    );
    if (result.rowCount === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  static async updateStatut(id: number, statut: StatutPaiement): Promise<Paiement> {
    const result = await pool.query(
      "UPDATE paiement SET statut = $1 WHERE id = $2 RETURNING *",
      [statut, id]
    );
    if (result.rowCount === 0) throw new Error("Paiement introuvable");
    return this.mapRow(result.rows[0]);
  }

  static async getAllPaiements(): Promise<Paiement[]> {
    const result = await pool.query("SELECT * FROM paiement ORDER BY date_paiement DESC");
    return result.rows.map(this.mapRow);
  }
}

export default PaiementModel;
