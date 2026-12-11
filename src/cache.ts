import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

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
