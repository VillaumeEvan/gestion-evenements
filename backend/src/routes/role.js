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
router.post("/api/events/:eventId/promotion/:receiverUuid", async (req, res) => {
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
router.post("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    let channel_id = req.params.channelId
    let receiver_uuid = req.params.receiverUuid

    // Body
    let requester_uuid = req.body.requester_uuid
    let user_role = req.body.user_role

    if (['member', 'manager'].includes(user_role)) {

        let query = "SELECT * FROM UserChannel as uc NATURAL JOIN Channel "
        + "JOIN UserEvent as ue ON channel.event_id = ue.event_id "
        + "WHERE channel_id = $1 AND uc.user_uuid = $2 AND ue.user_role = 'owner'";
        
        db.one(query, [channel_id, requester_uuid])
        .then(() => {
            query = "SELECT * FROM UserEvent NATURAL JOIN Event NATURAL JOIN Channel "
            + " WHERE channel_id = $1 AND user_uuid = $2"
            
            //If user promoted to channel but not in event
            db.one(query, [channel_id, receiver_uuid])
            .catch((error) => {
                if (error instanceof pgp.errors.QueryResultError) {
                    
                    query = "INSERT INTO UserEvent (user_uuid, event_id, user_role) "
                    + "SELECT $1, event_id, 'member' FROM Channel WHERE channel_id = $2";

                    // We add the user to the event before adding them to the channel
                    db.none(query, [receiver_uuid, channel_id])
                    .catch((error) => {res.status(500).json({details: error.message});})
                }
                else {res.status(500).json({details: error.message });}
            })

            query = "INSERT INTO UserChannel (user_uuid, channel_id, user_role) "
            + "VALUES ($1, $2, $3)";

            db.none(query, [receiver_uuid, channel_id, user_role])
            .then(() => {res.status(204).send();})
            .catch((error) => {res.status(500).json({details: error.message });})
        })
        .catch((error)=> {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with channel of channel_id ${channel_id}.`})
            }
            else {res.status(500).json({details: error.message });}
        }) 
    }
    else {res.status(422).json({details: "Unhautorised role value for non-owner member."})}
});

//--------------------------------- PUT ---------------------------------//

/**
 * Modify the role of a member within an event
 * Requires the requester to be the owner of the event
 */
router.put("/api/events/:eventId/promotion/:receiverUuid", async (req, res) => {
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


router.put("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    let channel_id = req.params.channelId
    let receiver_uuid = req.params.receiverUuid

    // Body
    let requester_uuid = req.body.requester_uuid
    let user_role = req.body.user_role

    if (['member', 'manager'].includes(user_role)) {

        let query = "SELECT * FROM UserEvent as u1, UserChannel as u2 "
        + "WHERE u1.event_id = (SELECT event_id FROM Channel WHERE channel_id = $1) "
        + "AND u1.user_uuid = $2 AND u1.user_role = 'owner' "
        + "AND u2.channel_id = $1 AND u2.user_uuid = $3";
            
        db.one(query, [channel_id, requester_uuid, receiver_uuid])
        .then(() => {
            query = "UPDATE UserChannel SET user_role = $1 "
            + "WHERE channel_id = $2 AND user_uuid = $3";

            db.none(query, [user_role, channel_id, receiver_uuid])
            .then(() => {res.status(204).send();})
            .catch((error) => {console.log(error);res.status(500).json({details: error.message });})
        })
        .catch((error)=> {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with channel of channel_id ${channel_id},
                    or user with user_uuid ${receiver_uuid} is not a member.`})
            }
            else {console.log(error);res.status(500).json({details: error.message });}
        }) 
    }
    else {res.status(422).json({details: "Unhautorised role value for non-owner member."})}
});


    //--------------------------------- DELETE ---------------------------------//

    router.delete("/api/events/:eventId/promotion/:receiverUuid", async (req, res) => {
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

router.delete("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    let channel_id = req.params.channelId
    let receiver_uuid = req.params.receiverUuid

    // Body
    let requester_uuid = req.body.requester_uuid

    let query = "SELECT * FROM UserEvent as u1, UserChannel as u2 "
    + "WHERE u1.event_id = (SELECT event_id FROM Channel WHERE channel_id = $1) "
    + "AND u1.user_uuid = $2 AND u1.user_role = 'owner' "
    + "AND u2.channel_id = $1 AND u2.user_uuid = $3";
            
    
    db.one(query, [channel_id, requester_uuid, receiver_uuid])
    .then(() => {
        query = "DELETE FROM UserChannel WHERE channel_id = $1 and user_uuid = $2;"
        
        //If user promoted to channel but not in event
        db.none(query, [channel_id, receiver_uuid])
        .then(()=> {res.status(204).send();})
        .catch((error) => {res.status(500).json({details: error.message});})
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not owner of the event with channel_id ${channel_id}
                or user with user_uuid ${receiver_uuid} is not a member or is owner.`})
        }
        else {console.log(error);res.status(500).json({details: error.message });}
    }) 

});

export default router;


