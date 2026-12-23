import { uuid, validate, clean } from "./validation.js";
import { db } from "./database.js";
import { Router } from "express";
const app = Router();
function safe(fn) {
  return async (req, res) => {
    try {
      await fn(req, res);
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ message: "Internal server error" });
    }
  };
}
const missing = (res) => res.status(404).json({ message: "Task not found" });
app.get(
  "/api/health",
  safe(async (req, res) => {
    await db("GET", "select=id&limit=1");
    res.json({ status: "ok" });
  }),
);
app.get("/", (req, res) =>
  res.json({ message: "Student Task Tracker API", endpoint: "/api/tasks" }),
);
app.get(
  "/api/tasks",
  safe(async (req, res) => {
    res.status(200).json(await db("GET", "select=*&order=created_at.desc,id.desc"));
  }),
);
app.get(
  "/api/tasks/:id",
  safe(async (req, res) => {
    if (!uuid.test(req.params.id)) return missing(res);
    const rows = await db("GET", "id=eq." + req.params.id + "&select=*");
    if (!rows.length) return missing(res);
    res.status(200).json(rows[0]);
  }),
);
app.post(
  "/api/tasks",
  safe(async (req, res) => {
    const error = validate(req.body);
    if (error) return res.status(400).json({ message: error });
    const rows = await db("POST", "select=*", clean(req.body));
    res.status(201).json(rows[0]);
  }),
);
app.put(
  "/api/tasks/:id",
  safe(async (req, res) => {
    if (!uuid.test(req.params.id)) return missing(res);
    const error = validate(req.body);
    if (error) return res.status(400).json({ message: error });
    const rows = await db(
      "PATCH",
      "id=eq." + req.params.id + "&select=*",
      clean(req.body),
    );
    if (!rows.length) return missing(res);
    res.status(200).json(rows[0]);
  }),
);
app.delete(
  "/api/tasks/:id",
  safe(async (req, res) => {
    if (!uuid.test(req.params.id)) return missing(res);
    const rows = await db("DELETE", "id=eq." + req.params.id + "&select=*");
    if (!rows.length) return missing(res);
    res.status(200).json({ message: "Task deleted" });
  }),
);
export default app;
