import express from "express";
import db from "../db.js";

const router = express.Router();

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

// RECUPERER LES EVENTS LIES A UN UTILISATEUR
router.get("/organizer/events", async (req, res) => {
    try {
        const { email } = req.query;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email manquant."
            });
        }

        const user = await db.oneOrNone(
            'SELECT user_uuid, user_name, user_email FROM "user" WHERE user_email = $1',
            [email]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Utilisateur introuvable."
            });
        }

        const events = await db.manyOrNone(
            `
            SELECT DISTINCT
                e.event_id,
                e.event_name,
                e.event_place,
                e.event_date_start,
                e.event_date_end,
                e.event_description,
                e.is_cancelled,
                e.is_published,
                CASE
                    WHEN ue.user_role = 'owner' THEN 'owner'
                    WHEN uc.user_role = 'manager' THEN 'manager'
                    WHEN ue.user_role = 'manager' THEN 'manager'
                    ELSE 'member'
                END AS user_role
            FROM event e
            LEFT JOIN userevent ue
                ON ue.event_id = e.event_id
                AND ue.user_uuid = $1
            LEFT JOIN channel c
                ON c.event_id = e.event_id
            LEFT JOIN userchannel uc
                ON uc.channel_id = c.channel_id
                AND uc.user_uuid = $1
            WHERE ue.user_uuid IS NOT NULL
               OR uc.user_uuid IS NOT NULL
            ORDER BY e.event_date_start NULLS LAST, e.event_id DESC
            `,
            [user.user_uuid]
        );

        res.json({
            success: true,
            count: events.length,
            data: events
        });

    } catch (error) {
        console.error("Erreur GET /organizer/events:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors du chargement des événements organisateur.",
            details: error.message
        });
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
        const {
        user_uuid,
        name,
        date_start,
        date_end,
        place,
        description,
        registration_date_start,
        registration_date_end,
        event_max_regist_number,
        } = req.body;

        if (name == null || name == "" || user_uuid == null || user_uuid == "")  {
            return res.status(422).json({message:"Attributes name and user_uuid can't be null."});
        }

        const query = `
            INSERT INTO event (
                event_name, event_date_start, event_date_end, 
                event_place, event_description, is_cancelled, is_published,
                registration_date_start, registration_date_end, event_max_regist_number
            )
            VALUES ($1, $2, $3, $4, $5, false, true, $6, $7, $8)
            RETURNING *
        `;

        const newEvent = await db.one(query, [
            name, date_start, date_end, place, description, registration_date_start, registration_date_end, event_max_regist_number
        ]);
        console.log("user_uuid",user_uuid);
        console.log(newEvent);

        db.none("INSERT INTO userevent (user_uuid, event_id, user_role) "
            + "VALUES ($1, $2, 'owner') ON CONFLICT DO NOTHING;", [user_uuid, Number.parseInt(newEvent.event_id)]);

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
              return res.status(422).json({
                details: `Date ${date} is inferior to current date.`
           });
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

// RECUPERER LES MEMBRES D'UN EVENT
router.get("/:eventId/member", async (req, res) => {
    try {
        const { eventId } = req.params;

        const event = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);
        if (!event) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }

        const members = await db.manyOrNone(
            `
            SELECT
                ue.user_uuid,
                ue.user_role,
                u.user_email,
                u.user_name
            FROM userevent ue
            JOIN "user" u ON u.user_uuid = ue.user_uuid
            WHERE ue.event_id = $1
            ORDER BY
                CASE ue.user_role
                    WHEN 'owner' THEN 1
                    WHEN 'manager' THEN 2
                    ELSE 3
                END,
                u.user_name ASC,
                u.user_email ASC
            `,
            [eventId]
        );

        res.json({
            success: true,
            count: members.length,
            data: members,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur", details: error.message });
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
    try {
        const { eventId } = req.params;
        const project = await db.oneOrNone('SELECT * FROM event WHERE event_id = $1', [eventId]);

        if (!project) {
            return res.status(404).json({ message: "Cet event n'existe pas." });
        }
        res.json({
          success: true,
          data: project
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Erreur" });
    }
});







export default router;