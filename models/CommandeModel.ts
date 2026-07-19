import { pool } from "../src/db";

export type StatutCommande = "en_attente" | "en_cours" | "livree" | "annulee";

export interface CommandeUtilisateur {
  id: number;
  email: string;
  mot_de_passe: string;
  nom: string;
  role: "client" | "admin";
  date_creation: Date;
}

export interface CommandePlat {
  id: number;
  nom: string;
  prix: number;
}

export interface DetailCommande {
  id: number;
  commande_id: number;
  plat_id: number;
  quantite: number;
  prix_fixe: number;
  plat: CommandePlat;
}

export interface Commande {
  id: number;
  utilisateur_id: number;
  statut: StatutCommande;
  total: number;
  date_commande: Date;
  utilisateur: CommandeUtilisateur;
  details_commande: DetailCommande[];
}

type CommandeDetailInput = {
  plat_id: number;
  quantite: number;
};

class CommandeModel {
  private static mapCommandeRow(row: any): Commande {
    return {
      id: row.id,
      utilisateur_id: row.commande_utilisateur_id,
      statut: row.statut,
      total: parseFloat(row.total),
      date_commande: row.date_commande,
      utilisateur: {
        id: row.utilisateur_id,
        email: row.email,
        mot_de_passe: row.mot_de_passe,
        nom: row.utilisateur_nom,
        role: row.utilisateur_role,
        date_creation: row.utilisateur_date_creation,
      },
      details_commande: [],
    };
  }

  private static mapDetailRow(row: any): DetailCommande {
    return {
      id: row.id,
      commande_id: row.commande_id,
      plat_id: row.plat_id,
      quantite: row.quantite,
      prix_fixe: parseFloat(row.prix_fixe),
      plat: {
        id: row.plat_id,
        nom: row.plat_nom,
        prix: parseFloat(row.plat_prix),
      },
    };
  }

  static async getAllCommandes(page = 1, limit = 10, utilisateur_id?: number, statut?: string): Promise<{ commandes: Commande[]; total: number; page: number; limit: number; totalPages: number }> {
    const skip = (page - 1) * limit;
    
    let query = `
      SELECT c.id,
             c.utilisateur_id AS commande_utilisateur_id,
             c.statut,
             c.total,
             c.date_commande,
             u.id AS utilisateur_id,
             u.email,
             u.mot_de_passe,
             u.nom AS utilisateur_nom,
             u.role AS utilisateur_role,
             u.date_creation AS utilisateur_date_creation
      FROM commande c
      JOIN utilisateur u ON c.utilisateur_id = u.id
    `;
    
    const conditions: string[] = [];
    const values: any[] = [skip, limit];
    
    if (utilisateur_id) {
      values.push(utilisateur_id);
      conditions.push(`c.utilisateur_id = $${values.length}`);
    }
    
    if (statut) {
      values.push(statut);
      conditions.push(`c.statut = $${values.length}`);
    }
    
    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }
    
    query += ` ORDER BY c.date_commande DESC OFFSET $1 LIMIT $2`;
    
    const commandesResult = await pool.query(query, values);

    let countQuery = "SELECT COUNT(*) AS count FROM commande";
    const countConditions: string[] = [];
    const countValues: any[] = [];
    
    if (utilisateur_id) {
      countValues.push(utilisateur_id);
      countConditions.push(`utilisateur_id = $${countValues.length}`);
    }
    
    if (statut) {
      countValues.push(statut);
      countConditions.push(`statut = $${countValues.length}`);
    }
    
    if (countConditions.length > 0) {
      countQuery += ` WHERE ` + countConditions.join(' AND ');
    }
    const countResult = await pool.query(countQuery, countValues);
    const total = parseInt(countResult.rows[0].count, 10);

    const commandes: Commande[] = commandesResult.rows.map(CommandeModel.mapCommandeRow);
    const commandeIds = commandes.map((commande) => commande.id);

    let details: DetailCommande[] = [];
    if (commandeIds.length > 0) {
      const detailsResult = await pool.query(
        `SELECT dc.id, dc.id_commande AS commande_id, dc.plat_id, dc.quantite, dc.prix_fixe,
            p.nom AS plat_nom,
            p.prix AS plat_prix
         FROM detail_commande dc
         JOIN plat p ON dc.plat_id = p.id
         WHERE dc.id_commande = ANY($1::int[])`,
        [commandeIds]
      );
      details = detailsResult.rows.map(CommandeModel.mapDetailRow);
    }

    const commandesWithDetails = commandes.map((commande) => ({
      ...commande,
      details_commande: details.filter((detail) => detail.commande_id === commande.id),
    }));

    return {
      commandes: commandesWithDetails,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async getCommandeById(id: number): Promise<Commande | null> {
    const commandeResult = await pool.query(
      `SELECT c.id,
              c.utilisateur_id AS commande_utilisateur_id,
              c.statut,
              c.total,
              c.date_commande,
              u.id AS utilisateur_id,
              u.email,
              u.mot_de_passe,
              u.nom AS utilisateur_nom,
              u.role AS utilisateur_role,
              u.date_creation AS utilisateur_date_creation
       FROM commande c
       JOIN utilisateur u ON c.utilisateur_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (commandeResult.rowCount === 0) {
      return null;
    }

    const commande = CommandeModel.mapCommandeRow(commandeResult.rows[0]);
    const detailsResult = await pool.query(
      `SELECT dc.id, dc.id_commande AS commande_id, dc.plat_id, dc.quantite, dc.prix_fixe,
              p.nom AS plat_nom,
              p.prix AS plat_prix
       FROM detail_commande dc
       JOIN plat p ON dc.plat_id = p.id
       WHERE dc.id_commande = $1`,
      [id]
    );

    commande.details_commande = detailsResult.rows.map(CommandeModel.mapDetailRow);
    return commande;
  }

  static async createCommande(utilisateur_id: number, details: CommandeDetailInput[]): Promise<Commande> {
    if (!details || details.length === 0) {
      throw new Error("La commande doit contenir au moins un détail de commande");
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const userResult = await client.query("SELECT id FROM utilisateur WHERE id = $1", [utilisateur_id]);
      if (userResult.rowCount === 0) {
        throw new Error("Utilisateur non trouvé");
      }

      const platIds = [...new Set(details.map((item) => item.plat_id))];
      const platsResult = await client.query("SELECT id, prix FROM plat WHERE id = ANY($1::int[])", [platIds]);
      if (platsResult.rowCount !== platIds.length) {
        throw new Error("Un ou plusieurs plats sont introuvables");
      }

      const platsById = new Map<number, { id: number; prix: number }>();
      platsResult.rows.forEach((row: any) => platsById.set(row.id, { id: row.id, prix: parseFloat(row.prix) }));

      const detailRecords = details.map((item) => {
        if (!item.quantite || item.quantite < 1) {
          throw new Error("La quantité doit être un entier positif");
        }
        const plat = platsById.get(item.plat_id);
        if (!plat) {
          throw new Error(`Plat introuvable: ${item.plat_id}`);
        }
        return {
          plat_id: item.plat_id,
          quantite: item.quantite,
          prix_fixe: plat.prix,
        };
      });

      const total = detailRecords.reduce((sum, item) => sum + item.prix_fixe * item.quantite, 0);

      const commandeInsert = await client.query(
        `INSERT INTO commande (utilisateur_id, total)
         VALUES ($1, $2)
         RETURNING id`,
        [utilisateur_id, total]
      );
      const commandeId = commandeInsert.rows[0].id;

      const values: Array<number> = [];
      const placeholders = detailRecords.map((record, index) => {
        const base = index * 4;
        values.push(commandeId, record.plat_id, record.quantite, record.prix_fixe);
        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
      });

      await client.query(
        `INSERT INTO detail_commande (id_commande, plat_id, quantite, prix_fixe)
         VALUES ${placeholders.join(", ")}`,
        values
      );

      await client.query("COMMIT");
      return this.getCommandeById(commandeId) as Promise<Commande>;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  static async updateCommande(id: number, data: Partial<{ statut: StatutCommande; utilisateur_id: number }>): Promise<Commande> {
    const fields: string[] = [];
    const values: Array<string | number> = [];

    if (data.statut !== undefined) {
      fields.push(`statut = $${values.length + 1}`);
      values.push(data.statut);
    }
    if (data.utilisateur_id !== undefined) {
      fields.push(`utilisateur_id = $${values.length + 1}`);
      values.push(data.utilisateur_id);
    }

    if (fields.length === 0) {
      throw new Error("Aucune donnée fournie pour mettre à jour la commande");
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE commande SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING id`,
      values
    );

    if (result.rowCount === 0) {
      throw new Error("Commande introuvable");
    }

    return this.getCommandeById(id) as Promise<Commande>;
  }

  static async deleteCommande(id: number): Promise<void> {
    await pool.query("DELETE FROM commande WHERE id = $1", [id]);
  }

  static async getStatutsRepartition(utilisateur_id?: number): Promise<{ statut: string; count: number }[]> {
    let query = "SELECT statut, COUNT(*) as count FROM commande";
    const values: any[] = [];
    if (utilisateur_id) {
      query += " WHERE utilisateur_id = $1";
      values.push(utilisateur_id);
    }
    query += " GROUP BY statut";

    const result = await pool.query(query, values);
    return result.rows.map(row => ({
      statut: row.statut,
      count: parseInt(row.count, 10)
    }));
  }
}

export default CommandeModel;
