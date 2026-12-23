import React, { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import { request } from "./api.js";
export default function App() {
  const [tasks, setTasks] = useState([]),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [editing, setEditing] = useState(null),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All");
  async function load() {
    setLoading(true);
    setError("");
    try {
      setTasks(await request());
    } catch (e) {
      setError("Could not load tasks: " + e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function save(form) {
    setBusy(true);
    setError("");
    try {
      const item = await request(
        editing ? "/" + editing.id : "",
        editing ? "PUT" : "POST",
        form,
      );
      setTasks((prev) =>
        editing
          ? prev.map((t) => (t.id === item.id ? item : t))
          : [item, ...prev],
      );
      setEditing(null);
      return true;
    } catch (e) {
      setError("Could not save task: " + e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function remove(task) {
    if (!window.confirm('Delete "' + task.title + '"?')) return;
    setBusy(true);
    setError("");
    try {
      await request("/" + task.id, "DELETE");
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      if (editing?.id === task.id) setEditing(null);
    } catch (e) {
      setError("Could not delete task: " + e.message);
    } finally {
      setBusy(false);
    }
  }
  async function toggle(task) {
    setBusy(true);
    setError("");
    try {
      const updated = await request("/" + task.id, "PUT", {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        status: task.status === "Done" ? "Pending" : "Done",
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      if (editing?.id === updated.id) setEditing(updated);
    } catch (e) {
      setError("Could not update status: " + e.message);
    } finally {
      setBusy(false);
    }
  }
  const visible = tasks.filter(
    (t) =>
      (filter === "All" || t.status === filter) &&
      t.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main>
      <nav>
        <b>✓</b> TaskFlow
      </nav>
      <Header tasks={tasks} />
      {error && (
        <div className="error notice" role="alert">
          {error}{" "}
          <button className="secondary" onClick={load}>
            Retry
          </button>
        </div>
      )}
      <div className="layout">
        <TaskForm
          key={editing?.id || "new"}
          editing={editing}
          onCancel={() => setEditing(null)}
          onSave={save}
          busy={busy || loading}
        />
        <section>
          <div className="toolbar">
            <h2>Task list</h2>
            <input
              aria-label="Search tasks"
              placeholder="Search by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>Done</option>
            </select>
          </div>
          {loading ? (
            <p className="panel">Loading…</p>
          ) : (
            <TaskList
              tasks={visible}
              onEdit={(task) => {
                setEditing(task);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
              onDelete={remove}
              onToggle={toggle}
              busy={busy}
            />
          )}
        </section>
      </div>
    </main>
  );
}
