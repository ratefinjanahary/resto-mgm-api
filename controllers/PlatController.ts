import { Request, Response } from "express";
import PlatService from "../services/PlatService";

/* Classe contrôleur pour gérer les opérations sur les plats */
export default class PlatController {

  /* GET - Récupère tous les plats avec pagination */
  static async getAllPlatController(req: Request,res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const disponibleQuery = req.query.disponible;
      const categorieIdQuery = req.query.categorie_id;
      let categorie_id: number | undefined;
      let disponible: boolean | undefined;

      if (page < 1 || limit < 1) {
        res.status(400).json({
          success: false,
          error: "Les paramètres 'page' et 'limit' doivent être des nombres positifs",
        });
        return;
      }

      if (disponibleQuery !== undefined) {
        disponible = disponibleQuery === 'true';
      }

      if (categorieIdQuery !== undefined) {
        categorie_id = parseInt(categorieIdQuery as string, 10);
        if (isNaN(categorie_id)) {
          res.status(400).json({
            success: false,
            error: "Le paramètre 'categorie_id' doit être un nombre valide",
          });
          return;
        }
      }

      const { plats, total, page: currentPage, limit: currentLimit, totalPages } = await PlatService.getAllPlats(page, limit, categorie_id, search, disponible);
      res.status(200).json({
        success: true,
        data: plats,
        pagination: {
          total,
          page: currentPage,
          limit: currentLimit,
          totalPages,
        },
        message: "Plats récupérés avec succès",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }

  /* GET - Récupère un plat par son ID */
  static async getPlatByIdController(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const platId = parseInt(id as string);

      if (isNaN(platId)) {
        res.status(400).json({
          success: false,
          error: "L'ID du plat doit être un nombre valide",
        });
        return;
      }

      const plat = await PlatService.getPlatById(platId);

      if (!plat) {
        res.status(404).json({
          success: false,
          error: "Plat non trouvé",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: plat,
        message: "Plat récupéré avec succès",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }

  /* POST - Crée un nouveau plat */
  static async createPlatController(req: Request,res: Response): Promise<void> {
    try {
      const { nom, description, prix, image, disponible, categorie_id } =
        req.body;

      // Validation
      if (!nom || prix === undefined || categorie_id === undefined) {
        res.status(400).json({
          success: false,
          error: "Les champs 'nom', 'prix' et 'categorie_id' sont obligatoires",
        });
        return;
      }

      const newPlat = await PlatService.createPlat({
        nom,
        description,
        prix,
        image,
        disponible,
        categorie_id,
      });

      res.status(201).json({
        success: true,
        data: newPlat,
        message: "Plat créé avec succès",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }

  /* PUT - Met à jour un plat */
  static async updatePlatController(req: Request, res: Response ): Promise<void> {
    try {
      const { id } = req.params;
      const { nom, description, prix, image, disponible, categorie_id } =
        req.body;
      const platId = parseInt(id as string);

      if (isNaN(platId)) {
        res.status(400).json({
          success: false,
          error: "L'ID du plat doit être un nombre valide",
        });
        return;
      }

      const existingPlat = await PlatService.getPlatById(platId);
      if (!existingPlat) {
        res.status(404).json({
          success: false,
          error: "Plat non trouvé",
        });
        return;
      }

      const updateData: any = {};
      if (nom !== undefined) updateData.nom = nom;
      if (description !== undefined) updateData.description = description;
      if (prix !== undefined) updateData.prix = prix;
      if (image !== undefined) updateData.image = image;
      if (disponible !== undefined) updateData.disponible = disponible;
      if (categorie_id !== undefined) updateData.categorie_id = categorie_id;

      const updatedPlat = await PlatService.updatePlat(platId, updateData);

      res.status(200).json({
        success: true,
        data: updatedPlat,
        message: "Plat mis à jour avec succès",
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Plat non trouvé") {
        res.status(404).json({
          success: false,
          error: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }

  /* DELETE - Supprime un plat */
  static async deletePlatController(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const platId = parseInt(id as string);

      if (isNaN(platId)) {
        res.status(400).json({
          success: false,
          error: "L'ID du plat doit être un nombre valide",
        });
        return;
      }

      await PlatService.deletePlat(platId);

      res.status(200).json({
        success: true,
        message: "Plat supprimé avec succès",
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Plat non trouvé") {
        res.status(404).json({
          success: false,
          error: error.message,
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }

  /* GET - Récupère les 5 plats les plus vendus */
  static async getTopSellingPlatsController(req: Request, res: Response): Promise<void> {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const plats = await PlatService.getTopSellingPlats(limit);
      res.status(200).json({
        success: true,
        data: plats,
        message: "Top 5 plats récupérés avec succès",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Erreur serveur",
      });
    }
  }
} 
