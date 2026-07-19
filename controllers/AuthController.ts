import { Request, Response } from "express";
import AuthService from "../services/AuthService";

export default class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const utilisateur = await AuthService.register(req.body);
      res.status(201).json(utilisateur);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, mot_de_passe } = req.body;
      const result = await AuthService.login(email, mot_de_passe);

      if (!result) {
        res.status(401).json({ message: "Email ou mot de passe invalide" });
        return;
      }

      res.status(200).json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}
