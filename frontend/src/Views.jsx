import React, { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Plus,
  CalendarDays,
  Clock3,
  Flag,
  ListChecks,
  Inbox,
  Trash2,
  Pencil,
  Ellipsis,
  LayoutGrid,
  List,
  CalendarCheck,
  Sun,
  ChartNoAxesColumn,
  ArrowRight,
} from "lucide-react";
import { pending, late, pretty, byDue, iso, empty } from "./workspace";
export function Icon({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="icon"
      {...props}
    >
      {children}
    </button>
  );
}
export function Blank({ text = "No matching tasks" }) {
  return (
    <div className="blank">
      <Inbox />
      {text}
    </div>
  );
}
function Row({ t, ui, compact = false, card = false }) {
  const { select, toggle, remove, busy, current } = ui;
  return (
    <article
      className={
        "row " +
        (pending(t) ? "" : "done ") +
        (current === t.id ? "selected " : "") +
        (card ? "card " : "") +
        (compact ? "compact" : "")
      }
      draggable={card}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", t.id)}
    >
      <button
        className="tick"
        role="checkbox"
        aria-checked={!pending(t)}
        aria-label={"Toggle " + t.title}
        disabled={busy}
        onClick={() => toggle(t)}
      >
        {!pending(t) && <Check />}
      </button>
      <button className="identity" onClick={() => select(t)}>
        <strong>{t.title}</strong>
        {!compact && <small>{t.description}</small>}
      </button>
      <span className={"priority " + t.priority} title={t.priority}>
        <Flag />
        {!compact && t.priority}
      </span>
      <time className={late(t) ? "red" : ""}>
        {late(t) ? "Overdue · " : ""}
        {t.dueDate === iso() ? "Today" : pretty(t.dueDate)}
      </time>
      {!compact && (
        <details
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
        >
          <summary aria-label="Task actions">
            <Ellipsis />
          </summary>
          <div className="menu">
            <button onClick={() => select(t)}>
              <Pencil />
              Edit
            </button>
            <button className="red" onClick={() => remove(t)}>
              <Trash2 />
              Delete
            </button>
          </div>
        </details>
      )}
    </article>
  );
}
export function Rows({ tasks, ui, card, compact, text }) {
  return tasks.length ? (
    <div className={card ? "cards" : "rows"}>
      {tasks.map((t) => (
        <Row key={t.id} {...{ t, ui, card, compact }} />
      ))}
    </div>
  ) : (
    <Blank text={text} />
  );
}
export function Calendar({ tasks, ui, mini = false }) {
  const [month, set] = useState(new Date()),
    y = month.getFullYear(),
    m = month.getMonth(),
    start = (new Date(y, m, 1).getDay() + 6) % 7;
  const len = Math.ceil((start + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  return (
    <section className={"panel calendar " + (mini ? "mini" : "")}>
      <header>
        <CalendarDays />
        <h3>
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <Icon label="Previous month" onClick={() => set(new Date(y, m - 1, 1))}>
          <ChevronLeft />
        </Icon>
        <button onClick={() => set(new Date())}>Today</button>
        <Icon label="Next month" onClick={() => set(new Date(y, m + 1, 1))}>
          <ChevronRight />
        </Icon>
      </header>
      <div className="dates">
        {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: len }, (_, i) => {
          const day = new Date(y, m, i - start + 1),
            date = iso(day),
            items = tasks.filter((t) => t.dueDate === date);
          return (
            <div key={date} className={day.getMonth() !== m ? "faded" : ""}>
              <button
                aria-label={date + " · " + items.length + " tasks"}
                className={date === iso() ? "now" : ""}
                onClick={() =>
                  mini ? ui.go("tasks", { date }) : ui.create({ dueDate: date })
                }
              >
                <span>{day.getDate()}</span>
                {mini && items.length > 0 && <i />}
              </button>
              {!mini &&
                items.map((t) => (
                  <button
                    key={t.id}
                    className={
                      "event " +
                      (late(t) ? "missed" : pending(t) ? "" : "finished")
                    }
                    onClick={() => ui.select(t)}
                  >
                    {t.title}
                  </button>
                ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function Board({ tasks, ui }) {
  return (
    <div className="board">
      {["Pending", "Done"].map((status) => {
        const group = tasks.filter((t) => t.status === status);
        return (
          <section
            className="lane"
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const t = tasks.find(
                (x) => x.id === e.dataTransfer.getData("text/plain"),
              );
              if (t && t.status !== status) ui.toggle(t);
            }}
          >
            <header>
              <i />
              <h3>
                {status} · {group.length}
              </h3>
              <Icon
                label={"Add " + status}
                onClick={() => ui.create({ status })}
              >
                <Plus />
              </Icon>
            </header>
            <Rows card tasks={group} ui={ui} />
          </section>
        );
      })}
    </div>
  );
}
export function Filters({ f, update, card, setCard, go }) {
  return (
    <div className="filters">
      {[
        ["status", "All statuses", "Pending", "Done"],
        ["priority", "All priorities", "High", "Medium", "Low"],
        ["sort", null, "Newest", "Due date", "Priority"],
      ].map(([k, label, ...items]) => (
        <select
          key={k}
          aria-label={k}
          value={f[k]}
          onChange={(e) => update({ ...f, [k]: e.target.value })}
        >
          {label && <option value="">{label}</option>}
          {items.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ))}
      <input
        aria-label="Due date filter"
        type="date"
        value={f.date}
        onChange={(e) => update({ ...f, date: e.target.value })}
      />
      <button onClick={() => go("tasks", empty)}>Clear all</button>
      <div className="seg">
        <Icon
          label="List view"
          aria-pressed={!card}
          onClick={() => setCard(false)}
        >
          <List />
        </Icon>
        <Icon
          label="Card view"
          aria-pressed={card}
          onClick={() => setCard(true)}
        >
          <LayoutGrid />
        </Icon>
      </div>
    </div>
  );
}
export function Dashboard({ tasks, ui }) {
  const open = tasks.filter(pending),
    today = iso(),
    done = tasks.length - open.length,
    percent = tasks.length ? Math.round((done * 100) / tasks.length) : 0;
  const [title, set] = useState("");
  function block(name, Icon, items, page, text) {
    return (
      <section className="panel">
        <header>
          <Icon />
          <h3>{name}</h3>
          <button onClick={() => ui.go(page)}>
            View all <ArrowUpRight />
          </button>
        </header>
        <Rows compact tasks={items.slice(0, 4)} ui={ui} text={text} />
      </section>
    );
  }
  const hour = new Date().getHours();
  return (
    <>
      <div className="welcome">
        <div>
          <small>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </small>
          <h1>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"},
            Mairaj
          </h1>
        </div>
        <Sun className="sun" />
      </div>
      <div className="stats panel">
        {[
          ["Total tasks", tasks.length, "tasks", ListChecks],
          ["Pending", open.length, "tasks", Clock3],
          ["Completed", done, "completed", CalendarCheck],
          ["Overdue", tasks.filter(late).length, "overdue", Flag],
        ].map(([name, n, page, Glyph]) => (
          <button
            key={name}
            onClick={() =>
              ui.go(page, name === "Pending" ? { status: "Pending" } : {})
            }
          >
            <Glyph />
            <span>
              {name}
              <b>{n}</b>
            </span>
          </button>
        ))}
        <button onClick={() => ui.go("completed")}>
          <span>
            Progress · {percent}%<progress max="100" value={percent} />
          </span>
        </button>
      </div>
      <div className="home">
        <div className="stack">
          <form
            className="quick panel"
            onSubmit={(e) => {
              e.preventDefault();
              ui.create({ title: title.trim() });
              set("");
            }}
          >
            <Plus />
            <input
              maxLength="150"
              aria-label="Quick task"
              placeholder="What needs to get done?"
              value={title}
              onChange={(e) => set(e.target.value)}
            />
            <Icon label="Continue creating task" type="submit">
              <ArrowRight />
            </Icon>
          </form>
          {block(
            "Today's tasks",
            Sun,
            tasks.filter((t) => t.dueDate === today),
            "today",
            "Nothing scheduled for today",
          )}
          {block(
            "Upcoming deadlines",
            CalendarDays,
            open.filter((t) => t.dueDate > today).sort(byDue),
            "upcoming",
            "No upcoming deadlines",
          )}
          {block(
            "Recently added",
            Clock3,
            tasks,
            "tasks",
            "Your new tasks will appear here",
          )}
        </div>
        <div className="stack">
          <Calendar mini {...{ tasks, ui }} />
          <section className="panel distribution">
            <header>
              <ChartNoAxesColumn />
              <h3>Priority breakdown</h3>
            </header>
            {["High", "Medium", "Low"].map((priority) => {
              const n = tasks.filter((t) => t.priority === priority).length;
              return (
                <button
                  key={priority}
                  className={priority}
                  onClick={() => ui.go("tasks", { priority })}
                >
                  <span>{priority}</span>
                  <progress max={tasks.length || 1} value={n} />
                  {n}
                </button>
              );
            })}
          </section>
        </div>
      </div>
    </>
  );
}
