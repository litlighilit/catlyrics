import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

import {
  getFirstMatchNameAndLyrics,
  getNstMatchNameAndLyrics,
  yieldNameAndLyrics,
  yieldNameAndSubpath,
} from "../dist/index.js";
import { main } from "../dist/cli/index.js";

test("exports the public API", () => {
  assert.equal(typeof getFirstMatchNameAndLyrics, "function");
  assert.equal(typeof getNstMatchNameAndLyrics, "function");
  assert.equal(typeof yieldNameAndLyrics, "function");
  assert.equal(typeof yieldNameAndSubpath, "function");
  assert.equal(typeof main, "function");
});

test("CLI prints help", () => {
  const result = spawnSync(process.execPath, ["dist/cli/main.js", "--help"], {
    encoding: "utf8",
  });

  assert.equal(result.status, 0);
  assert.match(result.stdout, /usage: catlyrics/i);
});
