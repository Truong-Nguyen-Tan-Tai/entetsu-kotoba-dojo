/**
 * Verb conjugation by rule (docs/spec/07-content-editor.md, "7c-2, 7c-3", "Quy tắc chia"):
 * from the ます form and the group, the dictionary, て, た and ない forms, and the wrong answers
 * of the "Chia động từ" drill, which are the mistakes learners usually make.
 */

export type VerbForm = 'dict' | 'te' | 'ta' | 'nai';
export const VERB_FORMS: VerbForm[] = ['dict', 'te', 'ta', 'nai'];
export type VerbGroup = 1 | 2 | 3;
export type VerbForms = Record<VerbForm, string>;

const I_ROW = 'いきしちにひみりぎじびぴ';
const U_ROW = 'うくすつぬふむるぐずぶぷ';
const A_ROW = 'わかさたなはまらがざばぱ';

/** The て ending of a group I verb, by the last kana of its ます stem. */
function godanTe(last: string): string | null {
  if ('いちり'.includes(last)) return 'って';
  if ('みびに'.includes(last)) return 'んで';
  if (last === 'き') return 'いて';
  if (last === 'ぎ') return 'いで';
  if (last === 'し') return 'して';
  return null;
}

const toTa = (te: string) => te.replace(/て$/, 'た').replace(/で$/, 'だ');

/** `たべます` → `たべ`; null when it does not end in ます. */
export function masuStem(masu: string): string | null {
  return masu.endsWith('ます') && masu.length > 2 ? masu.slice(0, -2) : null;
}

/**
 * The forms by rule alone, without the exceptions written in the file. Null when the verb
 * cannot follow the rules of its group (a group I stem that does not end in the い row).
 */
export function conjugateByRule(
  masu: string,
  group: VerbGroup,
): VerbForms | null {
  const stem = masuStem(masu);
  if (!stem) return null;
  if (group === 2)
    return {
      dict: stem + 'る',
      te: stem + 'て',
      ta: stem + 'た',
      nai: stem + 'ない',
    };
  if (group === 3) {
    // します, きます and noun + します (べんきょうします).
    const base = stem.slice(0, -1);
    if (stem.endsWith('し'))
      return {
        dict: base + 'する',
        te: base + 'して',
        ta: base + 'した',
        nai: base + 'しない',
      };
    if (stem.endsWith('き'))
      return {
        dict: base + 'くる',
        te: base + 'きて',
        ta: base + 'きた',
        nai: base + 'こない',
      };
    return null;
  }
  const last = stem.slice(-1);
  const base = stem.slice(0, -1);
  const i = I_ROW.indexOf(last);
  const te = godanTe(last);
  if (i < 0 || !te) return null;
  return {
    dict: base + U_ROW[i],
    te: base + te,
    ta: base + toTa(te),
    nai: base + A_ROW[i] + 'ない',
  };
}

/** The forms by rule, with the file's exceptions on top (`いきます`: て いって, た いった). */
export function conjugate(
  masu: string,
  group: VerbGroup,
  exceptions: Partial<VerbForms> = {},
): VerbForms | null {
  const forms = conjugateByRule(masu, group);
  return forms && { ...forms, ...exceptions };
}

/**
 * Up to three wrong answers for one form, different from the right one and from each other, in
 * this order: the verb conjugated by the rules of another group (`たべって`, `かえて`), a wrong
 * て ending or the rule a known exception breaks (`のって`, `いいて`), then the verb's other forms.
 */
export function wrongAnswers(
  masu: string,
  group: VerbGroup,
  form: VerbForm,
  exceptions: Partial<VerbForms> = {},
): string[] {
  const right = conjugate(masu, group, exceptions);
  const byRule = conjugateByRule(masu, group);
  const stem = masuStem(masu);
  if (!right || !byRule || !stem) return [];
  const out: string[] = [];
  const add = (x: string | undefined) => {
    if (x && x !== right[form] && !out.includes(x)) out.push(x);
  };

  // 1. Another group's rules.
  for (const x of otherGroup(stem, group, right.dict)) add(x[form]);
  // 2. A wrong て ending, or the rule that an exception breaks.
  if (group === 1 && (form === 'te' || form === 'ta')) {
    add(byRule[form]);
    const base = stem.slice(0, -1);
    for (const te of ['って', 'んで', 'いて', 'いで', 'して'])
      add(base + (form === 'te' ? te : toTa(te)));
  }
  if (group === 1 && form === 'nai') {
    add(byRule.nai);
    const last = stem.slice(-1);
    // かいます: かあない instead of かわない.
    if (last === 'い') add(stem.slice(0, -1) + 'あない');
  }
  // 3. The verb's other forms.
  for (const f of VERB_FORMS) if (f !== form) add(right[f]);
  return out.slice(0, 3);
}

/** The verb conjugated as if it were in another group: the usual mistakes. */
function otherGroup(
  stem: string,
  group: VerbGroup,
  dict: string,
): Partial<VerbForms>[] {
  if (group === 2) {
    // たべます as group I: the る of たべる read as a godan る.
    const base = dict.slice(0, -1);
    return [
      {
        dict: stem + 'う',
        te: base + 'って',
        ta: base + 'った',
        nai: base + 'らない',
      },
    ];
  }
  if (group === 1) {
    // かえります as group II: かえる without its る (かえて), or the ます stem kept (のみて).
    const out: Partial<VerbForms>[] = [];
    if (dict.endsWith('る')) {
      const base = dict.slice(0, -1);
      out.push({ te: base + 'て', ta: base + 'た', nai: base + 'ない' });
    }
    out.push({
      dict: stem + 'る',
      te: stem + 'て',
      ta: stem + 'た',
      nai: stem + 'ない',
    });
    return out;
  }
  const base = stem.slice(0, -1);
  if (stem.endsWith('し'))
    return [
      {
        dict: base + 'しる',
        te: base + 'しって',
        ta: base + 'しった',
        nai: base + 'さない',
      },
      {
        dict: base + 'す',
        te: base + 'すって',
        ta: base + 'すった',
        nai: base + 'すない',
      },
    ];
  return [
    {
      dict: base + 'きる',
      te: base + 'くって',
      ta: base + 'くった',
      nai: base + 'きない',
    },
    {
      dict: base + 'くう',
      te: base + 'きって',
      ta: base + 'きった',
      nai: base + 'くない',
    },
  ];
}
