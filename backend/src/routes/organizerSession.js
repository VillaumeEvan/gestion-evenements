import express from "express";
import db from "../db.js";

const router = express.Router();

function mapDbRoleToFrontendRole(dbRole) {
  if (dbRole === "owner") return "event_manager";
  if (dbRole === "manager") return "channel_chief";
  return "staff";
}

router.get("/api/organizer/session", async (req, res) => {
  try {
    const { email, eventId } = req.query;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email manquant.",
      });
    }

    const user = await db.oneOrNone(
      `
      SELECT user_uuid, user_name, user_email
      FROM "user"
      WHERE user_email = $1
      `,
      [email]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur introuvable.",
      });
    }

    let eventRole = "member";

    if (eventId) {
      const userEvent = await db.oneOrNone(
        `
        SELECT user_role
        FROM userevent
        WHERE user_uuid = $1
          AND event_id = $2
        `,
        [user.user_uuid, eventId]
      );

      eventRole = userEvent?.user_role ?? "member";
    }

    const channels = eventId
      ? await db.manyOrNone(
          `
          SELECT uc.channel_id
          FROM userchannel uc
          JOIN channel c ON c.channel_id = uc.channel_id
          WHERE uc.user_uuid = $1
            AND c.event_id = $2
          `,
          [user.user_uuid, eventId]
        )
      : await db.manyOrNone(
          `
          SELECT channel_id
          FROM userchannel
          WHERE user_uuid = $1
          `,
          [user.user_uuid]
        );

    return res.json({
      success: true,
      data: {
        userId: user.user_uuid,
        userName: user.user_name,
        userEmail: user.user_email,
        role: mapDbRoleToFrontendRole(eventRole),
        accessibleChannelIds: channels.map((channel) => channel.channel_id),
      },
    });
  } catch (error) {
    console.error("Erreur organizer session:", error);
    return res.status(500).json({
      success: false,
      message: "Erreur session organisateur.",
      details: error.message,
    });
  }
});

export default router;