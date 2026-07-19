import "dotenv/config";
import { Request, Response } from "express";
import express, { Express } from "express";
import cors from "cors";
import platRoutes from "./routes/PlatRoutes";
import utilisateurRoutes from "./routes/UtilisateurRoutes";
import authRoutes from "./routes/AuthRoutes";
import categorieRoutes from "./routes/CategorieRoutes";
import commandeRoutes from "./routes/CommandeRoutes";
import detailCommandeRoutes from "./routes/DetailCommandeRoutes";
import totalCountsRoutes from "./routes/TotalCountsRoutes";
import paiementRoutes from "./routes/PaiementRoutes";
import statistiquesRoutes from "./routes/StatistiquesRoutes";


const app: Express = express();
const PORT = process.env.PORT || 3100;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes API
app.use("/api/plats", platRoutes);
app.use("/api/utilisateurs", utilisateurRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categorieRoutes);
app.use("/api/commandes", commandeRoutes);
app.use("/api/details_commande", detailCommandeRoutes);
app.use("/api/total-counts", totalCountsRoutes);
app.use("/api/paiements", paiementRoutes);
app.use("/api/statistiques", statistiquesRoutes);


// Route de santé
app.get("/health", (res:Response) => {
  res.status(200).json({
    status: "OK",
    message: "Le serveur fonctionne correctement",
    timestamp: new Date().toISOString(),
  });
});

// Route par défaut
app.get("/", (res: Response) => {
  res.status(200).json({
    message: "Bienvenue sur l'API Restaurant Order Management",
    version: "1.0.0",
    endpoints: {
        plats: {
          getAll: "GET /api/plats",
          getById: "GET /api/plats/:id",
          create: "POST /api/plats",
          update: "PUT /api/plats/:id",
          delete: "DELETE /api/plats/:id",
        },
        utilisateurs: {
          getAll: "GET /api/utilisateurs",
          getById: "GET /api/utilisateurs/:id",
          create: "POST /api/utilisateurs",
          update: "PUT /api/utilisateurs/:id",
          delete: "DELETE /api/utilisateurs/:id",
        },
        categories: {
          getAll: "GET /api/categories",
          getById: "GET /api/categories/:id",
          create: "POST /api/categories",
          update: "PUT /api/categories/:id",
          delete: "DELETE /api/categories/:id",
        },
        commandes: {
          getAll: "GET /api/commandes",
          getById: "GET /api/commandes/:id",
          create: "POST /api/commandes",
          update: "PUT /api/commandes/:id",
          delete: "DELETE /api/commandes/:id",
        },
        details_commande: {
          getAll: "GET /api/details_commande",
          getById: "GET /api/details_commande/:id",
          create: "POST /api/details_commande",
          update: "PUT /api/details_commande/:id",
          delete: "DELETE /api/details_commande/:id",
        },
        health: "GET /health",
      },
  });
});

// Gestion des erreurs 404
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "Endpoint non trouvé",
    path: req.path,
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Documentation API disponible à http://localhost:${PORT}/`);
});

export default app;
