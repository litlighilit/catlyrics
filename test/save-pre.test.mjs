import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  getFirstMatchNameAndLyrics,
  getLookupBackends,
  prependLookupBackend,
  removeLookupBackend,
  setLookupBackends,
} from "../dist/index.js";
import { main } from "../dist/cli/index.js";

test("save-pre saves the last printed lyrics", async () => {
  const cache = mkdtempSync(join(tmpdir(), "catlyrics-"));
  const original = getLookupBackends();
  const custom = {
    name: "custom",
    async *lookupAll(songname) {
      yield { name: songname, lyrics: ["custom line"] };
    },
  };

  const previousCacheDir = process.env.CATLYRICS_CACHE_DIR;
  process.env.CATLYRICS_CACHE_DIR = cache;
  prependLookupBackend(custom);
  try {
    await main(["Save Song"], () => {});
    await main(["save-pre"], () => {});

    const saved = readFileSync(
      join(cache, "catlyrics", "pre", "Save Song"),
      "utf8",
    );
    assert.equal(saved, "custom line");

    assert.equal(removeLookupBackend("custom"), true);
    const result = await getFirstMatchNameAndLyrics("Save Song");
    assert.deepEqual(result, { name: "Save Song", lyrics: ["custom line"] });
  } finally {
    setLookupBackends(original);
    if (previousCacheDir === undefined)
      delete process.env.CATLYRICS_CACHE_DIR;
    else
      process.env.CATLYRICS_CACHE_DIR = previousCacheDir;
    rmSync(cache, { recursive: true, force: true });
  }
});
