import { htmlStructChanged, notImpl } from "../../errors.js";
import type { FetchHtml } from "../backend.js";

export async function fetchLyrics(
    fetchHtml: FetchHtml,
    lyricsPageUrl: string,
): Promise<string[]> {
    const lyricsDoc = await fetchHtml(lyricsPageUrl);

    // extract from page
    const lyricsContent = lyricsDoc.querySelector('.lyrics_main');
    if (lyricsContent===null) htmlStructChanged('lyrics');
    const interpLyricsHref = lyricsContent.lastElementChild;
    if (interpLyricsHref===undefined) htmlStructChanged('lyrics last');
    if (interpLyricsHref.tagName === 'A' && interpLyricsHref.text === "查看歌词解读")
        lyricsContent.removeChild(interpLyricsHref)

    const res = []
    for (const i of lyricsContent.children) {
        if (i.tagName === 'DIV') {
            let text = '';
            if (i.children.length === 0) text = i.text;
            else {
                for (const sub of i.children) {
                    if (sub.tagName === "RUBY") {
                        let child = sub.firstChild;
                        if (child === undefined) htmlStructChanged("lyrics ruby");
                        text += child.text;
                        // next shall be <rt>
                    } else {
                        notImpl("");
                    }
                }
            }
            res.push(text);
        } else {
            htmlStructChanged("lyrics list");
        }
    }
    return res;
}
