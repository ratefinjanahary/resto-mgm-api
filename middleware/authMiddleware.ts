import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../src/config";

interface AuthRequest extends Request {
  userId?: number;
  userRole?: "client" | "admin";
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token == null) {
    return res.sendStatus(401); // Pas de token
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      console.error("JWT Verify Error:", err);
      return res.sendStatus(403); // Token invalide ou expiré
    }
    console.log("Utilisateur décodé du token:", user);
    req.userId = user.id;
    req.userRole = user.role;
    next();
  });
};

export const authorizeRoles = (roles: Array<"client" | "admin">) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      console.log(`Accès refusé: rôle utilisateur '${req.userRole}', rôles autorisés: ${JSON.stringify(roles)}`);
      return res.status(403).json({ message: "Accès non autorisé" });
    }
    next();
  };
};
