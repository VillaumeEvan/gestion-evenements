import express from "express";
import "dotenv/config";

import { db } from "./db.js";

export const router = express.Router();

//------------------------- TASKS

//GET ONE TASK 
router.get("/api/tasks/:taskId", async(req, res) => {
    //Params
    let taskId = req.params.taskId

    var query = "SELECT * FROM Task WHERE task_id = $1;"
    db.manyOrNone(query, [taskId])
    .then((data) => {
        res.json({"data_length" : data.length, "data" : data });
    })
    .catch((error) => {
      console.log('ERROR:', error)
      res.status(500).json({details: error.message });
    })
});

//LIST ALL TASKS FOR ONE PROJECT
router.get("/api/projects/:projectId/tasks", (req, res) => {
    //Params
    var projectId = req.params.projectId
    
    var query = "SELECT * FROM Task "
    + "NATURAL JOIN Channel NATURAL JOIN Event"
    + "WHERE project_id = $1;"

    db.manyOrNone(query, [projectId])
    .then((data) => {
        console.log('DATA:', data.value)
        res.json({"data_length" : data.length, "data" : data });
    })
    .catch((error) => {
      console.log('ERROR:', error)
      res.status(500).json({details: error.message });
    })
});

//LIST ALL TASKS FOR ONE USER
router.get("/api/users/:userId/tasks", (req, res) => {
try {
    //Params
    var userId = req.params.userId
    
    var query = "SELECT * FROM Task "
    + "NATURAL JOIN UserTask "
    + "WHERE user_uuid = $1;"

    db.manyOrNone(query, [userId])
    .then((data) => {
        console.log('DATA:', data.value)
        res.json({"data_length" : data.length, "data" : data });
    })
    .catch((error) => {
      console.log('ERROR:', error)
      res.status(500).json({details: error.message });
    })
} catch (error) {

}
});

//CREATE A NEW CHANNEL TASK
/**
 * 
 */
router.post("/api/channel/:channelId/tasks", (req, res) => {
    //Params
    var channelId = req.params.channelId
    //Body attributes
    var task_name = req.body.task_name
    var task_description = req.body.task_description
    var task_deadline = req.body.task_deadline
    var task_budget = req.body.task_budget

    console.log(channelId, task_name, task_description, task_deadline)

    var query = "INSERT INTO Task (channel_id, task_name, task_description, task_deadline, task_budget)"  
    + "VALUES ($1, $2, $3, $4, $5)"

    db.none(query, [channelId, task_name, task_description, task_deadline, task_budget])
    .then(() => {
        res.status(200)
        res.send()
    })
    .catch((error) => {
        console.log(typeof error)
        console.log('ERROR:', error)
        res.status(500).json({details: error.message});
    })
});

//DELETE TASK
router.delete("/api/tasks/:taskId", (req, res) => {
    //Params
    var taskId = req.params.taskId

    var query = "SELECT * FROM Task WHERE task_id = $1;"

    db.query(query, [taskId]).then((data)=> {
        if (data.length == 0) {
            res.status(410)
            res.json({details : "Task is non existent or no longer available."})
        }
    })
    
    query = "DELETE FROM Task WHERE task_id = $1;"

    db.none(query, [taskId])
    .then(() => {
        res.status(200)
        res.send()
    })
    .catch((error) => {
        console.log(typeof error)
        console.log('ERROR:', error)
        res.status(500).json({details: error.message});
    })
});

//UPDATE TASK
router.put("/api/tasks/:taskId", (req, res) => {
    //Params
    var task_id  = req.params.taskId
    //Body attributes
    var task_status = req.body.task_status
    var task_description = req.body.task_description
    var task_deadline = req.body.task_deadline
    var task_budget = req.body.task_budget

    console.log(channelId, task_name, task_description, task_deadline)

    var query = "UPDATE Task SET"  
    + "task_status = COALESCE($1, task_status)"
    + "task_description = COALESCE($2, task_description)"
    + "task_deadline = COALESCE($3, task_deadline)"
    + "task_budget = COALESCE($4, task_budget)"
    + "task_modified_at = current_date"
    + "WHERE task_id = $5 AND (" + 
    + "$1 IS NOT NULL AND $1 IS DISTINCT FROM task_status OR"
    + "$2 IS NOT NULL AND $2 IS DISTINCT FROM task_description OR"
    + "$3 IS NOT NULL AND $3 IS DISTINCT FROM task_deadline OR"
    + "$4 IS NOT NULL AND $4 IS DISTINCT FROM task_budget)"

    db.none(query, [task_status, task_description, task_deadline, task_budget, task_id])
    .then(() => {
        res.status(200)
        res.send()
    })
    .catch((error) => {
        console.log(typeof error)
        console.log('ERROR:', error)
        res.status(500).json({details: error.message});
    })
});

//ADD ASSIGNED USER TO TASK
router.post("/api/tasks/:taskId/assignedUsers", (req, res) => {
try {

} catch (error) {

}
});

//REMOVE ASSINED USER OF TASK
router.delete("/api/tasks/:taskId/assignedUsers", (req, res) => {
try {

} catch (error) {

}
});

router.post("api/tasks/:taskId/subtasks", (req, res) => {
    try {

    } catch (error) {

    }
})

function getTaskUsers() {}



