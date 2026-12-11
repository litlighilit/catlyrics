import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

import type { NamedLyrics } from "./model.js";

export type LastLyrics = {
    song: string;
    name: string;
    lyrics: string[];
};

export function cacheDir(): string {
    if (process.env.CATLYRICS_CACHE_DIR !== undefined)
        return process.env.CATLYRICS_CACHE_DIR;
    if (process.platform === "win32")
        return process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local");
    if (process.platform === "darwin")
        return join(homedir(), "Library", "Caches");
    return process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache");
}

function songFileName(song: string): string {
    const name = song.replace(/[/\\\0]/g, "_");
    return name === "." || name === ".." ? "_" : name;
}

export function preLyricsPath(song: string): string {
    return join(cacheDir(), "catlyrics", "pre", songFileName(song));
}

export function readPreLyrics(song: string): string[] | null {
    const path = preLyricsPath(song);
    if (!existsSync(path)) return null;
    return readFileSync(path, "utf8").split("\n");
}

export function writePreLyrics(song: string, lyrics: string[]): string {
    const path = preLyricsPath(song);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, lyrics.join("\n"));
    return path;
}

export function lastLyricsPath(): string {
    return join(cacheDir(), "catlyrics", "last.json");
}

export function saveLastLyrics(song: string, result: NamedLyrics): void {
    const value: LastLyrics = { song, name: result.name, lyrics: result.lyrics };
    const path = lastLyricsPath();
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(value));
}

export function readLastLyrics(): LastLyrics | null {
    const path = lastLyricsPath();
    if (!existsSync(path)) return null;

    const value = JSON.parse(readFileSync(path, "utf8")) as Partial<LastLyrics>;
    if (typeof value.song !== "string" || !Array.isArray(value.lyrics))
        return null;

    return {
        song: value.song,
        name: typeof value.name === "string" ? value.name : value.song,
        lyrics: value.lyrics,
    };
}
