
import express from "express";
import tasksRouter from "../../routes/tasks.js";
import mongoose from "mongoose";
import requireAuth from "../../middlewares/auth.js";
import request from "supertest";
import jwt from "jsonwebtoken";

const app = express();

app.use(express.json());
app.use("/api/tasks", requireAuth, tasksRouter);

mongoose.connect("mongodb://127.0.0.1:27017/pulseworksAI");

const owner = "6b0fb08d28547b7aff1558a3";

const token = jwt.sign(
    { userId: owner, role: "member" },
    "change-this-secret-before-deployment",
    { expiresIn: "1d" }
);

describe("Task test based API calls/paths", () => {

    test("Should not create a task without workspace ID", async () => {

        const response = await request(app)
            .post("/api/tasks/wsTask")
            .set("Authorization", `Bearer ${token}`)
            .send({
                title: "Task 1 from the test API",
                owner: owner
            });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Task title and workspace are required"
        );
    });

    test("Should not create a task when title is empty", async () => {

        const response = await request(app)
            .post("/api/tasks/wsTask")
            .set("Authorization", `Bearer ${token}`)
            .send({
                title: "",
                owner: owner
            });

        expect(response.status).toBe(400);

        expect(response.body.message).toBe(
            "Task title and workspace are required"
        );
    });
    test("Should not create a task without authentication", async () => {

    const response = await request(app)
        .post("/api/tasks/wsTask")
        .send({
            title: "Test Task",
            owner: owner
        });

    expect(response.status).toBe(401);

    expect(response.body.message).toBe("Login required");

});
test("Should not create a task with invalid token", async () => {

    const response = await request(app)
        .post("/api/tasks/wsTask")
        .set("Authorization", "Bearer invalidtoken123")
        .send({
            title: "Test Task",
            owner: owner
        });

    expect(response.status).toBe(401);

    expect(response.body.message).toBe("Invalid or expired token");

});
test("Should return 400 for invalid task ID", async () => {

    const response = await request(app)
        .get("/api/tasks/invalidID")
        .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);

});
test("Should return 404 when task is not found", async () => {

    const response = await request(app)
        .get("/api/tasks/507f1f77bcf86cd799439011")
        .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);

    expect(response.body.message).toBe("Task not found");

});
test("Should return 404 when task is not found for update", async () => {

    const response = await request(app)
        .put("/api/tasks/507f1f77bcf86cd799439011")
        .set("Authorization", `Bearer ${token}`)
        .send({
            title: "Updated Task"
        });

    expect(response.status).toBe(404);

    expect(response.body.message).toBe("Task not found");

});
test("Should return 404 when task is not found for delete", async () => {

    const response = await request(app)
        .delete("/api/tasks/507f1f77bcf86cd799439011")
        .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);

    expect(response.body.message).toBe("Task not found");

});
});
