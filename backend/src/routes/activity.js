import express from "express";
import db from "../db.js";

export const router = express.Router();

// GET toutes les activités d'un event
router.get("/api/event/:eventId/activity", async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await db.oneOrNone(
      "SELECT event_id FROM event WHERE event_id = $1",
      [eventId]
    );

    if (!event) {
      return res.status(404).json({ message: "Cet event n'existe pas." });
    }

    const activities = await db.manyOrNone(
      `SELECT *
       FROM activity
       WHERE event_id = $1
       ORDER BY activity_start ASC NULLS LAST, activity_id ASC`,
      [eventId]
    );

    res.json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error("Erreur GET activities:", error);
    res.status(500).json({ message: "Erreur", details: error.message });
  }
});

// GET une activité
router.get("/api/activity/:activityId", async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await db.oneOrNone(
      "SELECT * FROM activity WHERE activity_id = $1",
      [activityId]
    );

    if (!activity) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    res.json({
      success: true,
      data: activity,
    });
  } catch (error) {
    console.error("Erreur GET activity:", error);
    res.status(500).json({ message: "Erreur", details: error.message });
  }
});

// POST créer une activité pour un event
router.post("/api/event/:eventId/activity", async (req, res) => {
  try {
    const { eventId } = req.params;
    const {
      activity_name,
      activity_description,
      activity_start,
      activity_end,
    } = req.body;

    if (!activity_name?.trim()) {
      return res.status(422).json({
        message: "activity_name est obligatoire.",
      });
    }

    const event = await db.oneOrNone(
      "SELECT event_id FROM event WHERE event_id = $1",
      [eventId]
    );

    if (!event) {
      return res.status(404).json({ message: "Cet event n'existe pas." });
    }

    const newActivity = await db.one(
      `INSERT INTO activity (
        event_id,
        activity_name,
        activity_description,
        activity_start,
        activity_end,
        activity_created_at
      )
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
      RETURNING *`,
      [
        eventId,
        activity_name,
        activity_description ?? null,
        activity_start ?? null,
        activity_end ?? null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Activité créée avec succès.",
      data: newActivity,
    });
  } catch (error) {
    console.error("Erreur POST activity:", error);
    res.status(500).json({ message: "Erreur", details: error.message });
  }
});

// PUT modifier une activité
router.put("/api/activity/:activityId", async (req, res) => {
  try {
    const { activityId } = req.params;
    const {
      activity_name,
      activity_description,
      activity_start,
      activity_end,
    } = req.body;

    const updatedActivity = await db.oneOrNone(
      `UPDATE activity
       SET
         activity_name = COALESCE($1, activity_name),
         activity_description = COALESCE($2, activity_description),
         activity_start = COALESCE($3, activity_start),
         activity_end = COALESCE($4, activity_end),
         activity_modified_at = CURRENT_TIMESTAMP
       WHERE activity_id = $5
       RETURNING *`,
      [
        activity_name ?? null,
        activity_description ?? null,
        activity_start ?? null,
        activity_end ?? null,
        activityId,
      ]
    );

    if (!updatedActivity) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    res.json({
      success: true,
      message: "Activité mise à jour avec succès.",
      data: updatedActivity,
    });
  } catch (error) {
    console.error("Erreur PUT activity:", error);
    res.status(500).json({ message: "Erreur", details: error.message });
  }
});

// DELETE supprimer une activité
router.delete("/api/activity/:activityId", async (req, res) => {
  try {
    const { activityId } = req.params;

    const activity = await db.oneOrNone(
      "SELECT activity_id FROM activity WHERE activity_id = $1",
      [activityId]
    );

    if (!activity) {
      return res.status(404).json({ message: "Activité non trouvée." });
    }

    await db.none("DELETE FROM activity WHERE activity_id = $1", [activityId]);

    res.json({
      success: true,
      message: "Activité supprimée avec succès.",
    });
  } catch (error) {
    console.error("Erreur DELETE activity:", error);
    res.status(500).json({ message: "Erreur", details: error.message });
  }
});

export default router;