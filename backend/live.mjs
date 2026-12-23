import fs from "node:fs";
import dotenv from "dotenv";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const e = dotenv.parse(fs.readFileSync(".env")),
  key = e.SUPABASE_SERVICE_ROLE_KEY;
import { randomUUID } from "node:crypto";
let server, id;
async function start() {
  const child = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, ...e, PORT: "5097" },
    stdio: ["ignore", "pipe", "ignore"],
  });
  await Promise.race([
    once(child.stdout, "data"),
    once(child, "exit").then(() => {
      throw Error();
    }),
  ]);
  return child;
}
const base = "http://127.0.0.1:5097/api/";
async function api(method, path, status, body) {
  const r = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });
  console.log(
    method,
    path.split("/")[0],
    path.includes("/") ? "by ID" : "",
    r.status,
  );
  assert(r.status === status);
  return r.json();
}
try {
  assert(e.SUPABASE_URL === "https://ortvsvxfzrcemqhztxzg.supabase.co" && key);
  assert(key.startsWith("sb_secret_") || key.startsWith("eyJ"));
  const headers = {
    apikey: key,
    ...(key.startsWith("sb_secret_") ? {} : { Authorization: "Bearer " + key }),
  };
  const r = await fetch(
    e.SUPABASE_URL +
      "/rest/v1/tasks?select=id,title,description,priority,dueDate,status,created_at&limit=0",
    { headers, signal: AbortSignal.timeout(12000) },
  );
  console.log("Live column check", r.status);
  if (!r.ok) {
    const b = await r.json();
    if (/^(PGRST|42)[0-9A-Z]{3}$/.test(b.code)) console.log(b.code);
    throw Error();
  }
  const spec = await fetch(e.SUPABASE_URL + "/rest/v1/", {
    headers,
    signal: AbortSignal.timeout(12000),
  });
  if (spec.ok) {
    const t = (await spec.json()).definitions?.tasks;
    if (t)
      for (const c of [
        "id",
        "title",
        "description",
        "priority",
        "dueDate",
        "status",
        "created_at",
      ])
        console.log(c, t.properties[c]?.format, t.required?.includes(c));
  }
  server = await start();
  await api("GET", "health", 200);
  await api("POST", "tasks", 400, {});
  await api("GET", "tasks/" + randomUUID(), 404);
  const task = {
    title: "TaskFlow verification " + crypto.randomUUID(),
    description: "Temporary connectivity test",
    priority: "Medium",
    dueDate: "2026-12-30",
    status: "Pending",
  };
  await api("POST", "tasks", 400, { ...task, dueDate: "2026-02-30" });
  const x = await api("POST", "tasks", 201, task);
  assert(x.title === task.title && /^[a-f0-9-]{36}$/.test(x.id));
  id = x.id;
  server.kill();
  await once(server, "exit");
  server = await start();
  console.log("Express restarted");
  await api("PUT", "tasks/" + id, 400, { ...task, priority: "Invalid" });
  assert((await api("GET", "tasks", 200)).some((t) => t.id === id));
  assert((await api("GET", "tasks/" + id, 200)).title === task.title);
  assert(
    (await api("PUT", "tasks/" + id, 200, { ...task, status: "Done" }))
      .status === "Done",
  );
  assert((await api("GET", "tasks/" + id, 200)).status === "Done");
} catch (err) {
  console.log("Failed", err.name, err.cause?.code);
  process.exitCode = 1;
} finally {
  try {
    if (id) {
      await api("DELETE", "tasks/" + id, 200);
      await api("GET", "tasks/" + id, 404);
      console.log("Cleanup confirmed");
    }
  } catch {
    console.log("Cleanup unconfirmed");
    process.exitCode = 1;
  }
  server?.kill();
}
