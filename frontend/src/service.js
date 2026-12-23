import { useState, useEffect, useRef } from "react";
const origin =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "");
async function request(path = "", method = "GET", data) {
  if (!origin) throw Error("Set VITE_API_URL before building.");
  const r = await fetch(origin.replace(/\/$/, "") + "/api/tasks" + path, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(16000),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.message || "Request failed");
  return result;
}
export function useTasks() {
  const [tasks, set] = useState([]),
    [loading, load] = useState(true),
    [error, fail] = useState(""),
    [busy, lock] = useState(false),
    [toast, notify] = useState("");
  const running = useRef(false),
    timer = useRef();
  function flash(message) {
    notify(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 3400);
  }
  async function refresh() {
    load(true);
    fail("");
    try {
      set(await request());
    } catch {
      fail("Unable to load tasks. Check your API connection and retry.");
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    refresh();
    return () => clearTimeout(timer.current);
  }, []);
  async function change(t, remove = false) {
    if (running.current) return false;
    running.current = true;
    lock(true);
    try {
      const item = await request(
        t.id ? "/" + t.id : "",
        remove ? "DELETE" : t.id ? "PUT" : "POST",
        remove ? undefined : t,
      );
      set((old) =>
        remove
          ? old.filter((x) => x.id !== t.id)
          : t.id
            ? old.map((x) => (x.id === t.id ? item : x))
            : [item, ...old],
      );
      flash(remove ? "Task deleted" : t.id ? "Task updated" : "Task created");
      return true;
    } catch (e) {
      flash("Could not save changes. " + e.message);
      return false;
    } finally {
      running.current = false;
      lock(false);
    }
  }
  return { tasks, loading, error, busy, toast, refresh, change };
}
