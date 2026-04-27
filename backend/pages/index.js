import "supertest";

async function CreateUser() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/auth/register")
            .send("{'email': 'testuser-$randomInt@test.fr','password': '123','name': 'Test'}");
        return res;
    } catch (error) {
        throw(error);
    }
}

async function CreateEventSuccessCopy() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/project/")
            .send({
  "name": "Test Postman2",
  "date_start": "2026-05-01 18:00:00",
  "date_end": "2026-05-01 23:00:00",
  "place": "Lyon",
  "description": "event de test",
  "registration_date_start": "2026-04-01",
  "registration_date_end": "2026-04-30",
  "event_max_regist_number": 50
});
        return res;
    } catch (error) {
        throw(error);
    }
}

async function CreateChannel() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/channel/")
            .send("{'name': 'Channel de Test','eventId': 'last_event_id'}");
        return res;
    } catch (error) {
        throw(error);
    }
}

async function JoinChannel() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/channel/{{channelId}}/user")
            .send("{'userUuid': 'userUuid','role': 'member'}");
        return res;
    } catch (error) {
        throw(error);
    }
}

async function CreateTaskSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/channel/{{channelId}}/tasks")
            .send({
  "task_name": "preparation",
  "task_description": "test",
  "task_deadline": "2026-05-15",
  "task_budget": 150
});
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetTaskSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/tasks/{{taskId}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetTaskNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/tasks/999999")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetAllTasksSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/events/{{last_event_id}}/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetAllTasksNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/events/999999/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetAllTasksByChannelSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/channels/{{channelId}}/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetAllTasksByChannelNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/channels/9999/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function AssignUserToTaskSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .post("/api/tasks/{{taskId}}/assignedUsers/{{userUuid}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function VerifyAssignedUsersSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/tasks/{{taskId}}/assignedUsers")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function VerifyAssignedUsersSuccessCopy() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/tasks/9999/assignedUsers")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetUserTasksSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/users/{{userUuid}}/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function GetUserTasksNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .get("/api/users/99999/tasks")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function UpdateTaskSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .put("/api/tasks/{{taskId}}")
            .send("{'task_status': 'cancelled','task_budget': 500,'task_description': 'maj','task_deadline': '2026-06-01'}");
        return res;
    } catch (error) {
        throw(error);
    }
}

async function UpdateTaskInvalidDeadline() {
    try {
        const res = await supertest(process.env.baseurl)
            .put("/api/tasks/{{taskId}}")
            .send("{'task_deadline': '2010-01-01'}");
        return res;
    } catch (error) {
        throw(error);
    }
}

async function UnassignUserSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .delete("/api/tasks/{{taskId}}/assignedUsers/{{userUuid}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function UnassignUserNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .delete("/api/tasks/{{taskId}}/assignedUsers/{{userUuid}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function DeleteTaskSuccess() {
    try {
        const res = await supertest(process.env.baseurl)
            .delete("/api/tasks/{{taskId}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

async function DeleteTaskNotFound() {
    try {
        const res = await supertest(process.env.baseurl)
            .delete("/api/tasks/{{taskId}}")
            .send();
        return res;
    } catch (error) {
        throw(error);
    }
}

module.exports = {
    CreateUser,
    CreateEventSuccessCopy,
    CreateChannel,
    JoinChannel,
    CreateTaskSuccess,
    GetTaskSuccess,
    GetTaskNotFound,
    GetAllTasksSuccess,
    GetAllTasksNotFound,
    GetAllTasksByChannelSuccess,
    GetAllTasksByChannelNotFound,
    AssignUserToTaskSuccess,
    VerifyAssignedUsersSuccess,
    VerifyAssignedUsersSuccessCopy,
    GetUserTasksSuccess,
    GetUserTasksNotFound,
    UpdateTaskSuccess,
    UpdateTaskInvalidDeadline,
    UnassignUserSuccess,
    UnassignUserNotFound,
    DeleteTaskSuccess,
    DeleteTaskNotFound
};