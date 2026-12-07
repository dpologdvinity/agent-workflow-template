/**
 * Tiny hash router. Pure functions only, so they are trivially unit-testable;
 * the DOM wiring lives in main.ts.
 */

/** The routes the sample app knows about. */
export type Route = "board" | "about" | "not-found";

/** Maps a `location.hash` value (for example `#/about`) to a route. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "").replace(/\/+$/, "");
  if (path === "" || path === "/") return "board";
  if (path === "/about") return "about";
  return "not-found";
}

/** The hash a route lives at; the inverse of {@link parseRoute}. */
export function hrefFor(route: Exclude<Route, "not-found">): string {
  return route === "board" ? "#/" : `#/${route}`;
}
