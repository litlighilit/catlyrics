import { ArgumentParser } from 'argparse';

import { readLastLyrics, saveLastLyrics, writePreLyrics } from "../cache.js"
import { getFirstMatchNameAndLyrics, getLookupBackends, getNstMatchNameAndLyrics, yieldNameAndSubpath } from "../index.js"
import type {NamedLyrics} from "../index.js"

type Log = (...data: unknown[]) => void;

function printNameAndLyrics(nameAndLyrics: NamedLyrics, plainText: boolean, log: Log) {
  log(nameAndLyrics.name);

  const ls = nameAndLyrics.lyrics;
  if (plainText) {
    log('');  // print a newline
    log(ls.join('\n'));
  } else log(ls);
}

async function savePreviousLyrics(log: Log): Promise<void> {
  if (!getLookupBackends().some(backend => backend.name === "pre"))
    throw new Error('pre backend is not in the lookup meta path');

  const last = readLastLyrics();
  if (last === null) throw new Error('no previously printed lyrics');

  writePreLyrics(last.song, last.lyrics);
  log(`saved preloaded lyrics for ${last.song}`);
}

function addLookupOptions(parser: ArgumentParser) {
  parser.add_argument('-t', '--text', {help: 'output text instead of json', action: 'store_true'})
  parser.add_argument('-n', '--nth', {type: 'int', help: 'choose nth result', default: 1})
  parser.add_argument('-l', '--list', {help: 'list all results', action: 'store_true'})
  parser.add_argument('-N', '--nums', {help: 'list all results with numbers', action: 'store_true'})
}

export async function main(
  args: string[] = process.argv.slice(2),
  log: Log = console.log,
): Promise<void> {
  const parser = new ArgumentParser({prog: 'catlyrics'});
  addLookupOptions(parser);

  const subparsers = parser.add_subparsers({dest: 'command'});
  const lookupParser = subparsers.add_parser('search', {help: 'look up and print lyrics'});
  addLookupOptions(lookupParser);
  lookupParser.add_argument('song', {help: 'song to search', default: 'One Last Kiss'});
  subparsers.add_parser('save-pre', {help: 'save the last printed lyrics as preloaded lyrics'});

  const commands = ['search', 'save-pre'];
  const first = args[0];
  const implicitLookup = first === undefined ||
    (!commands.includes(first) && first !== '-h' && first !== '--help');
  const options = parser.parse_args(implicitLookup ? ['search', ...args] : args);

  if (options.command === 'save-pre') {
    await savePreviousLyrics(log);
    return;
  }

  const plainText = options.text;
  const listNames = options.list;
  const listNamesWithNumbers = options.nums;
  const nth = options.nth;
  const songname = options.song;

  const waitForNameAndLyrics = (it: Promise<NamedLyrics>) =>
    it.then(nameAndLyrics => {
      printNameAndLyrics(nameAndLyrics, plainText, log);
      saveLastLyrics(songname, nameAndLyrics);
    }).catch( (e: Error) => console.error(e) );

  if (listNames || listNamesWithNumbers) {
    let printName = (name: string) => log(name);
    let num = 1;
    if (listNamesWithNumbers) printName = (name: string) => {
      log(num, name);
      num++;
    }
    for await (const nAndP of yieldNameAndSubpath(songname)){
      printName(nAndP.name);
    }
  } else if (nth !== null) {
    await waitForNameAndLyrics(getNstMatchNameAndLyrics(songname, nth));
  } else {
    await waitForNameAndLyrics(getFirstMatchNameAndLyrics(songname));
  }
}
