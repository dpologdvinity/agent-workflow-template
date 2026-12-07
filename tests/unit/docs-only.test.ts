import { describe, expect, it } from "vitest";
import { isDocsOnly } from "../../scripts/docs-only";

describe("isDocsOnly", () => {
  it("accepts documentation and metadata", () => {
    expect(
      isDocsOnly(["README.md", "docs/cost.md", ".github/CODEOWNERS", ".coderabbit.yaml"]),
    ).toBe(true);
  });

  it("rejects source, tests and workflow changes", () => {
    expect(isDocsOnly(["README.md", "src/tasks.ts"])).toBe(false);
    expect(isDocsOnly([".github/workflows/ci.yml"])).toBe(false);
    expect(isDocsOnly(["package-lock.json"])).toBe(false);
  });

  it("ignores blank lines and treats an empty change as docs-only", () => {
    expect(isDocsOnly(["", "  "])).toBe(true);
    expect(isDocsOnly([])).toBe(true);
  });
});
