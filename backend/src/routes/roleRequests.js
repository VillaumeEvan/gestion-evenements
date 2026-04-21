import express from "express";
import "dotenv/config";
import db from "../db.js";
import pgp from "pg-promise";

export const router = express.Router();


//--------------------------------- GET ---------------------------------//

// GET ALL REQUESTS FOR ONE USER
router.get("/api/users/:userUuid/requests", async (req, res) => {
    let user_uuid = req.params.userUuid

    let query = "SELECT * FROM public.User WHERE user_uuid = $1";

    db.one(query, [user_uuid])
    .then(() => {
        let final_data = {eventRequests : null, channelRequests : null};

        //EVENT REQUESTS
        query = "SELECT * FROM EventRequest WHERE receiver_uuid = $1";

        db.manyOrNone(query, [user_uuid])
        .then((data) => {
            final_data.eventRequests = data;
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })

        // CHANNEL REQUESTS
        query = "SELECT * FROM ChannelRequest WHERE receiver_uuid = $1";

        db.manyOrNone(query, [user_uuid])
        .then((data) => {
            final_data.channelRequests = data;
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message});
        })

        res.status(200).send({"data":final_data})

    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`User with user_id ${user_uuid} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});


// GET ALL REQUESTS FOR ONE PROJECT
router.get("/api/events/:eventId/requests", async (req, res) => {
    let event_id = req.params.eventId

    let query = "SELECT * FROM Event WHERE event_id = $1";

    db.one(query, [event_id])
    .then(() => {
        let final_data = {eventRequests : null, channelRequests : null};

        //EVENT REQUESTS
        query = "SELECT * FROM EventRequest WHERE event_id = $1";

        db.manyOrNone(query, [event_id])
        .then((data) => {
            final_data.eventRequests = data;
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })

        // CHANNEL REQUESTS
        query = "SELECT * FROM ChannelRequest NATURAL JOIN Channel WHERE event_id = $1";

        db.manyOrNone(query, [event_id])
        .then((data) => {
            final_data.channelRequests = data;
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message});
        })

        res.status(200).send({"data":final_data})

    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Event with event_id ${event_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

// GET ALL REQUEST FOR ONE CHANNEL
router.get("/api/channels/:channelId/requests", async (req, res) => {
    let channel_id = req.params.channelId

    let query = "SELECT * FROM Channel WHERE channel_id = $1";

    db.one(query, [channel_id])
    .then(() => {
        // CHANNEL REQUESTS
        query = "SELECT * FROM ChannelRequest WHERE channel_id = $1";

        db.manyOrNone(query, [channel_id])
        .then((data) => {
            res.status(200).send({"data":data})
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message});
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Channel with channel_id ${channel_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//--------------------------------- POST ---------------------------------//

// CREATE A EVENT REQUEST 
router.post("/api/events/:eventId/eventRequests/:requesterUuid", async (req, res) => {
    // PARAMS
    let event_id = req.params.eventId;
    let requester_uuid = req.params.requesterUuid;
    // Body
    let receiver_uuid = req.body.receiver_uuid;
    let user_role = req.body.user_role;

    let query = "SELECT * FROM UserEvent WHERE event_id = $1 AND user_uuid = $2 AND user_role = 'manager'";

    db.one(query, [event_id, requester_uuid])
    .then(() => {
        query = "INSERT INTO EVentRequest (requester_uuid, receiver_uuid, event_id, user_role) "
        + "VALUES ($1, $2, $3, $4)";

        db.none(query, [requester_uuid, receiver_uuid, event_id, user_role])
        .then(() => {
            res.status(204).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the event with event_id ${event_id}.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    }) 
});

// CREATE A CHANNEL REQUEST
router.post("/api/channel/:channelId/requests/:requesterUuid", async (req, res) => {
    // PARAMS
    let channel_id = req.params.channelId;
    let requester_uuid = req.params.requesterUuid;
    // Body
    let receiver_uuid = req.body.receiver_uuid;
    let user_role = req.body.user_role;

    let query = "SELECT * FROM UserChannel WHERE channel_id = $1 AND user_uuid = $2 AND user_role = 'manager'";

    db.one(query, [channel_id, requester_uuid])
    .then(() => {
        query = "INSERT INTO ChannelRequest (requester_uuid, receiver_uuid, channel_id, user_role) "
        + "VALUES ($1, $2, $3, $4)";

        db.none(query, [requester_uuid, receiver_uuid, channel_id, user_role])
        .then(() => {
            res.status(204).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error)=> {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).json({details:`User with user_uuid ${requester_uuid} is not manager of the channel with channel_id ${channel_id}.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    }) 
});

//--------------------------------- PUT ---------------------------------//

router.put("/api/users/:userId/eventRequests/events/:eventId", async (req, res) => {
    //if validated, then deletion of the requests

});


router.put("/api/users/:userId/channelRequests/channels/:channelId", async (req, res) => {
    //if validated, then deletion of the requests

});


export default router;