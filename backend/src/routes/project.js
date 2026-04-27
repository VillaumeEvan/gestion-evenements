import express from "express";
import db from "../db.js";

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET || "1234";

// RECUPERER TOUS LES PROJETS
router.get("/all", async (req, res) => {
    try{
        const events = await db.manyOrNone('SELECT * FROM event');
        res.json({
          success: true,count : events.length, data : events
        });

    }catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erreur" });
    }
});

// SUPPRIMER UN UTILISATEUR D'UN EVENT
router.delete("/:eventId/user", async (req, res) => {
    try {
        const { eventId } = req.params;
        const { userUuid } = req.body;

        const event = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);
        if (!event) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_uuid = $1', [userUuid]);
        if (!user) {
            return res.status(404).json({ message: "Cet utilisateur n'existe pas." });
        }

        const isMember = await db.oneOrNone('SELECT * FROM userevent WHERE event_id = $1 AND user_uuid = $2', [eventId, userUuid]);
        if (!isMember) {
            return res.status(400).json({ message: "L'utilisateur n'est pas dans cet event." });
        }

        const query = `
            DELETE FROM userevent 
            WHERE event_id = $1 
            AND user_uuid = $2
        `;
        await db.result(query, [eventId, userUuid]);

        res.json({ success: true, message: "L'utilisateur a été retiré de l'event."});

    } catch (error) {
        console.error("Erreur DELETE member:", error);
        res.status(500).json({ success: false, message: "Erreur lors de la suppression du membre", details: error.message });
    }
});

// CRÉER UN NOUVEL EVENT
router.post("/", async (req, res) => {
    try {
        const { name, date_start, date_end, place, description, registration_date_start, registration_date_end, event_max_regist_number  } = req.body;

        if (name == null || name == "")  {
            return res.status(422).json({message:"Name attribute can't be null"});
        }

        const query = `
            INSERT INTO event (
                event_name, event_date_start, event_date_end, 
                event_place, event_description, is_cancelled, is_published,
                registration_date_start, registration_date_end, event_max_regist_number
            )
            VALUES ($1, $2, $3, $4, $5, false, false, $6, $7, $8)
            RETURNING *
        `;

        const newEvent = await db.one(query, [
            name, date_start, date_end, place, description, registration_date_start, registration_date_end, event_max_regist_number
        ]);

        res.status(201).json({
            success: true,
            message: "Event créé avec succès !",
            data: newEvent
        });

    } catch (error) {
        console.error("Event creation error:", error);
        res.status(500).json({ 
            message: "Erreur lors de la création", 
            details: error.message || JSON.stringify(error),
            stack: error.stack
        });
    }
});

// MODIFIER UN EVENT (TOUS LES CHAMPS)
router.put("/:eventId", async (req, res) => {
    /**
     * Do not check the coherence of the dates with one another
     * Do not take in account the user who created the event...
     */
    try {
        const { eventId } = req.params;
        const { 
            name, date_start, date_end, place, description, registration_date_start, registration_date_end, 
            event_max_regist_number, is_cancelled, is_published
        } = req.body;

        //Date checks
        for (let date of [date_start, date_end, registration_date_start, registration_date_end]) {
            console.log("date is " + date);
            if (date != null && new Date(date) < new Date()) {
                return res.status(422).json({details:`Date ${date} is inferior to current date.`})
            }
        }
                   
        const query = `
            UPDATE event 
            SET 
                event_name = COALESCE($1, event_name), 
                event_date_start = COALESCE($2, event_date_start),
                event_date_end = COALESCE($3, event_date_end),
                event_place = COALESCE($4, event_place), 
                event_description = COALESCE($5, event_description),
                registration_date_start = COALESCE($6, registration_date_start),
                registration_date_end = COALESCE($7, registration_date_end),
                event_max_regist_number = COALESCE($8, event_max_regist_number),
                is_cancelled = COALESCE($9, is_cancelled),
                is_published = COALESCE($10, is_published),
                event_modified_at = CURRENT_DATE
            WHERE event_id = $11
            RETURNING *
        `;

        const updatedEvent = await db.oneOrNone(query, [
            name, date_start, date_end, place, description, registration_date_start, registration_date_end, 
            event_max_regist_number, is_cancelled, is_published, eventId
        ]);

        if (!updatedEvent) {
            return res.status(404).json({ message: "Event non trouvé." });
        }

        res.json({ 
            success: true, 
            message: "Event mis à jour avec succès", 
            data: updatedEvent 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur lors de la modification", details: error.message });
    }
});

// AJOUTER UN UTILISATEURS A UN EVENT
router.post("/:eventId/member", async (req, res) => {
    try {
        const { userUuid, role } = req.body; 
        const { eventId } = req.params;

        if (userUuid == null || role == null) {
            return res.status(422).json({message : "Les attributs userUuid et role ne peuvent pas être nuls."})
        }

        const event = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);
        if (!event) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        const user = await db.oneOrNone('SELECT * FROM "user" WHERE user_uuid = $1', [userUuid]);
        if (!user) {
            return res.status(404).json({ message: "Cet utilisateur n'existe pas." });
        }

        const isMember = await db.oneOrNone('SELECT * FROM userevent WHERE event_id = $1 AND user_uuid = $2', [eventId, userUuid]);
        if (isMember) {
            return res.status(400).json({ message: "L'utilisateur est deja dans cet event." });
        }

        const query = `
        INSERT INTO userevent (event_id, user_uuid, user_role)
        VALUES ($1, $2, $3)
        `;

        await db.none(query, [eventId, userUuid, role]);

        return res.status(201).json({ 
            success: true, 
            message: "Utilisateur ajouté a l'event avec succès !" 
        });

        }catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erreur" });
        }
});

// RECUPERER TOUS LES CHANNELS D'UN PROJET
router.get("/:projectId/channel", async (req, res) => {
    try{
        const projectId = req.params.projectId;
        const project = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [projectId]);
        if (!project) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        const channels = await db.manyOrNone(` 
            SELECT *
            FROM channel
            WHERE event_id = $1`
            , [projectId]);


        res.json({
          success: true, count: channels.length, data : channels
        });

        }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
        }
});

// SUPPRIMER UN EVENT
router.delete("/:eventId", async (req, res) => {
    try {
        const { eventId } = req.params;

        const event = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);
        if (!event) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        await db.none('DELETE FROM userchannel WHERE channel_id IN (SELECT channel_id FROM channel WHERE event_id = $1)', [eventId]);
        await db.none('DELETE FROM channel WHERE event_id = $1', [eventId]);
        await db.none("DELETE FROM registration WHERE event_id = $1", [eventId]);
        await db.none('DELETE FROM userevent WHERE event_id = $1', [eventId]);

        const query = `
            DELETE FROM event 
            WHERE event_id = $1 
        `;
        await db.result(query, [eventId]);

        res.json({ success: true, message: "L'event a été supprimé."});

    } catch (error) {
        console.error("Erreur DELETE event:", error);
        res.status(500).json({ success: false, message: "Erreur lors de la suppression de l'event", details: error.message });
    }
});

// RECUPERER TOUS LES INFOS D'UN PROJET
router.get("/:eventId", async (req, res) => {
    try{
        const eventId = req.params.eventId;
        const project = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);
        if (!project) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        res.json({
          success: true, data : project
        });

        }catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
        }
});







export default router;