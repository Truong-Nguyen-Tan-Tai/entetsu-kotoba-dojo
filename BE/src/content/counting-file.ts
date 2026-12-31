import { isKanaText } from './kana.js';

/**
 * The "Số đếm" topic as a Markdown file (`dictionary/counting/So-dem.md`): one `##` section per
 * group, with a table `| Nghĩa | Kana | ⚠ | Ghi chú |` (docs/spec/07-content-editor.md, "Nạp số đếm từ file").
 */
export interface CountingWord {
  group: string;
  meaning: string;
  kana: string;
  irregular: boolean;
  note: string | null;
}

/** Reads the file. Throws on the first bad row, so a mistake never reaches the database. */
export function parseCountingFile(text: string): CountingWord[] {
  const words: CountingWord[] = [];
  const kanas = new Set<string>();
  const meanings = new Set<string>();
  let group = '';
  text.split(/\r?\n/).forEach((line, i) => {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      group = heading[1];
      return;
    }
    if (!line.startsWith('|') || /^\|\s*(-|Nghĩa\s*\|)/.test(line)) return;
    const fail = (why: string) =>
      new Error(`Line ${i + 1}: ${why}: ${line.trim()}`);
    const cells = line
      .trim()
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length !== 4) throw fail('4 columns expected');
    const [meaning, kana, mark, note] = cells;
    if (!group) throw fail('no group above this row');
    if (!meaning || meaning.length > 200) throw fail('bad meaning');
    if (kana.length > 100 || !isKanaText(kana)) throw fail('not kana');
    if (mark !== '' && mark !== '⚠')
      throw fail('the third column is ⚠ or empty');
    if (note.length > 200) throw fail('note too long');
    if (kanas.has(kana)) throw fail('kana already used');
    if (meanings.has(meaningId(meaning))) throw fail('meaning already used');
    kanas.add(kana);
    meanings.add(meaningId(meaning));
    words.push({
      group,
      meaning,
      kana,
      irregular: mark !== '',
      note: note || null,
    });
  });
  return words;
}

/** Splits the file's words into those to add and those the topic already has, by kana or by meaning. */
export function planCounting(
  words: CountingWord[],
  existing: { kana: string; meaning: string }[],
): {
  add: CountingWord[];
  skip: { word: CountingWord; has: { kana: string; meaning: string } }[];
} {
  const add: CountingWord[] = [];
  const skip: ReturnType<typeof planCounting>['skip'] = [];
  for (const word of words) {
    const has = existing.find(
      (e) =>
        e.kana === word.kana ||
        meaningId(e.meaning) === meaningId(word.meaning),
    );
    if (has) skip.push({ word, has });
    else add.push(word);
  }
  return { add, skip };
}

const meaningId = (m: string) =>
  m.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
