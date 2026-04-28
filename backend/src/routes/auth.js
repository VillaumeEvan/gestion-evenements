import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from 'uuid';
import db from "../db.js";

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET || "1234";

router.get("/me", (req, res) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: "Non authentifié." });

    const decoded = jwt.verify(token, SECRET_KEY);
    return res.json({ email: decoded.email, uuid: decoded.uuid });
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: "Token invalide." });
  }
});

router.post("/register", async (req, res) => {
    try {
            const { email, password, name } = req.body;

            if (email == null || password == null || name == null
              || email == "" || password == "" || name == "") {
              return res.status(422).json({message:"Les attributs email, password et name ne peuvent pas être nuls."})
            }

            const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_email = $1', [email]);
            
            if (user) {
              return res.status(400).json({ message: "Cet email est déjà utilisé." });
            }
    
            const hashedPassword = await bcrypt.hash(password, 10);
            const user_uuid = uuidv4();
    
            await db.none(
              'INSERT INTO "user"(user_uuid, user_email, user_pwd, user_name) VALUES($1, $2, $3, $4)', 
              [user_uuid, email, hashedPassword, name]
            );
            
            res.status(201).json({ 
                            message: "Utilisateur créé !",
                            data: {
                                user_uuid: user_uuid
                            }
                        });

          }catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erreur : ", details: error.message });
          }
    
});

router.post("/login", async (req, res) => {
    try{
            const { email, password } = req.body;
            const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_email = $1', [email]);
            if (!user) { 
              return res.status(400).json({ message: "Utilisateur non trouvé." }); 
            }
    
            const isMatch = await bcrypt.compare(password, user.user_pwd);
            if (isMatch) {
              const token = jwt.sign({ uuid: user.user_uuid, email: user.user_email }, SECRET_KEY, { expiresIn: "1h" });
              res.cookie("token", token, { httpOnly: true });
              return res.json({ message: "Connecté avec succès !", name: user.user_name });
            }
    
            res.status(400).json({ message: "Mauvais mot de passe" });
          }catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erreur" });
          }
});

router.post("/reset-password", async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        if (!email || !newPassword) {
            return res.status(422).json({ message: "Email et nouveau mot de passe requis." });
        }

        const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_email = $1', [email]);
        if (!user) {
            return res.status(400).json({ message: "Utilisateur non trouvé." });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.none('UPDATE "user" SET user_pwd = $1 WHERE user_email = $2', [hashedPassword, email]);

        res.json({ message: "Mot de passe mis à jour avec succès." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur serveur." });
    }
});

router.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Vous avez été déconnecté avec succès." });
});

export default router;