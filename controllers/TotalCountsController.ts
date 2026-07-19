import { Request, Response } from "express";
import TotalCountsService from "../services/TotalCountsService";

export default class TotalCountsController {
  static async getTotalCounts(req: Request, res: Response): Promise<void> {
    try {
      const counts = await TotalCountsService.getTotalCounts();

      res.status(200).json({
        success: true,
        data: counts,
        message: "Comptes totaux récupérés avec succès",
      });
    } catch (error) {
      console.error("Erreur lors de la récupération des comptes totaux:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }
}