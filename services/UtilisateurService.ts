import bcrypt from "bcryptjs";
import UtilisateurModel from "../models/UtilisateurModel";

export type UtilisateurCreateInput = {
  email: string;
  mot_de_passe: string;
  nom: string;
  role?: "client" | "admin" | "serveur";
};

export type UtilisateurUpdateInput = Partial<UtilisateurCreateInput>;

class UtilisateurService {
  static async getAllUtilisateurs(page = 1, limit = 10, search?: string, role?: string) {
    const offset = (page - 1) * limit;
    const [utilisateurs, total] = await Promise.all([
      UtilisateurModel.getAllUtilisateurs(limit, offset, search, role),
      UtilisateurModel.countUtilisateurs(search, role)
    ]);

    return {
      utilisateurs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  static async getUtilisateurById(id: number) {
    return UtilisateurModel.getUtilisateurById(id);
  }

  static async createUtilisateur(data: UtilisateurCreateInput) {
    if (!data.email || !data.mot_de_passe || !data.nom) {
      throw new Error("Les champs email, mot_de_passe et nom sont obligatoires");
    }

    const exists = await UtilisateurModel.getUtilisateurByEmail(data.email);
    if (exists) {
      throw new Error("Un utilisateur avec cet e-mail existe déjà");
    }

    const hashedPassword = await bcrypt.hash(data.mot_de_passe, 10);

    return UtilisateurModel.createUtilisateur({
      ...data,
      mot_de_passe: hashedPassword,
    });
  }

  static async updateUtilisateur(id: number, data: UtilisateurUpdateInput) {
    const existing = await UtilisateurModel.getUtilisateurById(id);
    if (!existing) {
      throw new Error("Utilisateur non trouvé");
    }

    if (data.email && data.email !== existing.email) {
      const emailTaken = await UtilisateurModel.getUtilisateurByEmail(data.email);
      if (emailTaken) {
        throw new Error("L'email est déjà utilisé par un autre utilisateur");
      }
    }

    if (data.mot_de_passe) {
      data.mot_de_passe = await bcrypt.hash(data.mot_de_passe, 10);
    }

    return UtilisateurModel.updateUtilisateur(id, data);
  }

  static async deleteUtilisateur(id: number) {
    const exists = await UtilisateurModel.getUtilisateurById(id);
    if (!exists) {
      throw new Error("Utilisateur non trouvé");
    }

    await UtilisateurModel.deleteUtilisateur(id);
  }
}

export default UtilisateurService;
