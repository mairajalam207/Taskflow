export const iso = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const pretty = (s) =>
  new Date(s + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(s.slice(0, 4) !== iso().slice(0, 4) ? { year: "numeric" } : {}),
  });
export const empty = {
  q: "",
  priority: "",
  status: "",
  date: "",
  sort: "Newest",
};
export const pending = (t) => t.status === "Pending";
export const late = (t) => pending(t) && t.dueDate < iso();
export const byDue = (a, b) => a.dueDate.localeCompare(b.dueDate);
export function visible(tasks, page, f) {
  const match = {
    today: (t) => t.dueDate === iso(),
    upcoming: (t) => pending(t) && t.dueDate > iso(),
    overdue: late,
    completed: (t) => !pending(t),
  };
  const rank = { High: 0, Medium: 1, Low: 2 };
  const sort = {
    "Due date": byDue,
    Priority: (a, b) => rank[a.priority] - rank[b.priority],
    Newest: (a, b) => b.created_at.localeCompare(a.created_at),
  };
  return tasks
    .filter(
      (t) =>
        (!match[page] || match[page](t)) &&
        (!f.status || f.status === t.status) &&
        (!f.priority || f.priority === t.priority) &&
        (!f.date || f.date === t.dueDate) &&
        (t.title + " " + t.description)
          .toLowerCase()
          .includes(f.q.trim().toLowerCase()),
    )
    .sort(sort[f.sort]);
}
