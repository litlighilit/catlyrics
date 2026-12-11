import assert from "node:assert";

import type { LyricsBackend } from "./backends/backend.js";
import { lyricsNetBackend } from "./backends/netcn.js";
import { preCacheBackend } from "./backends/pre.js";
import { notFound } from "./errors.js";
import type { NamedLyrics } from "./model.js";

const lookupMetaPath: LyricsBackend[] = [preCacheBackend, lyricsNetBackend];

export function getLookupBackends(): readonly LyricsBackend[] {
    return [...lookupMetaPath];
}

export function appendLookupBackend(backend: LyricsBackend): void {
    lookupMetaPath.push(backend);
}

export function prependLookupBackend(backend: LyricsBackend): void {
    lookupMetaPath.unshift(backend);
}

export function removeLookupBackend(name: string): boolean {
    const index = lookupMetaPath.findIndex(backend => backend.name === name);
    if (index === -1) return false;
    lookupMetaPath.splice(index, 1);
    return true;
}

export function setLookupBackends(backends: readonly LyricsBackend[]): void {
    lookupMetaPath.splice(0, lookupMetaPath.length, ...backends);
}

/**
 * @param n: starting from 1
 */
export
async function getNstMatchNameAndLyrics(songname: string, n: number): Promise<NamedLyrics> {
    assert(n>0, "starting from 1");

    let maxCount = 0;
    for (const backend of lookupMetaPath) {
        let count = 0;
        for await (const result of backend.lookupAll(songname)) {
            count++;
            if (count === n) return result;
        }
        maxCount = Math.max(maxCount, count);
    }

    if (maxCount === 0) notFound();
    throw new RangeError(`only ${maxCount} lyrics found, but expected ${n}`);
}

export
async function getFirstMatchNameAndLyrics(songname: string) {
    return await getNstMatchNameAndLyrics(songname, 1);
}

export
async function* yieldNameAndLyrics(songname: string): AsyncGenerator<NamedLyrics> {
    let any = false;
    for (const backend of lookupMetaPath) {
        let found = false;
        for await (const result of backend.lookupAll(songname)) {
            any = true;
            found = true;
            yield result;
        }
        if (found) return;
    }
    if (!any) notFound();
}
