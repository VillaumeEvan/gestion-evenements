import express from "express";
import "dotenv/config";
import db from "../db.js";
import pgp from "pg-promise";

export const router = express.Router();

//--------------------------------- POST ---------------------------------//

/**
 * Add a member in an event with a certain role
 * Requires the requester to be the owner of the event
 */
router.post("/api/event/:eventId/promotion/:receiverUuid", async (req, res) => {
    // Params
    let event_id = req.params.eventId
    let receiver_uuid = req.params.receiverUuid

    // Body
    let requester_uuid = req.body.requester_uuid
    let user_role = req.body.user_role

    if (['member', 'manager'].includes(user_role)) {

        let query = "SELECT * FROM UserEvent "
        + "WHERE event_id = $1 AND user_uuid = $2 AND user_role = 'owner'";

        db.one(query, [event_id, requester_uuid])
        .then(() => {
            query = "INSERT INTO UserEvent (user_uuid, event_id, user_role) "
            + "VALUES ($1, $2, $3)";

            db.none(query, [receiver_uuid, event_id, user_role])
            .then(() => {
                res.status(204).send();
            })
            .catch((error) => {
                console.log(error);
                res.status(500).json({details: error.message });
            })
        })
        .catch((error)=> {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with event_id ${event_id}.`})
            }
            else {console.log(error);res.status(500).json({details: error.message });}
        }) 
    }
    else {res.status(422).json({details: "Unhautorised role value for non-owner member."})}
});

/**
 * Add a member in a channel with a certain role
 * Requires the requester to be the owner of the event
 * If the member isn't on the event yet, they are automatically added
 */
router.post("/api/channel/:channelId/promotion/:receiverUuid", async (req, res) => {
  const channel_id = req.params.channelId;
  const receiver_uuid = req.params.receiverUuid;

  const requester_uuid = req.body.requester_uuid;
  const user_role = req.body.user_role;

  if (!["member", "manager"].includes(user_role)) {
    return res.status(422).json({
      details: "Unauthorized role value for channel member.",
    });
  }

  try {
    const channel = await db.oneOrNone(
      `
      SELECT event_id
      FROM channel
      WHERE channel_id = $1
      `,
      [channel_id]
    );

    if (!channel) {
      return res.status(404).json({
        details: `Channel with channel_id ${channel_id} does not exist.`,
      });
    }

    const requesterCanManageChannel = await db.oneOrNone(
      `
      SELECT
        ue.user_role AS event_role,
        uc.user_role AS channel_role
      FROM channel c
      LEFT JOIN userevent ue
        ON ue.event_id = c.event_id
       AND ue.user_uuid = $2
      LEFT JOIN userchannel uc
        ON uc.channel_id = c.channel_id
       AND uc.user_uuid = $2
      WHERE c.channel_id = $1
      `,
      [channel_id, requester_uuid]
    );

    const isOwner = requesterCanManageChannel?.event_role === "owner";
    const isChannelManager = requesterCanManageChannel?.channel_role === "manager";

    if (!isOwner && !isChannelManager) {
      return res.status(422).json({
        details: `User with user_uuid ${requester_uuid} cannot manage channel_id ${channel_id}.`,
      });
    }

    if (!isOwner && user_role === "manager") {
      return res.status(422).json({
        details: "Only event owner can assign a channel manager.",
      });
    }

    const userExists = await db.oneOrNone(
      `
      SELECT 1
      FROM "user"
      WHERE user_uuid = $1
      `,
      [receiver_uuid]
    );

    if (!userExists) {
      return res.status(404).json({
        details: `User with user_uuid ${receiver_uuid} does not exist.`,
      });
    }

    await db.none(
      `
      INSERT INTO userevent (user_uuid, event_id, user_role)
      VALUES ($1, $2, 'member')
      ON CONFLICT DO NOTHING
      `,
      [receiver_uuid, channel.event_id]
    );

    await db.none(
      `
      INSERT INTO userchannel (user_uuid, channel_id, user_role)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_uuid, channel_id)
      DO UPDATE SET user_role = EXCLUDED.user_role
      `,
      [receiver_uuid, channel_id, user_role]
    );

    return res.status(204).send();
  } catch (error) {
    console.error("Erreur POST channel promotion:", error);
    return res.status(500).json({
      details: error.message,
    });
  }
});

//--------------------------------- PUT ---------------------------------//

/**
 * Modify the role of a member within an event
 * Requires the requester to be the owner of the event
 */
router.put("/api/event/:eventId/promotion/:receiverUuid", async (req, res) => {
    // Params
    let event_id = req.params.eventId
    let receiver_uuid = req.params.receiverUuid

    // Body
    let requester_uuid = req.body.requester_uuid
    let user_role = req.body.user_role

    if (['member', 'manager'].includes(user_role)) {

        //Checks that the users are in table
        let query = "SELECT * FROM UserEvent as u1, UserEvent as u2 "
        + "WHERE u1.event_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'owner' "
        + "AND u2.event_id = $1 AND u2.user_uuid = $3";

        db.one(query, [event_id, requester_uuid, receiver_uuid])
        .then(() => {
            query = "UPDATE UserEvent SET user_role = $1 "
            + "WHERE event_id = $2 AND user_uuid = $3";

            db.none(query, [user_role, event_id, receiver_uuid])
            .then(() => {res.status(204).send();})
            .catch((error) => {res.status(500).json({details: error.message });})
        })
        .catch((error)=> {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with event_id ${event_id},
                    or user with user_uuid ${receiver_uuid} is not a member.`})
            }
            else {res.status(500).json({details: error.message });}
        }) 
    }
    else {res.status(422).json({details: "Unhautorised role value for non-owner member."})}

});


router.put("/api/channel/:channelId/promotion/:receiverUuid", async (req, res) => {
  const channel_id = req.params.channelId;
  const receiver_uuid = req.params.receiverUuid;

  const requester_uuid = req.body.requester_uuid;
  const user_role = req.body.user_role;

  if (!["member", "manager"].includes(user_role)) {
    return res.status(422).json({
      details: "Unauthorized role value for channel member.",
    });
  }

  try {
    const requesterCanManageChannel = await db.oneOrNone(
      `
      SELECT
        ue.user_role AS event_role,
        requester_channel.user_role AS requester_channel_role,
        receiver_channel.user_role AS receiver_channel_role
      FROM channel c
      LEFT JOIN userevent ue
        ON ue.event_id = c.event_id
       AND ue.user_uuid = $2
      LEFT JOIN userchannel requester_channel
        ON requester_channel.channel_id = c.channel_id
       AND requester_channel.user_uuid = $2
      LEFT JOIN userchannel receiver_channel
        ON receiver_channel.channel_id = c.channel_id
       AND receiver_channel.user_uuid = $3
      WHERE c.channel_id = $1
      `,
      [channel_id, requester_uuid, receiver_uuid]
    );

    const isOwner = requesterCanManageChannel?.event_role === "owner";
    const isChannelManager =
      requesterCanManageChannel?.requester_channel_role === "manager";
    const receiverExists =
      requesterCanManageChannel?.receiver_channel_role === "member" ||
      requesterCanManageChannel?.receiver_channel_role === "manager";

    if (!receiverExists) {
      return res.status(404).json({
        details: `User with user_uuid ${receiver_uuid} is not a member of channel_id ${channel_id}.`,
      });
    }

    if (!isOwner && !isChannelManager) {
      return res.status(422).json({
        details: `User with user_uuid ${requester_uuid} cannot manage channel_id ${channel_id}.`,
      });
    }

    if (!isOwner && user_role === "manager") {
      return res.status(422).json({
        details: "Only event owner can assign a channel manager.",
      });
    }

    await db.none(
      `
      UPDATE userchannel
      SET user_role = $1
      WHERE channel_id = $2
        AND user_uuid = $3
      `,
      [user_role, channel_id, receiver_uuid]
    );

    return res.status(204).send();
  } catch (error) {
    console.error("Erreur PUT channel promotion:", error);
    return res.status(500).json({
      details: error.message,
    });
  }
});


    //--------------------------------- DELETE ---------------------------------//

    router.delete("/api/event/:eventId/promotion/:receiverUuid", async (req, res) => {
        // Params
        let event_id = req.params.eventId
        let receiver_uuid = req.params.receiverUuid
        // Body
        let requester_uuid = req.body.requester_uuid

        let query = "SELECT * FROM UserEvent as u1, UserEvent as u2 "
        + "WHERE u1.event_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'owner' "
        + "AND u2.event_id = $1 AND u2.user_uuid = $3 AND $1 != $2";

        db.one(query, [event_id, requester_uuid, receiver_uuid])
        .then(() => {
            //We first delete the user from all channels (could it have been done with cascade? prob no)
            query = "DELETE FROM UserChannel WHERE user_uuid = $1 AND channel_id in "
            + " (SELECT channel_id FROM Channel WHERE event_id = $2);";
            db.none(query, [receiver_uuid, event_id])
            .then(() => {
                //Then we delete the user from the event
                query = "DELETE FROM UserEvent WHERE user_uuid = $1 AND event_id = $2";
                db.none(query, [receiver_uuid, event_id])
                .then(() => {res.status(204).send();})
                .catch((error) => {res.status(500).json({details: error.message });})
            })
            .catch((error) => { res.status(500).json({details: error.message });})
        })
        .catch((error)=> {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with event_id ${event_id},
                    or user with user_uuid ${receiver_uuid} is not a member.`})
            }
            else {res.status(500).json({details: error.message });}
        })   

});

router.delete("/api/channel/:channelId/promotion/:receiverUuid", async (req, res) => {
  const channel_id = req.params.channelId;
  const receiver_uuid = req.params.receiverUuid;
  const requester_uuid = req.body.requester_uuid;

  try {
    const requesterCanManageChannel = await db.oneOrNone(
      `
      SELECT
        ue.user_role AS event_role,
        requester_channel.user_role AS requester_channel_role,
        receiver_channel.user_role AS receiver_channel_role
      FROM channel c
      LEFT JOIN userevent ue
        ON ue.event_id = c.event_id
       AND ue.user_uuid = $2
      LEFT JOIN userchannel requester_channel
        ON requester_channel.channel_id = c.channel_id
       AND requester_channel.user_uuid = $2
      LEFT JOIN userchannel receiver_channel
        ON receiver_channel.channel_id = c.channel_id
       AND receiver_channel.user_uuid = $3
      WHERE c.channel_id = $1
      `,
      [channel_id, requester_uuid, receiver_uuid]
    );

    const isOwner = requesterCanManageChannel?.event_role === "owner";
    const isChannelManager =
      requesterCanManageChannel?.requester_channel_role === "manager";
    const receiverIsManager =
      requesterCanManageChannel?.receiver_channel_role === "manager";

    if (!isOwner && !isChannelManager) {
      return res.status(422).json({
        details: `User with user_uuid ${requester_uuid} cannot manage channel_id ${channel_id}.`,
      });
    }

    if (!isOwner && receiverIsManager) {
      return res.status(422).json({
        details: "Only event owner can remove a channel manager.",
      });
    }

    await db.none(
      `
      DELETE FROM userchannel
      WHERE channel_id = $1
        AND user_uuid = $2
      `,
      [channel_id, receiver_uuid]
    );

    return res.status(204).send();
  } catch (error) {
    console.error("Erreur DELETE channel promotion:", error);
    return res.status(500).json({
      details: error.message,
    });
  }
});

export default router;


