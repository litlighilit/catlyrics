import { NotFoundError } from "../errors.js";
import { mkRes } from "../model.js";
import type { NamedSubpath } from "../model.js";
import { LyricsBackend } from "./backend.js";
import { fetchLyrics } from "./netcn/lyrics.js";
import { yieldSearchResults } from "./netcn/search.js";

const baseUrl = 'https://lyrics.net.cn';

export class LyricsNetBackend extends LyricsBackend {
    readonly name = "lyrics.net.cn";

    async *search(songname: string): AsyncGenerator<NamedSubpath> {
        const searchUrl = `${baseUrl}/search/?q=${encodeURIComponent(songname)}`;
        yield* yieldSearchResults(url => this.fetchHtml(url), searchUrl);
    }

    async *lookupAll(songname: string) {
        try {
            for await (const {name, subpath} of this.search(songname)) {
                yield mkRes(name, await fetchLyrics(url => this.fetchHtml(url), baseUrl + subpath));
            }
        } catch (error) {
            if (error instanceof NotFoundError) return;
            throw error;
        }
    }
}

export const lyricsNetBackend = new LyricsNetBackend();

export async function* yieldNameAndSubpath(songname: string): AsyncGenerator<NamedSubpath> {
    yield* lyricsNetBackend.search(songname);
}
