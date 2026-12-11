import test from "node:test";
import assert from "node:assert/strict";

import {
  appendLookupBackend,
  getFirstMatchNameAndLyrics,
  getLookupBackends,
  removeLookupBackend,
  setLookupBackends,
} from "../dist/index.js";

test("lookup meta path can be appended and replaced", async () => {
  const original = getLookupBackends();
  const custom = {
    name: "custom",
    async *lookupAll(songname) {
      yield { name: songname, lyrics: ["custom line"] };
    },
  };

  try {
    setLookupBackends([]);
    appendLookupBackend(custom);
    assert.deepEqual(getLookupBackends().map((backend) => backend.name), ["custom"]);

    const result = await getFirstMatchNameAndLyrics("Custom Song");
    assert.deepEqual(result, {
      name: "Custom Song",
      lyrics: ["custom line"],
    });

    assert.equal(removeLookupBackend("custom"), true);
    assert.deepEqual(getLookupBackends(), []);
  } finally {
    setLookupBackends(original);
  }
});
