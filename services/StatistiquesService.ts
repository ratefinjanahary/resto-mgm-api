import { pool } from "../utils/db";

class StatistiquesService {
  static async getChiffreAffaires(intervalle: "jour" | "semaine" | "mois") {
    // Validation stricte par whitelist
    const allowedIntervals = {
      jour: { intervalStr: "30 days", dateTruncUnit: "day" },
      semaine: { intervalStr: "12 weeks", dateTruncUnit: "week" },
      mois: { intervalStr: "12 months", dateTruncUnit: "month" },
    };

    const config = allowedIntervals[intervalle];
    if (!config) {
      throw new Error("Intervalle invalide");
    }

    const query = `
      SELECT 
        DATE_TRUNC($1, date_commande)::date AS periode,
        SUM(total)::float AS ca,
        COUNT(id)::int AS nb_commandes
      FROM commande
      WHERE statut != 'annulee'
        AND date_commande >= NOW() - CAST($2 AS interval)
      GROUP BY periode
      ORDER BY periode ASC;
    `;

    const result = await pool.query(query, [config.dateTruncUnit, config.intervalStr]);
    return result.rows;
  }
}

export default StatistiquesService;
