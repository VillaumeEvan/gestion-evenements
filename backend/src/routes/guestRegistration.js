import express from "express";
import { v4 as uuidv4 } from 'uuid';
import "dotenv/config";
import db from "../db.js";
import pgp from "pg-promise";

export const router = express.Router();


//--------------------------------- GET ---------------------------------//

//GET ONE GUEST
router.get("/api/guests/:guestUuid", async(req, res) => {
    let guest_uuid = req.params.guestUuid

    db.one("SELECT * FROM Guest WHERE guest_uuid = $1", [guest_uuid])
    .then((data)=> {res.status(200).send({"data":data});})
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Guest with uuid ${guest_uuid} does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })
})

//GET REGISTRATIONS FROM ONE EVENT
router.get("/api/events/:eventId/registrations", async(req, res) => {
    let event_id = req.params.eventId

    db.one("SELECT event_id FROM Event WHERE event_id = $1", [event_id])
    .then(() => {
        db.manyOrNone("SELECT * FROM Registration WHERE event_id = $1", [event_id])
        .then((data)=>{res.status(200).send({"data":data})})
        .catch((error) => {res.status(500).send({details:error.message})})
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Event with event_id ${event_id} does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })
})


//GET PARTICIPATION FOR ONE EVENT
router.get("/api/events/:eventId/participations", async(req, res) => {
    let event_id = req.params.eventId

    db.one("SELECT event_id FROM Event WHERE event_id = $1", [event_id])
    .then(() => {
        let query = "SELECT * FROM Participation as p "
        + "JOIN Registration as r ON p.registration_id = r.registration_id "
        + "WHERE r.event_id = $1"

        db.manyOrNone(query, [event_id])
        .then((data) => {res.status(200).send({"data":data})})
        .catch((error) => {res.status(500).send({details:error.message})})
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Event with event_id ${event_id} does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })
})

//--------------------------------- POST ---------------------------------//

/**
 * We assume that, if given, the mail and info are not 0-size strings and are in correct forms
 */
router.post("/api/guests/", async (req, res) => {
    //Body
    let guest_email = req.body.guest_email;
    let guest_name = req.body.guest_name;
    let guest_surname = req.body.guest_surname;

    db.none("SELECT guest_email FROM Guest WHERE guest_email = $1", [guest_email])
    .then(async () => {

        if (guest_email != null && guest_name != null && guest_surname != null) {
            const guest_uuid = uuidv4();

            let query = "INSERT INTO Guest (guest_uuid, guest_email, guest_name, guest_surname) "
            + "VALUES ($1, $2, $3, $4)"

            db.none(query, [guest_uuid, guest_email, guest_name, guest_surname])
            .then(() => res.status(201).send({ 
                        message: "Guest created",
                        data: { guest_uuid: guest_uuid } 
                        }))
            .catch((error) => res.status(error).send({details:error.message}))
        }
        else {
            res.status(422).send({details:"Body attributes guest_email, guest_name and guest_surname can't be null."});
        }
    }).catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Guest with mail ${guest_email} already exists.`})
        }
        else {res.status(500).send({details:error.message})}

    })

})


//NEW REGISTRATION FOR ONE EVENT AND GUEST
router.post("/api/events/:eventId/registrations/:guestUuid", async(req, res) => {
    //Params
    let event_id = req.params.eventId
    let guest_uuid = req.params.guestUuid
    //Body
    let registration_doc_path = req.body.registration_doc_path
    let registration_message = req.body.registration_message
    
     db.one("SELECT event_id, guest_uuid FROM Event, Guest WHERE event_id = $1 and guest_uuid = $2", 
        [event_id, guest_uuid])
    .then(() => {
        let query = "INSERT INTO Registration "
        + "(event_id, guest_uuid, registration_doc_path, registration_message) "
        + "VALUES ($1, $2, $3, $4)"
        + "RETURNING registration_id";

        db.one(query, [event_id, guest_uuid, registration_doc_path, registration_message])
        .then((data) => {
            res.status(201).send({
                message: "Registration created successfully",
                data: {
                    registration_id: data.registration_id
                }
            });
        })
        .catch((error) => {res.status(500).send({details:error.message})})
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Either event with event_id ${event_id}
                or guest with guest_uuid ${guest_uuid} does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })
})

//NEW PARTICIPATION FOR ONE REGISTRATION
router.post("/api/registrations/:registrationId", async(req, res) => {
    //Params
    let registration_id = req.params.registrationId
    //Body
    let participation_rating = req.body.participation_rating
    let participation_comment = req.body.participation_comment
        
    db.one("SELECT registration_id FROM Registration WHERE registration_id = $1", 
        [registration_id])
    .then(() => {
        let query = "INSERT INTO Participation "
        + "(registration_id, participation_rating, participation_comment) "
        + "VALUES ($1, $2, $3)";

        db.none(query, [registration_id, participation_rating, participation_comment])
        .then(() => {res.status(204).send()})
        .catch((error) => {res.status(500).send({details:error.message})})
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Registration with registration_id ${registration_id} 
                does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })  
})


//--------------------------------- PUT ---------------------------------//

/**
 * MODIFY REGISTRATION 
 * Modify status or none
 */
router.put("/api/registrations/:registrationId", async(req, res) => {
    //Params
    let registration_id = req.params.registrationId
    //Body
    let registration_status = req.body.registration_status
        
    db.one("SELECT registration_id FROM Registration WHERE registration_id = $1", 
        [registration_id])
    .then(() => {
        let query = "UPDATE registration SET registration_status = $1 "
        + "WHERE registration_id = $2 AND $1 IS NOT NULL";

        db.none(query, [registration_status, registration_id])
        .then(() => {res.status(204).send()})
        .catch((error) => {res.status(500).send({details:error.message})})
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(400).send({details:`Registration with registration_id ${registration_id} 
                does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })  
})


/**
 * MODIFY GUEST INFORMATIONS
 * Modify either name, surname or none 
 */
router.put("/api/guests/:guestUuid", async (req, res) => {
    //Params
    let guest_uuid = req.params.guestUuid
    //Body
    let guest_name = req.body.guest_name;
    let guest_surname = req.body.guest_surname;

    db.one("SELECT guest_uuid FROM Guest WHERE guest_uuid = $1", [guest_uuid])
    .then(async () => {

        let query = "UPDATE Guest SET guest_name = $1 WHERE guest_uuid = $3 AND $1 IS NOT NULL; "
        + "UPDATE Guest SET guest_surname = $2 WHERE guest_uuid = $3 AND $2 IS NOT NULL;"

        db.none(query, [guest_name, guest_surname, guest_uuid])
        .then(() => res.status(204).send())
        .catch((error) => res.status(error).send({details:error.message}))

    }).catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(422).send({details:`Guest with guest_uuid ${guest_uuid} does not exists.`})
        }
        else {res.status(500).send({details:error.message})}
    })

})

//--------------------------------- DELETE ---------------------------------//

//DELETE GUEST
router.delete("/api/guests/:guestUuid", async (req, res) => {
    //Params
    let guest_uuid = req.params.guestUuid

    db.one("SELECT guest_uuid FROM Guest WHERE guest_uuid = $1", [guest_uuid])
    .then(async () => {
        const deleteParticipations = `
                DELETE FROM Participation 
                WHERE registration_id IN (
                    SELECT registration_id FROM Registration WHERE guest_uuid = $1
                )`;
        db.none(deleteParticipations, [guest_uuid]);
        db.none("DELETE FROM Registration WHERE guest_uuid = $1", [guest_uuid]);
        db.none("DELETE FROM Guest WHERE guest_uuid = $1", [guest_uuid])
        .then(() => res.status(204).send())
        .catch((error) => res.status(error).send({details:error.message}));
    
    }).catch((error) => {
            if (error instanceof pgp.errors.QueryResultError) {
                res.status(422).send({details:`Guest with guest_uuid ${guest_uuid} does not exists.`})
            }
            else {res.status(500).send({details:error.message})}
    })

})


//suppress registration
//suppress participation
//modify participation

//... will do in future if really useful... 


export default router;