import React from "react";
export default function Header({ tasks }) {
  const done = tasks.filter((t) => t.status === "Done").length;
  const pending = tasks.length - done;
  const percent = tasks.length ? Math.round((done * 100) / tasks.length) : 0;
  return (
    <header>
      <div>
        <p className="eyebrow">STUDENT PLANNER</p>
        <h1>My tasks</h1>
        <div className="track">
          <div style={{ width: percent + "%" }} />
        </div>
        <span>{percent}% complete</span>
      </div>
      <div className="stats">
        {[
          [tasks.length, "Total"],
          [pending, "Pending"],
          [done, "Done"],
        ].map(([count, label]) => (
          <div key={label}>
            <strong>{count}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </header>
  );
}
