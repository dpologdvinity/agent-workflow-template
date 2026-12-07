import { describe, expect, it } from "vitest";
import { addTask, summary, toggleTask, visibleTasks, type Task } from "../../src/tasks";

const base: readonly Task[] = [
  { id: 1, title: "a", done: true },
  { id: 2, title: "b", done: false },
];

describe("addTask", () => {
  it("appends with the next id and trims the title", () => {
    expect(addTask(base, "  c ")).toEqual([...base, { id: 3, title: "c", done: false }]);
  });

  it("ignores blank titles", () => {
    expect(addTask(base, "   ")).toBe(base);
  });

  it("starts ids at 1 on an empty list", () => {
    expect(addTask([], "x")[0]?.id).toBe(1);
  });

  it("does not mutate its input", () => {
    addTask(base, "c");
    expect(base).toHaveLength(2);
  });
});

describe("toggleTask", () => {
  it("flips only the matching task", () => {
    expect(toggleTask(base, 2).map((t) => t.done)).toEqual([true, true]);
  });

  it("leaves the list unchanged for an unknown id", () => {
    expect(toggleTask(base, 99)).toEqual(base);
  });
});

describe("visibleTasks and summary", () => {
  it("filters by state", () => {
    expect(visibleTasks(base, "all")).toHaveLength(2);
    expect(visibleTasks(base, "open").map((t) => t.id)).toEqual([2]);
    expect(visibleTasks(base, "done").map((t) => t.id)).toEqual([1]);
  });

  it("summarizes progress", () => {
    expect(summary(base)).toBe("1 of 2 done");
  });
});
