import React from "react";
export default function TaskList({ tasks, onEdit, onDelete, onToggle, busy }) {
  return (
    <div className="task-list">
      {tasks.length === 0 ? (
        <div className="panel empty">No matching tasks.</div>
      ) : (
        tasks.map((task) => (
          <article className="panel task" key={task.id}>
            <div className="task-top">
              <span className={"tag " + task.priority.toLowerCase()}>
                {task.priority} priority
              </span>
              <span className={"tag " + task.status.toLowerCase()}>
                {task.status}
              </span>
            </div>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <small>Due {task.dueDate}</small>
            <div className="actions">
              <button
                disabled={busy}
                onClick={() => onToggle(task)}
                className="secondary"
              >
                {task.status === "Done" ? "Mark pending" : "Mark done"}
              </button>
              <button
                disabled={busy}
                onClick={() => onEdit(task)}
                className="secondary"
              >
                Edit
              </button>
              <button
                disabled={busy}
                onClick={() => onDelete(task)}
                className="danger"
              >
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
