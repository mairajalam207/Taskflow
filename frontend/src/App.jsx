import React, { useState, useEffect, useRef } from "react";
import "@fontsource-variable/inter";
import {
  Layers,
  House,
  ListChecks,
  Sun,
  CalendarClock,
  CalendarDays,
  Columns3,
  CheckCircle,
  ClockAlert,
  Settings,
  PanelLeft,
  Search,
  Plus,
  Moon,
  X,
  Trash2,
  Menu,
  RefreshCw,
} from "lucide-react";
import { Dashboard, Calendar, Board, Filters, Rows, Icon } from "./Views";
import { useTasks } from "./service";
import { empty, visible, iso, pending } from "./workspace";
const pages = {
  home: ["Dashboard", House],
  tasks: ["All Tasks", ListChecks],
  today: ["Today", Sun],
  upcoming: ["Upcoming", CalendarClock],
  completed: ["Completed", CheckCircle],
  overdue: ["Overdue", ClockAlert],
  calendar: ["Calendar", CalendarDays],
  board: ["Kanban Board", Columns3],
  settings: ["Settings", Settings],
};
function route() {
  const key = location.pathname.split("/")[1];
  return Object.hasOwn(pages, key) ? key : "home";
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>{children}</div>
    </dialog>
  );
}
function Editor({ task, ui, close, save }) {
  const [form, set] = useState(task),
    [error, fail] = useState("");
  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => set({ ...form, [name]: e.target.value }),
  });
  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.dueDate)
      return fail("Enter a title, description and due date.");
    if (!(await save(form)))
      fail("Unable to save. Check your connection and retry.");
  }
  return (
    <form
      className="editor"
      onSubmit={submit}
      noValidate
      onKeyDown={(e) => {
        if (e.ctrlKey && e.key === "Enter") e.currentTarget.requestSubmit();
      }}
    >
      <header>
        <h2>{task.id ? "Task details" : "New task"}</h2>
        <Icon label="Close" onClick={close}>
          <X />
        </Icon>
      </header>
      <label>
        Title
        <input
          autoFocus
          {...field("title")}
          maxLength="150"
          placeholder="Task name"
        />
      </label>
      <label>
        Description
        <textarea
          {...field("description")}
          placeholder="Add notes or instructions…"
          rows="4"
        />
      </label>
      <label>
        Due date
        <input type="date" {...field("dueDate")} />
      </label>
      <div className="pair">
        <label>
          Priority
          <select {...field("priority")}>
            {["High", "Medium", "Low"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select {...field("status")}>
            <option>Pending</option>
            <option>Done</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="red">
          {error}
        </p>
      )}
      <footer>
        {task.id && (
          <Icon label="Delete task" onClick={() => ui.remove(task)}>
            <Trash2 />
          </Icon>
        )}
        <button type="button" onClick={close}>
          Cancel
        </button>
        <button disabled={ui.busy} className="primary">
          {task.id ? "Save changes" : "Create task"}
        </button>
      </footer>
    </form>
  );
}
export default function App() {
  const { tasks, loading, error, busy, toast, change, refresh } = useTasks();
  const [page, pageSet] = useState(route),
    [f, update] = useState(empty),
    [card, setCard] = useState(false),
    [edit, select] = useState(null),
    [draft, open] = useState(null),
    [del, remove] = useState(null),
    [small, collapse] = useState(false),
    [mobile, show] = useState(false),
    [dark, theme] = useState(localStorage.theme === "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);
  function go(p, filters = {}, push = true) {
    if (push) history.pushState(filters, "", p === "home" ? "/" : "/" + p);
    pageSet(p);
    update({ ...empty, ...filters });
    select(null);
    show(false);
    open(null);
  }
  useEffect(() => {
    const back = () => go(route(), history.state || {}, false);
    const key = (e) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        select(null);
        show(false);
      }
    };
    window.addEventListener("popstate", back);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const create = (fields = {}) =>
    open({
      title: "",
      description: "",
      priority: "Medium",
      status: "Pending",
      dueDate: f.date || iso(),
      ...fields,
    });
  const ui = {
    go,
    create,
    select,
    remove,
    busy,
    current: edit?.id,
    toggle: async (t) => {
      if (
        (await change({ ...t, status: pending(t) ? "Done" : "Pending" })) &&
        edit?.id === t.id
      )
        select(null);
    },
  };
  const filtered = visible(tasks, page, f),
    count = tasks.filter(pending).length;
  async function save(t) {
    if (!(await change(t))) return false;
    open(null);
    select(null);
    return true;
  }
  const themeButton = (
    <Icon label="Switch theme" onClick={() => theme(!dark)}>
      {dark ? <Sun /> : <Moon />}
    </Icon>
  );
  const newButton = (
    <button
      className="primary"
      aria-label="New Task"
      disabled={busy || loading || !!error}
      onClick={() => create()}
    >
      <Plus />
      <span>New Task</span>
    </button>
  );
  return (
    <div
      className={"shell " + (small ? "small " : "") + (mobile ? "mobile" : "")}
    >
      {mobile && (
        <button
          aria-label="Close menu"
          className="scrim"
          onClick={() => show(false)}
        />
      )}
      <aside>
        <header>
          <b className="logo">
            <Layers />
          </b>
          <strong>TaskFlow</strong>
          <Icon
            label="Collapse sidebar"
            onClick={() => {
              collapse(!small);
              show(false);
            }}
          >
            <PanelLeft />
          </Icon>
        </header>
        {newButton}
        <nav>
          {Object.entries(pages).map(([key, [name, Glyph]]) => (
            <button
              title={name}
              key={key}
              aria-current={page === key ? "page" : undefined}
              onClick={() => go(key)}
            >
              <Glyph />
              <span>{name}</span>
              {key === "tasks" && <em title="Pending tasks">{count}</em>}
            </button>
          ))}
        </nav>
        <div className="profile">
          <b>MA</b>
          <span>
            Mairaj Alam<small>Student workspace</small>
          </span>
        </div>
      </aside>
      <main>
        <header className="bar">
          <Icon label="Open menu" onClick={() => show(true)}>
            <Menu />
          </Icon>
          <h3>{pages[page][0]}</h3>
          <div className="search">
            <Search />
            <input
              type="search"
              aria-label="Search tasks"
              placeholder="Search tasks…"
              value={f.q}
              onChange={(e) =>
                page === "tasks"
                  ? update({ ...f, q: e.target.value })
                  : go("tasks", { q: e.target.value })
              }
            />
          </div>
          {themeButton}
          {newButton}
        </header>
        <div className="body">
          <div className="content">
            {loading ? (
              <section role="status" className="skeleton">
                Loading tasks…
              </section>
            ) : error ? (
              <section className="panel blank" role="alert">
                {error}
                <button onClick={refresh}>
                  <RefreshCw />
                  Retry
                </button>
              </section>
            ) : page === "home" ? (
              <Dashboard {...{ tasks, ui }} />
            ) : page === "calendar" ? (
              <Calendar {...{ tasks, ui }} />
            ) : page === "board" ? (
              <Board {...{ tasks, ui }} />
            ) : page === "settings" ? (
              <section className="panel">
                <header>
                  <h3>Appearance · {dark ? "Dark" : "Light"}</h3>
                  {themeButton}
                </header>
                <header>
                  <h3>Workspace data</h3>
                  <button disabled={busy} onClick={refresh}>
                    <RefreshCw />
                    Refresh tasks
                  </button>
                </header>
              </section>
            ) : (
              <>
                <h1>
                  {pages[page][0]}{" "}
                  <small>
                    {filtered.length} tasks · {count} pending overall
                  </small>
                </h1>
                <Filters {...{ f, update, card, setCard, go }} />
                <section className={card ? "" : "panel"}>
                  <Rows tasks={filtered} {...{ ui, card }} />
                </section>
              </>
            )}
          </div>
          {edit && (
            <section className="drawer">
              <Editor
                key={edit.id}
                task={edit}
                ui={ui}
                close={() => select(null)}
                save={save}
              />
            </section>
          )}
        </div>
      </main>
      {draft && (
        <Modal close={() => open(null)}>
          <Editor task={draft} ui={ui} save={save} close={() => open(null)} />
        </Modal>
      )}
      {del && (
        <Modal close={() => remove(null)}>
          <div className="editor">
            <h2>Delete task?</h2>
            <p>“{del.title}” will be permanently deleted.</p>
            <footer>
              <button onClick={() => remove(null)}>Cancel</button>
              <button
                className="danger"
                disabled={busy}
                onClick={async () => {
                  if (await change(del, true)) {
                    remove(null);
                    select(null);
                  }
                }}
              >
                Delete task
              </button>
            </footer>
          </div>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}
