import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const pageSource = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

test("GitHub links point to the current repository", () => {
  assert.match(pageSource, /https:\/\/github\.com\/HeyClioo\/xml-to-csv/);
  assert.doesNotMatch(pageSource, /github\.com\/SweetPomelo0/);
});
