export type { NamedLyrics, NamedSubpath } from "./model.js";

export {
    LyricsBackend,
    LyricsNetBackend,
    lyricsNetBackend,
    PreCacheBackend,
    preCacheBackend,
    yieldNameAndSubpath,
} from "./backends/index.js";

export {
    appendLookupBackend,
    getFirstMatchNameAndLyrics,
    getLookupBackends,
    getNstMatchNameAndLyrics,
    prependLookupBackend,
    removeLookupBackend,
    setLookupBackends,
    yieldNameAndLyrics,
} from "./lookup.js";
