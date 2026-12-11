import { parse, type HTMLElement } from "node-html-parser";

import type { NamedLyrics } from "../model.js";

export type FetchHtml = (url: string) => Promise<HTMLElement>;

/**
 * Base class for lyrics sources plugged into the lookup meta path.
 *
 * Backends are tried in order. A backend that has no match should simply yield
 * nothing; throwing stops the lookup. Subclasses that read HTML can use
 * `fetchHtml` for the default fetch-and-parse implementation.
 */
export abstract class LyricsBackend {
    abstract readonly name: string;

    abstract lookupAll(songname: string): AsyncGenerator<NamedLyrics>;

    protected async fetchHtml(url: string): Promise<HTMLElement> {
        const response = await fetch(url);
        const html = await response.text();
        return parse(html);
    }
}
