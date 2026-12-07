/**
 * Decides whether a change touches only documentation and repo metadata, so the
 * slow browser jobs can report green without running. CI pipes the changed file
 * list in (one path per line) and reads "true" or "false" from stdout:
 *
 *   gh pr diff 12 --name-only | node --experimental-strip-types scripts/docs-only.ts
 *
 * Anything it does not positively recognize counts as code, so the failure mode is
 * running too many tests, never too few.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Paths that can never change what the browser renders or how it behaves. */
const DOCS_ONLY: readonly RegExp[] = [
  /^docs\//,
  /\.md$/,
  /^LICENSE/,
  /^\.github\/(ISSUE_TEMPLATE|CODEOWNERS|dependabot\.yml|pull_request_template\.md)/,
  /^\.coderabbit\.yaml$/,
  /^\.(claude|codex|gemini|opencode)\//,
  /^opencode\.json$/,
];

/** True when every changed file is documentation or metadata. An empty change counts as docs-only. */
export function isDocsOnly(files: readonly string[]): boolean {
  return files
    .map((f) => f.trim())
    .filter((f) => f !== "")
    .every((f) => DOCS_ONLY.some((re) => re.test(f)));
}

// Run as a CLI only when executed directly, not when imported by the unit tests.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = readFileSync(0, "utf8").split("\n");
  console.log(String(isDocsOnly(files)));
}
