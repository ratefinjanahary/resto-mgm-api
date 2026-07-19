import { pool } from "../src/db";

export interface Utilisateur {
  id: number;
  email: string;
  mot_de_passe: string;
  nom: string;
  role: "client" | "admin" | "serveur";
  date_creation: Date;
}

export default class UtilisateurModel {
  static async getAllUtilisateurs(limit: number, offset: number, search?: string, role?: string): Promise<Utilisateur[]> {
    const conditions: string[] = [];
    const params: (string | number)[] = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(nom ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      conditions.push(`role = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    params.push(limit, offset);

    const result = await pool.query(
      `SELECT id, email, mot_de_passe, nom, role, date_creation FROM utilisateur ${whereClause} ORDER BY id DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      params
    );
    return result.rows;
  }

  static async countUtilisateurs(search?: string, role?: string): Promise<number> {
    const conditions: string[] = [];
    const params: string[] = [];
    let paramIndex = 1;

    if (search) {
      conditions.push(`(nom ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      conditions.push(`role = $${paramIndex}`);
      params.push(role);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(`SELECT COUNT(*) FROM utilisateur ${whereClause}`, params);
    return parseInt(result.rows[0].count, 10);
  }

  static async getUtilisateurById(id: number): Promise<Utilisateur | null> {
    const result = await pool.query(
      "SELECT id, email, mot_de_passe, nom, role, date_creation FROM utilisateur WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  }

  static async getUtilisateurByEmail(email: string): Promise<Utilisateur | null> {
    const result = await pool.query(
      "SELECT id, email, mot_de_passe, nom, role, date_creation FROM utilisateur WHERE email = $1",
      [email]
    );
    return result.rows[0] ?? null;
  }

  static async createUtilisateur(data: { email: string;mot_de_passe: string; nom: string; role?: "client" | "admin" | "serveur"}): Promise<Utilisateur> {
    const result = await pool.query(
      `INSERT INTO utilisateur (email, mot_de_passe, nom, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, mot_de_passe, nom, role, date_creation`,
      [data.email, data.mot_de_passe, data.nom, data.role || "client"]
    );
    return result.rows[0];
  }

  static async updateUtilisateur(id: number, data: Partial<{ email: string; mot_de_passe: string; nom: string; role: "client" | "admin" | "serveur" }>): Promise<Utilisateur> {
    const result = await pool.query<Utilisateur>(
      `UPDATE utilisateur SET
         email = COALESCE($1, email),
         mot_de_passe = COALESCE($2, mot_de_passe),
         nom = COALESCE($3, nom),
         role = COALESCE($4, role)
       WHERE id = $5
       RETURNING id, email, mot_de_passe, nom, role, date_creation`,
      [data.email ?? null, data.mot_de_passe ?? null, data.nom ?? null, data.role ?? null, id]
    );

    if (result.rowCount === 0) {
      throw new Error("Utilisateur introuvable");
    }

    return result.rows[0];
  }

  static async deleteUtilisateur(id: number): Promise<void> {
    await pool.query("DELETE FROM utilisateur WHERE id = $1", [id]);
  }
}
