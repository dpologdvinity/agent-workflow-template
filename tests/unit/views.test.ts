import { describe, expect, it, vi } from "vitest";
import { renderAbout, renderBoard, renderNav, renderNotFound } from "../../src/views";

const actions = () => ({ add: vi.fn(), toggle: vi.fn(), setFilter: vi.fn() });

describe("views", () => {
  it("marks the active nav link", () => {
    const nav = renderNav("about");
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe("About");
  });

  it("renders titles as text, never as markup", () => {
    const board = renderBoard(
      { tasks: [{ id: 1, title: "<img src=x onerror=alert(1)>", done: false }], filter: "all" },
      actions(),
    );
    expect(board.querySelector("img")).toBeNull();
    expect(board.querySelector("li")?.textContent).toContain("<img");
  });

  it("reports add, toggle and filter actions", () => {
    const a = actions();
    const board = renderBoard({ tasks: [{ id: 7, title: "t", done: false }], filter: "all" }, a);
    document.body.append(board); // checkbox change events only fire when connected
    const input = board.querySelector<HTMLInputElement>('input[type="text"]');
    if (!input) throw new Error("input missing");
    input.value = "new";
    board.querySelector("form")?.dispatchEvent(new Event("submit", { cancelable: true }));
    expect(a.add).toHaveBeenCalledWith("new");
    board.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    expect(a.toggle).toHaveBeenCalledWith(7);
    board.querySelectorAll("[role=group] button")[1]?.dispatchEvent(new Event("click"));
    expect(a.setFilter).toHaveBeenCalledWith("open");
  });

  it("renders the static pages", () => {
    expect(renderAbout().querySelector("h1")?.textContent).toBe("About");
    expect(renderNotFound().querySelector("h1")?.textContent).toBe("Page not found");
  });
});
