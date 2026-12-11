//const { DOMParser } = require('xmldom');
//import { DOMParser } from 'dom-parser';
import { parse } from "node-html-parser";
import assert from "node:assert";

const BaseUrl = 'https://lyrics.net.cn'


function htmlStructChanged(dest: string): never {
    const msg = `fail to extract ${dest} from page, need to update used CSS selector`
    //console.assert(false, );
    throw new assert.AssertionError({message: msg});
}

class NotImplementedError extends TypeError {}

function notImpl(msg: string): never {
    throw new NotImplementedError(msg);
}

async function getFromSubpath(subpath: string): Promise<string[]> {
    const lyricsPageUrl = BaseUrl + subpath;
    const lyricsResponse = await fetch(lyricsPageUrl);
    const lyricsHtml = await lyricsResponse.text();

    const lyricsDoc = parse(lyricsHtml);

    // extract from page
    const lyricsContent = lyricsDoc.querySelector('.lyrics_main');
    if (lyricsContent===null) htmlStructChanged('lyrics');
    const interpLyricsHref = lyricsContent.lastElementChild;
    if (interpLyricsHref===undefined) htmlStructChanged('lyrics last');
    if (interpLyricsHref.tagName === 'A' && interpLyricsHref.text === "查看歌词解读")
        lyricsContent.removeChild(interpLyricsHref)

    //return lyricsContent.innerText;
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

//const getFromId = async (id) => await getFromSubpath(`/lyrics/${id}`);

function notFound(): never {
    throw new Error('failed to find such a song');
}

export type NamedLyrics = {name: string, lyrics: string[]};

function mkRes(name: string, lyrics: string[]): NamedLyrics {
    return {name: name, lyrics: lyrics};
}

export type NamedSubpath = {name: string, subpath: string};

export
async function* yieldNameAndSubpath(songname: string): AsyncGenerator<NamedSubpath> {
    const searchUrl = `${BaseUrl}/search/?q=${encodeURIComponent(songname)}`;
    // fetch webpage
    const response = await fetch(searchUrl);
    const html = await response.text();

    // parse HTML
    //const parser = new DOMParser();
    const document = //parser.parseFromString(html, 'text/html');
        parse(html);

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

/**
 * @param {integer} n: starting from 1
 */
export
async function getNstMatchNameAndLyrics(songname: string, n: number): Promise<NamedLyrics> {
    let item = null;
    let itor = yieldNameAndSubpath(songname);
    assert(n>0, "starting from 1");
    for (let ord = 0; ord < n; ord++) {
      item = await itor.next();
      if (item.done) {
	if (ord == 0)
          htmlStructChanged('lyrics href');
	throw new RangeError(`only ${ord} lyrics found, but expected ${n}`)
      }
    }
    if (item === null) notFound();
    const val = item.value;
    return mkRes(val.name, await getFromSubpath(val.subpath));
}

export
async function getFirstMatchNameAndLyrics(songname: string) {
    return await getNstMatchNameAndLyrics(songname, 1);
}

export
async function* yieldNameAndLyrics(songname: string): AsyncGenerator<NamedLyrics> {
    for await (const val of yieldNameAndSubpath(songname)) {
        yield mkRes(val.name, await getFromSubpath(val.subpath));
    }
}
