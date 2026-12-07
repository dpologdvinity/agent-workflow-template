import { describe, expect, it } from "vitest";
import { hrefFor, parseRoute } from "../../src/router";

describe("parseRoute", () => {
  it("maps empty and root hashes to the board", () => {
    expect(parseRoute("")).toBe("board");
    expect(parseRoute("#")).toBe("board");
    expect(parseRoute("#/")).toBe("board");
  });

  it("maps /about, ignoring trailing slashes", () => {
    expect(parseRoute("#/about")).toBe("about");
    expect(parseRoute("#/about/")).toBe("about");
  });

  it("falls back to not-found", () => {
    expect(parseRoute("#/nope")).toBe("not-found");
  });
});

describe("hrefFor", () => {
  it("round-trips through parseRoute", () => {
    expect(parseRoute(hrefFor("board"))).toBe("board");
    expect(parseRoute(hrefFor("about"))).toBe("about");
  });
});
