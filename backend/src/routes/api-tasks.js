import express from "express";
import "dotenv/config";
import db from "../db.js";
import pgp from "pg-promise";

export const router = express.Router();


//--------------------------------- GET ---------------------------------//

//GET ONE TASK 
router.get("/api/tasks/:taskId", async(req, res) => {
    //Params
    var task_id = req.params.taskId

    var query = "SELECT * FROM Task WHERE task_id = $1;"
    db.one(query, [task_id])
    .then((data) => {
        res.json({"data" : data });
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Task_id ${task_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//LIST ALL TASKS FOR ONE PROJECT
router.get("/api/events/:eventId/tasks", (req, res) => {
    //Params
    var event_id = req.params.eventId
    
    var query = "SELECT * FROM Event WHERE event_id = $1;"
    db.one(query, [event_id])
    .then(() => {
        query = "SELECT task_id, task_name, task_status, task_description, task_budget "
        + "task_deadline, task_created_at, task_modified_at FROM Task "
        + "NATURAL JOIN Channel NATURAL JOIN Event "
        + "WHERE event_id = $1;"

        db.manyOrNone(query, [event_id])
        .then((data) => {
            res.json({"data" : data });
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });

        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Event_id ${event_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
    
});

//LIST ALL TASKS FOR ONE CHANNEL
router.get("/api/channels/:channelId/tasks", (req, res) => {
    //Params
    var channel_id = req.params.channelId
    
    var query = "SELECT * FROM Channel WHERE channel_id = $1;"
    
    db.one(query, [channel_id])
    .then(() => {
        query = "SELECT task_id, task_name, task_status, task_description, task_budget "
        + "task_deadline, task_created_at, task_modified_at FROM Task "
        + "WHERE channel_id = $1;"

        db.manyOrNone(query, [channel_id])
        .then((data) => {
            console.log('DATA:', data.value)
            res.json({"data" : data });
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });

        })      
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Channel_id ${channel_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//LIST ALL TASKS FOR ONE USER
router.get("/api/users/:userUuid/tasks", (req, res) => {
    //Params
    var user_uuid = req.params.userUuid
    
    var query = "SELECT * FROM Users WHERE user_uuid = $1;"
    
    db.one(query, [user_uuid])
    .then(() => {
        query = "SELECT task_id, task_name, task_status, task_description, task_budget "
        + "task_deadline, task_created_at, task_modified_at FROM Task "
        + "NATURAL JOIN UserTask "
        + "WHERE user_uuid = $1;"

        db.manyOrNone(query, [user_uuid])
        .then((data) => {
            console.log('DATA:', data.value)
            res.json({"data" : data });
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });

        })      
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`User_id ${user_uuid} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })

});

//LIST ALL TASK ASSIGNED USERS
router.get("/api/tasks/:taskId/assignedUsers", (req, res) => {
    //Params
    var task_id = req.params.taskId

    var query = "SELECT * FROM Task WHERE task_id = $1;"
    db.one(query, [task_id])
    .then(() => {
        query = "SELECT user_uuid, user_name, user_email, user_picture_path, is_admin, "
        + "user_created_at, user_modified_at "
        + "FROM Users NATURAL JOIN UserTask WHERE task_id = $1"
    
        db.manyOrNone(query, [task_id])
        .then((data) => {
            res.status(200).json({"data" : data})
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Task_id ${task_id} does not exist.`})
        }
      console.log('ERROR:', error)
      res.status(500).json({details: error.message });
    })
});


//--------------------------------- POST ---------------------------------//

//CREATE A NEW CHANNEL TASK
router.post("/api/channel/:channelId/tasks", (req, res) => {
    //Params
    var channel_id = req.params.channelId
    //Body attributes
    var task_name = req.body.task_name
    var task_description = req.body.task_description
    var task_deadline = req.body.task_deadline
    var task_budget = req.body.task_budget
   
    var query = "SELECT * FROM Channel WHERE channel_id = $1;"
    
    db.one(query, [channel_id])
    .then(() => {
        
        query = "INSERT INTO Task (channel_id, task_name, task_description, task_deadline, task_budget)"  
        + "VALUES ($1, $2, $3, $4, $5)"

        db.none(query, [channel_id, task_name, task_description, task_deadline, task_budget])
        .then(() => {
            res.status(200).send()
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Channel_id ${channel_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//ADD ASSIGNED USER TO TASK
router.post("/api/tasks/:taskId/assignedUsers/:userUuid", (req, res) => {
    var task_id = req.params.taskId
    var user_uuid = req.params.userUuid
    
    var query = "SELECT * FROM TASK, public.USER where user_uuid = $1 and task_id = $2";
    db.one(query, [user_uuid, task_id])
    .then(() => {
        
        query = "INSERT INTO UserTask (user_uuid, task_id) VALUES ($1, $2)";
        db.none(query, [user_uuid, task_id])
        .then(()=> {
            res.status(200).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Either task_id ${task_id} or user_uuid ${user_uuid} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//ADD SUBTASKS TO TASK
router.post("/api/tasks/:mainTaskId/subtasks/:derTaskId", (req, res) => {
    //Params
    var main_task_id = req.params.mainTaskId
    var der_task_id = req.params.derTaskId
    
    var query = "SELECT * FROM task AS t1, task AS t2 " 
    + "WHERE t1.task_id = $1 and t2.task_id = $2 AND t1.channel_id = t2.channel_id;";
    db.one(query, [main_task_id, der_task_id])
    .then(() => {
        
        query = "INSERT INTO TasksOfTask (main_task, derivated_task) VALUES ($1, $2)";
        db.none(query, [main_task_id, der_task_id])
        .then(()=> {
            res.status(200).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Either task_id ${main_task_id} or user_uuid ${der_task_id} does not exist, or they aren't in the same channel.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
})


//--------------------------------- PUT ---------------------------------//


//UPDATE TASK
router.put("/api/tasks/:taskId", (req, res) => {
    //Params
    var task_id  = req.params.taskId
    //Body attributes
    var task_status = req.body.task_status
    var task_description = req.body.task_description
    var task_deadline = req.body.task_deadline
    var task_budget = req.body.task_budget

    var query = "SELECT task_created_at FROM Task WHERE task_id = $1"

    db.one(query, [task_id])
    .then((data)=>{
        if (new Date(data.task_created_at) > new Date(task_deadline)) {
            res.status(422).json({details:"Task deadline is not conformed."})
        }

        query = "UPDATE Task SET task_status = $1 WHERE task_id = $5 AND $1 IS NOT NULL;"  
        + "UPDATE Task SET task_description = $2 WHERE task_id = $5 AND $2 IS NOT NULL;"
        + "UPDATE Task SET task_deadline = $3 WHERE task_id = $5 AND $3 IS NOT NULL;"
        + "UPDATE Task SET task_budget = $4 WHERE task_id = $5 AND $4 IS NOT NULL;"

        db.none(query, [task_status, task_description, task_deadline, task_budget, task_id])
        .then(() => {
            res.status(200).send()
        })
        .catch((error) => {
            throw error;
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(410).json({details:"Task is non existent or no longer available"})
        }
        else {
            console.log('ERROR', error)
            res.status(500).json({details: error.message});
        }
    })    
});


//--------------------------------- DELETE ---------------------------------//


//DELETE TASK
router.delete("/api/tasks/:taskId", (req, res) => {
    //Params
    var task_id = req.params.taskId

    var query = "SELECT * FROM Task WHERE task_id = $1;"
    
    db.one(query, [task_id])
    .then(() => {
        query = "DELETE FROM Task WHERE task_id = $1;"

        db.none(query, [taskId])
        .then(() => {
            res.status(200).send()
        })
        .catch((error) => {
            throw error;
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Task_id ${task_id} does not exist.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});



//REMOVE ASSINED USER OF TASK
router.delete("/api/tasks/:taskId/assignedUsers/:userUuid", (req, res) => {
    //Params
    var task_id = req.params.taskId
    var user_uuid = req.params.userUuid
    
    var query = "SELECT * FROM UserTask where user_uuid = $1 and task_id = $2";
    db.one(query, [user_uuid, task_id])
    .then(() => {
        
        query = "DELETE FROM UserTask WHERE user_uuid = $1 AND task_id = $2";
        db.none(query, [user_uuid, task_id])
        .then(()=> {
            res.status(200).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Either task_id ${task_id} or user_uuid ${user_uuid} does not exist, or the user hasn't been assigned to this task.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
});

//REMOVE SUBTASKS OF TASK
router.delete("/api/tasks/:mainTaskId/subtasks/:derTaskId", (req, res) => {
    //Params
    var main_task_id = req.params.mainTaskId
    var der_task_id = req.params.derTaskId
    
    var query = "SELECT * FROM TasksOfTask " 
    + "WHERE main_task = $1 and derivated_task = $2;";
    db.one(query, [main_task_id, der_task_id])
    .then(() => {
        
        query = "DELETE FROM TasksOfTask WHERE main_task = $1 AND derivated_task = $2;";
        db.none(query, [main_task_id, der_task_id])
        .then(()=> {
            res.status(200).send();
        })
        .catch((error) => {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        })
    })
    .catch((error) => {
        if (error instanceof pgp.errors.QueryResultError) {
            res.status(404).json({details:`Either task_id ${main_task_id} or user_uuid ${der_task_id} does not exist, or they aren't in the same channel.`})
        }
        else {
            console.log('ERROR:', error)
            res.status(500).json({details: error.message });
        }
    })
})


export default router;