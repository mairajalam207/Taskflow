import routes from "./routes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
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
app.use(routes);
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
export default app;
if (!process.env.VERCEL) app.listen(PORT, "127.0.0.1", () => console.log("API listening on port " + PORT));
