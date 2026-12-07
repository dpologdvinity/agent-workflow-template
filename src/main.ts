/**
 * Entry point: owns the app state, subscribes to hash changes and re-renders.
 * Kept free of logic (see router.ts, tasks.ts, views.ts) so it needs no unit test;
 * the Playwright suite covers it end to end.
 */
import { parseRoute } from "./router";
import { addTask, toggleTask, type Filter, type Task } from "./tasks";
import { renderAbout, renderBoard, renderNav, renderNotFound } from "./views";

let tasks: readonly Task[] = [
  { id: 1, title: "Write an agent-ready issue", done: true },
  { id: 2, title: "Open a pull request", done: false },
];
let filter: Filter = "all";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("#app element missing from index.html");

/** Redraws the whole page from the current hash and state. */
function render(): void {
  const route = parseRoute(location.hash);
  const page =
    route === "board"
      ? renderBoard(
          { tasks, filter },
          {
            add: (title) => {
              tasks = addTask(tasks, title);
              render();
            },
            toggle: (id) => {
              tasks = toggleTask(tasks, id);
              render();
            },
            setFilter: (next) => {
              filter = next;
              render();
            },
          },
        )
      : route === "about"
        ? renderAbout()
        : renderNotFound();
  root?.replaceChildren(renderNav(route), page);
}

window.addEventListener("hashchange", render);
render();
