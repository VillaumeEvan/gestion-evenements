import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import "dotenv/config";
import pgPromise from 'pg-promise';
import { router as taskRoutes} from "./api-tasks.js";

// DATABASE CONNECTION
const pgp = pgPromise();
const db = pgp(process.env.DATABASE_URL);

// API CONFIGURATION
const app = express();

app.use(express.json());
app.use(cookieParser());

const port = Number(process.env.PORT || 8080); 
const host = process.env.HOST || "0.0.0.0";

app.listen(port, host, () => {
  console.log(`Backend running on http://${host}:${port}`);
});

const SECRET_KEY = process.env.JWT_SECRET || "1234"; // A MODIFIER

//AUTHENTIFICATION
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const user = await db.oneOrNone('SELECT * FROM "User" WHERE email = $1', [email]);
    
    if (user) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.none('INSERT INTO "User"(email, password) VALUES($1, $2)', [email, hashedPassword]);
    
    res.json({ message: "Utilisateur créé (temporairement) !" });
  }catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur : ", details: error.message });
  }
});

//CONNEXION
app.post("/api/auth/login", async (req, res) => {
  try{
    const { email, password } = req.body;
    const user = await db.oneOrNone('SELECT * FROM "User" WHERE email = $1', [email]);
    if (!user) { 
      return res.status(400).json({ message: "Utilisateur non trouvé." }); 
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const token = jwt.sign({ email: user.email }, SECRET_KEY, { expiresIn: "1h" });
      res.cookie("token", token, { httpOnly: true });
      return res.json({ message: "Connecté avec succès !" });
    }

    res.status(400).json({ message: "Mauvais mot de passe" });
  }catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur" });
  }
});

//DÉCONNEXION
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Vous avez été déconnecté avec succès." });
  });

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "backend", time: new Date().toISOString() });
});

app.get("/api/test-db", async (req, res) => {
  try {
    // On essaie de récupérer tous les utilisateurs
    const data = await db.manyOrNone('SELECT * FROM User;');
    res.json({ message: "Connexion réussie !", nb_utilisateurs: data.length, data });
  } catch (error) {
    console.error("Erreur DB:", error);
    res.status(500).json({ error: "Impossible de contacter la base de données", details: error.message });
  }
});


app.use("/", taskRoutes)


// ALL OTHER ROUTES
app.all('*', (req, res) => {
  res.status(404).send('404 - Page not found');
});


