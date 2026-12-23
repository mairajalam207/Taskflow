import { createServer } from "node:http";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
let rows = [],
  fail = false;
const mock = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  assert.equal(url.pathname, "/rest/v1/tasks");
  if (fail) {
    res.writeHead(503);
    return res.end();
  }
  const id = url.searchParams.get("id")?.slice(3);
  let data = "";
  for await (const chunk of req) data += chunk;
  let result = rows.filter((t) => !id || t.id === id);
  if (req.method === "POST") {
    const task = { ...JSON.parse(data), id: crypto.randomUUID() };
    rows.push(task);
    result = [task];
  }
  if (req.method === "PATCH")
    result.forEach((t) => Object.assign(t, JSON.parse(data)));
  if (req.method === "DELETE") rows = rows.filter((t) => t.id !== id);
  res.end(JSON.stringify(result));
});
mock.listen(5051, "127.0.0.1");
await once(mock, "listening");
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    PORT: "5050",
    SUPABASE_URL: "http://127.0.0.1:5051",
    SUPABASE_SERVICE_ROLE_KEY: "test-only",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await once(server.stdout, "data");
  const api = async (method, path, status, body) => {
    const r = await fetch("http://127.0.0.1:5050/api/tasks" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, status);
    console.log(method, path, status);
    return r.json();
  };
  const task = {
    title: "Study",
    description: "Practice React",
    priority: "High",
    status: "Pending",
    dueDate: "2026-12-24",
  };
  await api("GET", "", 200);
  await api("POST", "", 400, { ...task, dueDate: "2026-02-30" });
  await api("POST", "", 400, { ...task, title: " " });
  const path = "/" + (await api("POST", "", 201, task)).id;
  assert.equal((await api("GET", path, 200)).title, task.title);
  await api("PUT", path, 400, { ...task, status: "bad" });
  assert.equal(
    (await api("PUT", path, 200, { ...task, status: "Done" })).status,
    "Done",
  );
  await api("DELETE", path, 200);
  await api("GET", path, 404);
  await api("PUT", path, 404, task);
  await api("DELETE", path, 404);
  fail = true;
  await api("GET", "", 500);
  fail = false;
  if (process.argv.includes("--hold")) await new Promise(() => {});
} finally {
  server.kill();
  mock.close();
}
