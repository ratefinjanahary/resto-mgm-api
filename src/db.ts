import "dotenv/config";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL doit être défini dans le fichier .env");
}

export const pool = new Pool({
  connectionString,
});

pool.on("error", (error) => {
  console.error("Erreur de connexion PostgreSQL non gérée", error);
});
