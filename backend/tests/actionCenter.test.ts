import request from "supertest";
import { app } from "../src/index";

describe("GET /students/:id/action-center", () => {
  it("returns 200 with full action-center payload for a valid student", async () => {
    const res = await request(app).get("/students/stu_001/action-center");

    expect(res.status).toBe(200);
    expect(res.body.student).toMatchObject({
      id: "stu_001",
      name: "Maya Patel",
      enrollmentStatus: "at_risk",
    });
    expect(Array.isArray(res.body.tasks)).toBe(true);
    expect(res.body.tasks.length).toBeGreaterThan(0);
    expect(typeof res.body.unreadCount).toBe("number");
    expect(["urgent", "high", "normal"]).toContain(res.body.urgencyLevel);
  });

  it("returns 200 for stu_002 with correct unread count", async () => {
    const res = await request(app).get("/students/stu_002/action-center");

    expect(res.status).toBe(200);
    expect(res.body.student.id).toBe("stu_002");
    // stu_002 has msg_004 unread, msg_005 read → unreadCount = 1
    expect(res.body.unreadCount).toBe(1);
  });

  it("returns 404 for an unknown student id", async () => {
    const res = await request(app).get("/students/stu_999/action-center");

    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/not found/i);
    expect(res.body.error.requestId).toBeDefined();
  });

  it("attaches X-Request-Id header to every response", async () => {
    const res = await request(app).get("/students/stu_001/action-center");

    expect(res.headers["x-request-id"]).toBeDefined();
  });
});

describe("PATCH /tasks/:taskId/status", () => {
  it("updates a task status and returns the updated task", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_004/status")
      .send({ status: "in_progress" });

    expect(res.status).toBe(200);
    expect(res.body.task.id).toBe("tsk_004");
    expect(res.body.task.status).toBe("in_progress");
  });

  it("returns 400 for an invalid status value", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({ status: "flying" });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/invalid status/i);
  });

  it("returns 400 when status field is missing", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_001/status")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/status/i);
  });

  it("returns 404 for an unknown task id", async () => {
    const res = await request(app)
      .patch("/tasks/tsk_999/status")
      .send({ status: "completed" });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/not found/i);
  });
});
