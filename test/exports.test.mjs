import test from "node:test";
import assert from "node:assert/strict";

import {
  getFirstMatchNameAndLyrics,
  getNstMatchNameAndLyrics,
  LyricsBackend,
  LyricsNetBackend,
  PreCacheBackend,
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
  assert.equal(typeof LyricsBackend, "function");
  assert.ok(new LyricsNetBackend() instanceof LyricsBackend);
  assert.ok(new PreCacheBackend() instanceof LyricsBackend);
});
