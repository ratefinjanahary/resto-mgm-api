import { pool } from "../src/db";

export interface Categorie {
  id: number;
  nom: string;
}

export interface TopSellingPlat {
  nom: string;
  categorie_nom: string;
  total_ventes: number;
}

export interface Plat {
  id: number;
  nom: string;
  description: string | null;
  prix: number;
  image: string | null;
  disponible: boolean;
  categorie_id: number;
  categorie: Categorie | null;
}

class PlatModel {
  private static mapRow(row: any): Plat {
    return {
      id: row.id,
      nom: row.nom,
      description: row.description,
      prix: parseFloat(row.prix),
      image: row.image,
      disponible: row.disponible,
      categorie_id: row.categorie_id,
      categorie: row.categorie_id !== null
        ? { id: row.categorie_id, nom: row.categorie_nom }
        : null,
    };
  }

  static async getAllPlats(page: number = 1, limit: number = 10, categorie_id?: number, search?: string, disponible?: boolean): Promise<{ plats: Plat[]; total: number; page: number; limit: number; totalPages: number }> {
    const skip = (page - 1) * limit;
    const values: Array<any> = [skip, limit];
    const whereConditions: string[] = [];

    if (categorie_id !== undefined) {
      whereConditions.push(`p.categorie_id = $${values.length + 1}`);
      values.push(categorie_id);
    }

    if (search && search.trim() !== "") {
      whereConditions.push(`p.nom ILIKE $${values.length + 1}`);
      values.push(`%${search}%`);
    }

    if (disponible !== undefined) {
      whereConditions.push(`p.disponible = $${values.length + 1}`);
      values.push(disponible);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : "";

    // For count query
    const countValues: any[] = [];
    const countWhereConditions: string[] = [];
    if (categorie_id !== undefined) {
      countWhereConditions.push(`categorie_id = $${countValues.length + 1}`);
      countValues.push(categorie_id);
    }
    if (search && search.trim() !== "") {
      countWhereConditions.push(`nom ILIKE $${countValues.length + 1}`);
      countValues.push(`%${search}%`);
    }
    if (disponible !== undefined) {
      countWhereConditions.push(`disponible = $${countValues.length + 1}`);
      countValues.push(disponible);
    }
    const countWhereClause = countWhereConditions.length > 0 ? `WHERE ${countWhereConditions.join(" AND ")}` : "";

    const [platsResult, countResult] = await Promise.all([
      pool.query<Plat>(
        `SELECT p.id, p.nom, p.description, p.prix, p.image, p.disponible, p.categorie_id, c.nom AS categorie_nom
         FROM plat p
         LEFT JOIN categorie c ON p.categorie_id = c.id_categorie
         ${whereClause}
         ORDER BY p.id DESC
         OFFSET $1 LIMIT $2`,
        values
      ),
      pool.query(`SELECT COUNT(*) AS count FROM plat ${countWhereClause}`, countValues),
    ]);

    const total = parseInt(countResult.rows[0].count, 10);
    const plats = platsResult.rows.map((row) => PlatModel.mapRow(row));
    const totalPages = Math.ceil(total / limit);

    return { plats, total, page, limit, totalPages };
  }

  static async getPlatById(id: number): Promise<Plat | null> {
    const result = await pool.query<Plat>(
      `SELECT p.id, p.nom, p.description, p.prix, p.image, p.disponible, p.categorie_id, c.nom AS categorie_nom
       FROM plat p
       LEFT JOIN categorie c ON p.categorie_id = c.id_categorie
       WHERE p.id = $1`,
      [id]
    );

    return result.rows[0] ? PlatModel.mapRow(result.rows[0]) : null;
  }

  static async createPlat(data: { nom: string; description?: string; prix: number; image?: string; disponible?: boolean; categorie_id: number }): Promise<Plat> {
    const result = await pool.query<Plat>(
      `INSERT INTO plat (nom, description, prix, image, disponible, categorie_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, nom, description, prix, image, disponible, categorie_id`,
      [
        data.nom,
        data.description ?? null,
        data.prix,
        data.image ?? null,
        data.disponible !== undefined ? data.disponible : true,
        data.categorie_id,
      ]
    );

    const createdPlat = result.rows[0];
    return this.getPlatById(createdPlat.id) as Promise<Plat>;
  }

  static async updatePlat(
    id: number,
    data: Partial<{ nom: string; description: string | null; prix: number; image: string | null; disponible: boolean; categorie_id: number }>
  ): Promise<Plat> {
    const fields: string[] = [];
    const values: Array<string | number | boolean | null> = [];

    if (data.nom !== undefined) {
      fields.push(`nom = $${values.length + 1}`);
      values.push(data.nom);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${values.length + 1}`);
      values.push(data.description);
    }
    if (data.prix !== undefined) {
      fields.push(`prix = $${values.length + 1}`);
      values.push(data.prix);
    }
    if (data.image !== undefined) {
      fields.push(`image = $${values.length + 1}`);
      values.push(data.image);
    }
    if (data.disponible !== undefined) {
      fields.push(`disponible = $${values.length + 1}`);
      values.push(data.disponible);
    }
    if (data.categorie_id !== undefined) {
      fields.push(`categorie_id = $${values.length + 1}`);
      values.push(data.categorie_id);
    }

    if (fields.length === 0) {
      throw new Error("Aucune donnée fournie pour mettre à jour le plat");
    }

    values.push(id);
    const result = await pool.query<Plat>(
      `UPDATE plat SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING id, nom, description, prix, image, disponible, categorie_id`,
      values
    );

    if (result.rowCount === 0) {
      throw new Error("Plat introuvable");
    }

    return this.getPlatById(id) as Promise<Plat>;
  }

  static async deletePlat(id: number): Promise<void> {
    await pool.query("DELETE FROM plat WHERE id = $1", [id]);
  }

  static async getTopSellingPlats(limit: number = 5): Promise<TopSellingPlat[]> {
    const result = await pool.query<TopSellingPlat>(
      `SELECT p.nom, c.nom AS categorie_nom, SUM(d.quantite) AS total_ventes
       FROM plat p
       JOIN detail_commande d ON p.id = d.plat_id
       LEFT JOIN categorie c ON p.categorie_id = c.id_categorie
       GROUP BY p.id, p.nom, p.description, p.prix, p.image, p.disponible, p.categorie_id, c.nom
       ORDER BY total_ventes DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows;
  }
}

export default PlatModel;
