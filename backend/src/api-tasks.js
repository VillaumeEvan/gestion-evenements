import express from "express";

export const router = express.Router();

//------------------------- TASKS

router.get("/api/tasks/:taskId", (req, res) => {
try {
    res.send("olalala");
    //one task with all its infos and users
} catch (error) {

}
});

//LIST ALL TASKS FOR ONE PROJECT
router.get("/api/projects/:projectId/tasks", (req, res) => {
try { 
    //get users too
} catch (error) {

}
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






