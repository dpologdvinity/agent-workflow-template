/**
 * Rendering. Each view returns a DOM subtree built with textContent (never
 * innerHTML), so user-entered task titles cannot inject markup.
 */
import { hrefFor, type Route } from "./router";
import { summary, visibleTasks, type Filter, type Task } from "./tasks";

/** Everything the board view needs to draw itself. */
export interface BoardState {
  readonly tasks: readonly Task[];
  readonly filter: Filter;
}

/** Callbacks the board view reports user actions to. */
export interface BoardActions {
  add(title: string): void;
  toggle(id: number): void;
  setFilter(filter: Filter): void;
}

/** Small element factory to keep the views readable. */
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Top navigation shared by every page. */
export function renderNav(active: Route): HTMLElement {
  const link = (route: "board" | "about", label: string): HTMLAnchorElement => {
    const a = el("a", { href: hrefFor(route), textContent: label });
    if (route === active) a.setAttribute("aria-current", "page");
    return a;
  };
  return el("nav", { ariaLabel: "Main" }, link("board", "Board"), link("about", "About"));
}

/** The task board: add form, filter buttons, task list and summary. */
export function renderBoard(state: BoardState, actions: BoardActions): HTMLElement {
  const input = el("input", { type: "text", name: "title", placeholder: "New task" });
  input.setAttribute("aria-label", "Task title");
  const form = el("form", {}, input, el("button", { type: "submit", textContent: "Add task" }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    actions.add(input.value);
  });

  const filters = el("div", { role: "group", ariaLabel: "Filter" });
  for (const f of ["all", "open", "done"] as const) {
    const button = el("button", { type: "button", textContent: f });
    button.setAttribute("aria-pressed", String(f === state.filter));
    button.addEventListener("click", () => {
      actions.setFilter(f);
    });
    filters.append(button);
  }

  const list = el("ul", { ariaLabel: "Tasks" });
  for (const task of visibleTasks(state.tasks, state.filter)) {
    const box = el("input", { type: "checkbox", checked: task.done });
    box.addEventListener("change", () => {
      actions.toggle(task.id);
    });
    list.append(el("li", {}, el("label", {}, box, ` ${task.title}`)));
  }

  return el(
    "main",
    {},
    el("h1", { textContent: "Task board" }),
    form,
    filters,
    list,
    el("p", { className: "summary", textContent: summary(state.tasks) }),
  );
}

/** Static page explaining what the app is for. */
export function renderAbout(): HTMLElement {
  return el(
    "main",
    {},
    el("h1", { textContent: "About" }),
    el("p", {
      textContent:
        "A deliberately tiny app. It exists so the template's lint, unit, end-to-end and screenshot jobs have real work to do.",
    }),
  );
}

/** Fallback page for unknown hashes. */
export function renderNotFound(): HTMLElement {
  return el(
    "main",
    {},
    el("h1", { textContent: "Page not found" }),
    el("p", {}, el("a", { href: hrefFor("board"), textContent: "Back to the board" })),
  );
}
