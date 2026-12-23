import { uuid, validate, clean } from "./validation.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const origins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((x) => x.trim());
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || origins.includes(origin));
    },
  }),
);
app.use(express.json());

async function db(method, query = "", body) {
  if (!url || !key) throw new Error("Database configuration missing");
  const response = await fetch(url + "/rest/v1/tasks?" + query, {
    method,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok)
    throw new Error("Database request failed: " + response.status);
  return await response.json();
}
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
    res.status(200).json(await db("GET", "select=*&order=created_at.desc"));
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
app.use((req, res) => res.status(404).json({ message: "Endpoint not found" }));
app.use((err, req, res, next) =>
  res
    .status(err.type === "entity.parse.failed" ? 400 : 500)
    .json({
      message:
        err.type === "entity.parse.failed"
          ? "Invalid JSON body"
          : "Internal server error",
    }),
);
app.listen(PORT, "0.0.0.0", () => console.log("API listening on port " + PORT));
