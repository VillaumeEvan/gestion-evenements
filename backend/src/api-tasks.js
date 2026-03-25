import express from "express";
import "dotenv/config";

import { db } from "./db.js";

export const router = express.Router();

//------------------------- TASKS

//GET ONE TASK 
router.get("/api/tasks/:taskId", async(req, res) => {
    let taskId = req.params.taskId
    db.manyOrNone('SELECT * FROM Task WHERE task_id = $1;', [taskId])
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
router.post("/api/channel/:channelId/tasks", (req, res) => {
    var channelId = req.params.channelId

    var task_name = req.body.task_name
    var task_description = req.body.task_description
    var task_deadline = req.body.task_deadline
    var task_budget = req.body.task_budget

    print(channelId, task_name, task_description, task_deadline)

    var query = "INSERT INTO Task (channel_id, task_name, task_description, task_deadline, task_budget)"  
    + "VALUES ($1, $2, $3, $4, $5)"

    db.query(query, [channelId, task_name, task_description, task_deadline, task_budget])
    .then(() => {
        res.status(200)
    })
    .catch((error) => {
        console.log(typeof error)
        console.log('ERROR:', error)
        res.status(500).json({details: error.message });
    })
});

//DELETE TASK
router.delete("/api/tasks/:taskId", (req, res) => {
try {

} catch (error) {

}
});

//CHANGE STATUS OF TASK
router.put("/api/tasks/:taskId/status", (req, res) => {
try {

} catch (error) {

}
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

//CHANGE STATUS OF TASK
router.put("/api/tasks/:taskId/status", (req, res) => {
try {

} catch (error) {

}
});


function getTaskUsers() {}



