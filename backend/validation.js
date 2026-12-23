const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validDate = (value) =>
  typeof value === "string" &&
  !value.startsWith("0000") &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
function validate(body) {
  const { title, description, priority, dueDate, status } = body || {};
  if (typeof title !== "string" || !title.trim()) return "Title is required";
  if (title.trim().length > 150) return "Title exceeds 150 characters";
  if (typeof description !== "string" || !description.trim())
    return "Description is required";
  if (!["Low", "Medium", "High"].includes(priority))
    return "Choose a valid priority";
  if (!validDate(dueDate)) return "Choose a valid due date";
  if (!["Pending", "Done"].includes(status)) return "Choose a valid status";
  return null;
}
const clean = (b) => ({
  title: b.title.trim(),
  description: b.description.trim(),
  priority: b.priority,
  dueDate: b.dueDate,
  status: b.status,
});
export { uuid, validate, clean };
