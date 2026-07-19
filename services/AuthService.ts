import { Utilisateur } from "../models/UtilisateurModel";
import UtilisateurModel from "../models/UtilisateurModel";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../src/config";

export default class AuthService {
  static async register(data: { email: string; mot_de_passe: string; nom: string; role?: "client" | "admin" | "serveur" }): Promise<{ token: string; utilisateur: Omit<Utilisateur, 'mot_de_passe'> }> {
    const hashedPassword = await bcrypt.hash(data.mot_de_passe, 10);
    const utilisateur = await UtilisateurModel.createUtilisateur({
      email: data.email,
      mot_de_passe: hashedPassword,
      nom: data.nom,
      role: data.role,
    });

    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    const { mot_de_passe: _, ...userWithoutPassword } = utilisateur;
    return { token, utilisateur: userWithoutPassword };
  }

  static async login(email: string, mot_de_passe: string): Promise<{ token: string; utilisateur: Omit<Utilisateur, 'mot_de_passe'> } | null> {
    const utilisateur = await UtilisateurModel.getUtilisateurByEmail(email);
    if (!utilisateur) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!isPasswordValid) {
      return null;
    }

    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    const { mot_de_passe: _, ...userWithoutPassword } = utilisateur;
    return { token, utilisateur: userWithoutPassword };
  }
}
