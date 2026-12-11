# get lyrics

CLI tool to display lyrics of a song to terminal(stdout),
named after `cat` + `lyrics`.

Its basic source is from one website,
but custom source backend can be configured to look up.

## CLI

```sh
npx catlyrics "One Last Kiss"
```

or after `npm i -g catlyrics`:

```shell
$ catlyrics [args...] SONG_NAME
# equivalent to:
$ catlyrics search [args...] SONG_NAME
```

> use `-h` cli flag to see all available args

`catlyrics save-pre` saves the lyrics from the previous printed result into the
pre cache. It is available while the `pre` backend is in the lookup meta path (default).

## API
- ref [`./AGENTS.md`](./AGENTS.md) for details
- ref [`tests/](./tests/) dir for API usage demo

## Lookup backends

Lookups use an ordered meta path. The current built-in order is:

1. `pre` — preloaded lyrics from `<cacheDir>/catlyrics/pre/<song>` (see next section for details)
2. `lyrics.net.cn` — search and fetch from the website

A backend subclasses `LyricsBackend` and implements `lookupAll(songname)`. The
base class provides a default `fetchHtml(url)` helper for fetching and parsing
HTML pages. Yield nothing when the backend has no match.

```ts
import { appendLookupBackend, LyricsBackend } from "catlyrics";

class MyBackend extends LyricsBackend {
  readonly name = "my-source";

  async *lookupAll(songname: string) {
    const lyrics = await lookupFromMySource(songname);
    if (lyrics !== undefined) yield { name: songname, lyrics };
  }
}

appendLookupBackend(new MyBackend());
```

Use `prependLookupBackend` to take priority, `removeLookupBackend(name)` to
remove one, or `setLookupBackends([...])` to replace the whole meta path.

### Preloaded lyrics

Before fetching, the first match checks for a preloaded file at
`<cacheDir>/catlyrics/pre/<song>` (newlines become separate lyric lines). Set
`CATLYRICS_CACHE_DIR` environment variable to override the platform cache directory.

## Development

```sh
npm install
npm run build
npm test
```

