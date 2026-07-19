import { Request, Response } from "express";
import StatistiquesService from "../services/StatistiquesService";

export default class StatistiquesController {
  static async getChiffreAffaires(req: Request, res: Response): Promise<void> {
    try {
      const intervalle = (req.query.intervalle as string) || "jour";

      if (!["jour", "semaine", "mois"].includes(intervalle)) {
        res.status(400).json({
          success: false,
          error: "L'intervalle doit être 'jour', 'semaine' ou 'mois'",
        });
        return;
      }

      const caData = await StatistiquesService.getChiffreAffaires(
        intervalle as "jour" | "semaine" | "mois"
      );

      res.status(200).json({
        success: true,
        data: caData,
        message: "Chiffre d'affaires récupéré avec succès",
      });
    } catch (error) {
      console.error("Erreur lors de la récupération du chiffre d'affaires:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }
}
