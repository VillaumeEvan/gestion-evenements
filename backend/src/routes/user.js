import express from "express";
import db from "../db.js";

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET || "1234";

// RECUPERER TOUS LES UTILISATEURS
router.get("/", async (req, res) => {
    try {
        const users = await db.manyOrNone(`
            SELECT user_uuid, user_email, user_name, is_admin, user_created_at 
            FROM "user"
            ORDER BY user_name ASC
        `);

        res.json({
            success: true, count: users.length, data : users
        });

    } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs :", error);
        res.status(500).json({ 
            success: false, message: "Erreur serveur lors de la récupération des utilisateurs", details: error.message 
        });
    }
});

// RECUPERER TOUS CHANNELS D"UN UTILISATEURS
router.get("/:userId/channel", async (req, res) => {
    try {
        const userId = req.params.userId;
        const channels = await db.manyOrNone(` 
            SELECT c.*
            FROM channel c JOIN userchannel uc ON c.channel_id = uc.channel_id 
            WHERE uc.user_uuid = $1`
            , [userId]);

        res.json({
            success: true, count: channels.length, data : channels
        });

    } catch (error) {
        console.error("Erreur lors de la récupération des channels :", error);
        res.status(500).json({ 
            success: false, message: "Erreur serveur lors de la récupération des channels", details: error.message 
        });
    }
});

// RECUPERER TOUS EVENT D"UN UTILISATEURS
router.get("/:userId/event", async (req, res) => {
    try {
        const userId = req.params.userId;
        const events = await db.manyOrNone(` 
            SELECT e.*
            FROM event e JOIN userevent ue ON e.event_id = ue.event_id 
            WHERE ue.user_uuid = $1`
            , [userId]);

        res.json({
            success: true, count: events.length, data : events
        });

    } catch (error) {
        console.error("Erreur lors de la récupération des events :", error);
        res.status(500).json({ 
            success: false, message: "Erreur serveur lors de la récupération des events", details: error.message 
        });
    }
});

// RECUPERER LES DETAIL D'UN UTILISATEURS
router.get("/:userId", async (req, res) => {
    try{
        const id = req.params.userId;
        const user = await db.oneOrNone('SELECT user_uuid, user_name, is_admin, user_created_at FROM "user" WHERE user_uuid = $1', [id]);
        if (!user) { 
            return res.status(404).json({ message: "Utilisateur non trouvé." }); 
        }
        return res.json({ message: "Utilisateur trouvé.", user: user });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
    }
});


router.delete("/:userId", async(req, res) => {
    try{
        const id = req.params.userId;
        const user = await db.oneOrNone('SELECT user_uuid FROM "user" WHERE user_uuid = $1', [id]);
        if (!user) { 
            return res.status(404).json({ message: "Utilisateur non trouvé." }); 
        }
        db.none('DELETE FROM "user" WHERE user_uuid = $1', [id]);        
        return res.status(204).json({ message: "Utilisateur supprimé." });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
    }
});


export default router;