import { readPreLyrics } from "../cache.js";
import { mkRes } from "../model.js";
import { LyricsBackend } from "./backend.js";

export class PreCacheBackend extends LyricsBackend {
    readonly name = "pre";

    async *lookupAll(songname: string) {
        const lyrics = readPreLyrics(songname);
        if (lyrics !== null) yield mkRes(songname, lyrics);
    }
}

export const preCacheBackend = new PreCacheBackend();
