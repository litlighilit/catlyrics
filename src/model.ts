export type NamedLyrics = {name: string, lyrics: string[]};

export type NamedSubpath = {name: string, subpath: string};

export function mkRes(name: string, lyrics: string[]): NamedLyrics {
    return {name: name, lyrics: lyrics};
}
