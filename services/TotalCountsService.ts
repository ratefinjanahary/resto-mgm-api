import { pool } from "../utils/db";

class TotalCountsService {
  static async getTotalCounts() {
    const [totalPlatsRes, totalCommandesRes, totalUtilisateursRes] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM plat"),
      pool.query("SELECT COUNT(*) FROM commande"),
      pool.query("SELECT COUNT(*) FROM utilisateur"),
    ]);

    const totalPlats = parseInt(totalPlatsRes.rows[0].count, 10);
    const totalCommandes = parseInt(totalCommandesRes.rows[0].count, 10);
    const totalUtilisateurs = parseInt(totalUtilisateursRes.rows[0].count, 10);

    return {
      plats: totalPlats,
      commandes: totalCommandes,
      utilisateurs: totalUtilisateurs,
    };
  }
}

export default TotalCountsService;