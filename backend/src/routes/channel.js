import express from "express";
import db from "../db.js";

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET || "1234";

// RECUPERER TOUS LES UTILISATEURS D'UN CHANNEL
router.get("/:channelId/all_user", async (req, res) => {
    try{
        const channelId = req.params.channelId;
        const users = await db.manyOrNone(` 
            SELECT u.user_uuid, u.user_name, u.user_email, uc.user_role 
            FROM "user" u JOIN userchannel uc ON u.user_uuid = uc.user_uuid 
            WHERE uc.channel_id = $1`
            , [channelId]);


        res.json({
            channel_id: channelId,
            members_count: users.length,
            members: users
        });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
    }
});

// RECUPERER TOUS LES CHANNELS
router.get("/all_channel", async (req, res) => {
    try{
        const channels = await db.manyOrNone(` 
            SELECT * 
            FROM channel`
            );


        res.json({
            count : channels.length,
            data: channels
        });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
    }
});


// AJOUTER UN UTILISATEURS A UN CHANNEL
router.post("/:channelId/user", async (req, res) => {
    try {
        const { userUuid, role } = req.body; 
        const { channelId } = req.params;

        const channel = await db.oneOrNone('SELECT * FROM channel WHERE channel_id = $1', [channelId]);
        if (!channel) {
            return res.status(404).json({ message: "Ce channel n'existe pas." });
        }

        const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_uuid = $1', [userUuid]);
        if (!user) {
            return res.status(404).json({ message: "Cet utilisateur n'existe pas." });
        }

        const isMember = await db.oneOrNone('SELECT * FROM userchannel WHERE channel_id = $1 AND user_uuid = $2', [channelId, userUuid]);
        if (isMember) {
            return res.status(400).json({ message: "L'utilisateur est déjà dans ce channel." });
        }

        const query = `
        INSERT INTO userchannel (channel_id, user_uuid, user_role)
        VALUES ($1, $2, $3)
        `;

        await db.none(query, [channelId, userUuid, role]);

        return res.status(201).json({ 
            success: true, 
            message: "Utilisateur ajouté au channel avec succès !" 
        });

        }catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erreur" });
        }
});

//AJOUT D'UN CHANNEL
router.post("/", async (req, res) => {
    try {
        const { name, eventId } = req.body;
        const channel = await db.one(`
            INSERT INTO channel (channel_name, event_id, is_closed)
            VALUES ($1, $2, false)
            RETURNING channel_id, channel_name
        `, [name, eventId]);

        res.status(201).json({ success: true, data: channel });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// SUPPRIMER UN UTILISATEUR D'UN CHANNEL
router.delete("/:channelId/user/:userUuid", async (req, res) => {
    try {
        const { channelId, userUuid } = req.params;

        const channel = await db.oneOrNone('SELECT * FROM channel WHERE channel_id = $1', [channelId]);
        if (!channel) {
            return res.status(404).json({ message: "Ce channel n'existe pas." });
        }

        const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_uuid = $1', [userUuid]);
        if (!user) {
            return res.status(404).json({ message: "Cet utilisateur n'existe pas." });
        }

        const isMember = await db.oneOrNone('SELECT * FROM userchannel WHERE channel_id = $1 AND user_uuid = $2', [channelId, userUuid]);
        if (!isMember) {
            return res.status(400).json({ message: "L'utilisateur n'est pas dans ce channel." });
        }

        const query = `
            DELETE FROM userchannel 
            WHERE channel_id = $1 
            AND user_uuid = $2
        `;
        const result = await db.result(query, [channelId, userUuid]);
        if (result.rowCount === 0) {
            return res.status(404).json({ success: false, message: "L'utilisateur n'était pas membre de ce channel." });
        }

        res.json({ success: true, message: "L'utilisateur a été retiré du channel ."});

    } catch (error) {
        console.error("Erreur DELETE member:", error);
        res.status(500).json({ success: false, message: "Erreur lors de la suppression du membre", details: error.message });
    }
});

// SUPPRIMER UN CHANNEL
router.delete("/:channelId", async (req, res) => {
    try {
        const { channelId } = req.params;

        const event = await db.oneOrNone('SELECT * FROM channel WHERE channel_id = $1', [channelId]);
        if (!event) {
            return res.status(404).json({ message: "Ce channel n'existe pas." });
        }

        await db.none('DELETE FROM userchannel WHERE channel_id = $1', [channelId]);

        const query = `
            DELETE FROM channel 
            WHERE channel_id = $1 
        `;
        const result = await db.result(query, [channelId]);

        res.json({ success: true, message: "Le channel a été supprimé."});

    } catch (error) {
        console.error("Erreur DELETE channel:", error);
        res.status(500).json({ success: false, message: "Erreur lors de la suppression du channel", details: error.message });
    }
});



     

export default router;