import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getFirstMatchNameAndLyrics } from "../dist/index.js";

test("pre hook uses cached lyrics instead of fetching", async () => {
  const cache = mkdtempSync(join(tmpdir(), "catlyrics-"));
  const preDir = join(cache, "catlyrics", "pre");
  mkdirSync(preDir, { recursive: true });
  writeFileSync(join(preDir, "Cached Song"), "first line\nsecond line");

  const previousCacheDir = process.env.CATLYRICS_CACHE_DIR;
  process.env.CATLYRICS_CACHE_DIR = cache;
  try {
    const result = await getFirstMatchNameAndLyrics("Cached Song");
    assert.deepEqual(result, {
      name: "Cached Song",
      lyrics: ["first line", "second line"],
    });
  } finally {
    if (previousCacheDir === undefined)
      delete process.env.CATLYRICS_CACHE_DIR;
    else
      process.env.CATLYRICS_CACHE_DIR = previousCacheDir;
    rmSync(cache, { recursive: true, force: true });
  }
});
