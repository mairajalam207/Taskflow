import React, { useState, useEffect } from "react";
const empty = {
  title: "",
  description: "",
  priority: "Medium",
  dueDate: "",
  status: "Pending",
};
export default function TaskForm({ editing, onSave, onCancel, busy }) {
  const [form, setForm] = useState(editing || empty);
  const [error, setError] = useState("");
  useEffect(() => {
    setForm(
      editing
        ? {
            title: editing.title,
            description: editing.description,
            priority: editing.priority,
            dueDate: editing.dueDate,
            status: editing.status,
          }
        : empty,
    );
    setError("");
  }, [editing]);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.dueDate) {
      setError("Title, description and due date are required.");
      return;
    }
    if (Number.isNaN(Date.parse(form.dueDate))) {
      setError("Enter a valid due date.");
      return;
    }
    setError("");
    if (await onSave(form)) setForm(empty);
  }
  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>{editing ? "Edit task" : "Add a task"}</h2>
      <label>
        Title
        <input
          name="title"
          maxLength={150}
          value={form.title}
          onChange={change}
          placeholder="e.g. Web Tech project"
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          placeholder="What needs to be done?"
        />
      </label>
      <div className="two">
        <label>
          Priority
          <select name="priority" value={form.priority} onChange={change}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <label>
          Due date
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={change}
          />
        </label>
      </div>
      <label>
        Status
        <select name="status" value={form.status} onChange={change}>
          <option>Pending</option>
          <option>Done</option>
        </select>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={busy} type="submit">
        {busy ? "Saving…" : editing ? "Save changes" : "Add task"}
      </button>
      {editing && (
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
