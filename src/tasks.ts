/**
 * Task list state. Immutable updates in pure functions: every function returns
 * a new array and never mutates its input, which keeps the view layer simple
 * and the tests exact.
 */

/** A single board item. */
export interface Task {
  readonly id: number;
  readonly title: string;
  readonly done: boolean;
}

/** Which tasks the board shows. */
export type Filter = "all" | "open" | "done";

/** Adds a task with the next free id. Blank titles are ignored. */
export function addTask(tasks: readonly Task[], title: string): readonly Task[] {
  const trimmed = title.trim();
  if (trimmed === "") return tasks;
  const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  return [...tasks, { id, title: trimmed, done: false }];
}

/** Flips the done flag of the task with the given id; unknown ids change nothing. */
export function toggleTask(tasks: readonly Task[], id: number): readonly Task[] {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

/** The tasks a filter lets through. */
export function visibleTasks(tasks: readonly Task[], filter: Filter): readonly Task[] {
  if (filter === "open") return tasks.filter((t) => !t.done);
  if (filter === "done") return tasks.filter((t) => t.done);
  return tasks;
}

/** A one-line summary such as "2 of 3 done". */
export function summary(tasks: readonly Task[]): string {
  const done = tasks.filter((t) => t.done).length;
  return `${String(done)} of ${String(tasks.length)} done`;
}
