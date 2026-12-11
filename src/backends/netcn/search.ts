import { htmlStructChanged, notFound } from "../../errors.js";
import type { NamedSubpath } from "../../model.js";
import type { FetchHtml } from "../backend.js";

export async function* yieldSearchResults(
    fetchHtml: FetchHtml,
    searchUrl: string,
): AsyncGenerator<NamedSubpath> {
    const document = await fetchHtml(searchUrl);

    const results = document.querySelectorAll('.search_title');
    let destPreDiv = null;
    for (const div of results) {
        if (div.textContent.includes("歌曲名")) {
            destPreDiv = div;
            break;
        }
    }
    if (destPreDiv === null) notFound();
    // extract URL
    const lyricsPageLinks = destPreDiv.nextElementSibling;
    if (lyricsPageLinks === null) htmlStructChanged("lyrics link");

    for(const i of lyricsPageLinks.children) {
        if (i.tagName !== 'A')
            htmlStructChanged("song name");
        const href = i.getAttribute('href');
        if (href === undefined) htmlStructChanged("lyrics a href");
        yield {name: i.text, subpath: href};
    }
}
