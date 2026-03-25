import express from "express";
import "dotenv/config";

import { db } from "./db.js";

export const router = express.Router();


//------------------------- TASKS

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
    
    var query = "SELECT * FROM Task WHERE"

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
    //get users too?
} catch (error) {

}
});

//CREATE A NEW PROJECT TASK
router.post("/api/projects/:projectId/tasks", (req, res) => {
try {

} catch (error) {

}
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






