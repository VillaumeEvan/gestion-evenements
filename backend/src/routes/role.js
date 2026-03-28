import express from "express";
import "dotenv/config";
import db from "../db.js";
import pgp from "pg-promise";

export const router = express.Router();

//--------------------------------- POST ---------------------------------//

router.post("/api/events/:eventId/promotion/:receiverId", async (req, res) => {
    // Params
    var event_id = req.params.eventId
    var receiver_uuid = req.params.receiverId

    // Body
    var requester_uuid = req.body.requester_uuid
    var user_role = req.body.user_role

    var query = "SELECT * FROM UserEvent WHERE event_id = $1 AND user_uuid = $2 AND user_role = 'manager'";

    db.one(query, [event_id, requester_uuid])
    .then(() => {
        query = "INSERT INTO UserEvent (user_uuid, event_id, user_role) "
        + "VALUES ($1, $2, $3)";

        db.none(query, [receiver_uuid, event_id, user_role])
        .then(() => {
            res.status(200).send();
        })
        .catch((error) => {
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the event with event_id ${event_id}.`})
        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});


//Require to have, for each project, the owner of the event being the owner of the channel
router.post("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    var channel_id = req.params.channelId
    var receiver_uuid = req.params.receiverUuid

    // Body
    var requester_uuid = req.body.requester_uuid
    var user_role = req.body.user_role

    var query = "SELECT * FROM UserChannel NATURAL WHERE channel_id = $1 AND user_uuid = $2 AND user_role = 'manager'";
    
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

                // We add the user to the event before adding him to the channel
                db.none(query, [receiver_uuid, channel_id])
                .catch((error) => {
                    res.status(500).json({details: error.message});
                })
            }
            else {
                res.status(500).json({details: error.message });
            }
        })

        query = "INSERT INTO UserChannel (user_uuid, channel_id, user_role) "
        + "VALUES ($1, $2, $3)";

        db.none(query, [receiver_uuid, channel_id, user_role])
        .then(() => {
            res.status(200).send();
        })
        .catch((error) => {
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the channel with channel_id ${channel_id}.`})
        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});

//--------------------------------- PUT ---------------------------------//

router.put("/api/events/:eventId/promotion/:receiverUuid", async (req, res) => {
    // Params
    var event_id = req.params.eventId
    var receiver_uuid = req.params.receiverUuid

    // Body
    var requester_uuid = req.body.requester_uuid
    var user_role = req.body.user_role

    //Checks that the users are in table
    var query = "SELECT * FROM UserEvent as u1, UserEvent as u2 "
    + "WHERE u1.event_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'manager' "
    + "AND u2.event_id = $1 AND u2.user_uuid = $3 u2.user_role != 'manager'";

    db.one(query, [event_id, requester_uuid, receiver_uuid])
    .then(() => {
        query = "UPDATE UserEvent SET user_role = $1 "
        + "WHERE event_id = $2 AND user_uuid = $3";

        db.none(query, [user_role, event_id, receiver_uuid])
        .then(() => {
            res.status(200).send();
        })
        .catch((error) => {
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the event with event_id ${event_id},
                or user with user_uuid ${receiver_uuid} is not a member, or is a manager.`})
        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});


//manager can change status of other manager... hum
//on devrait créer un statut owner, et si owner, on ne peut pas changer son statut
router.put("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    var channel_id = req.params.channelId
    var receiver_uuid = req.params.receiverUuid

    // Body
    var requester_uuid = req.body.requester_uuid
    var user_role = req.body.user_role

    var query = "SELECT * FROM UserChannel as u1, UserChannel as u2 "
    + "WHERE u1.channel_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'manager' "
    + "AND u2.channel_id = $1 AND u2.user_uuid = $3 u2.user_role != 'manager'";
    
    db.one(query, [channel_id, requester_uuid, receiver_uuid])
    .then(() => {
        query = "UPDATE UserChannel SET user_role = $1 "
        + "WHERE channel_id = $2 AND user_uuid = $3";

        db.none(query, [user_role, channel_id, receiver_uuid])
        .then(() => {
            res.status(200).send();
        })
        .catch((error) => {
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the channel with channel_id ${channel_id},
                or user with user_uuid ${receiver_uuid} is not a member, or is a manager.`})
        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});


//--------------------------------- DELETE ---------------------------------//

router.delete("/api/events/:eventId/promotion/:receiverId", async (req, res) => {
    // Params
    var event_id = req.params.eventId
    var receiver_uuid = req.params.receiverId
    // Body
    var requester_uuid = req.body.requester_uuid

    var query = "SELECT * FROM UserChannel as u1, UserChannel as u2 "
    + "WHERE u1.channel_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'manager' "
    + "AND u2.channel_id = $1 AND u2.user_uuid = $3 AND u2.user_role != 'manager'";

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
            .then(() => {
                res.status(200).send();
            })
            .catch((error) => {
                res.status(500).json({details: error.message });
            })
        })
        .catch((error) => {
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the event with event_id ${event_id},
                or user with user_uuid ${receiver_uuid} is not a member, or is a manager.`})

        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});

//Require to have, for each project, the owner of the event being the owner of the channel
router.delete("/api/channels/:channelId/promotion/:receiverUuid", async (req, res) => {
    // Params
    var channel_id = req.params.channelId
    var receiver_uuid = req.params.receiverUuid

    // Body
    var requester_uuid = req.body.requester_uuid
    var user_role = req.body.user_role

    var query = "SELECT * FROM UserChannel as u1, UserChannel as u2 "
    + "WHERE u1.channel_id = $1 AND u1.user_uuid = $2 AND u1.user_role = 'manager' "
    + "AND u2.channel_id = $1 AND u2.user_uuid = $3 AND u2.user_role != 'manager'";
    
    db.one(query, [channel_id, requester_uuid, receiver_uuid])
    .then(() => {
        query = "DELETE FROM Channel WHERE channel_id = $1 and user_uuid = $2;"
        
        //If user promoted to channel but not in event
        db.one(query, [channel_id, receiver_uuid])
        .then(()=> {
            res.status(200).send();
        })
        .catch((error) => {
            res.status(500).json({details: error.message});
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the channel with channel_id ${channel_id}
                or user with user_uuid ${receiver_uuid} is not a member, or is a manager.`})
        }
        else {
            res.status(500).json({details: error.message });
        }
    }) 

});

export default router;


