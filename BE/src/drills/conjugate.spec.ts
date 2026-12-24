import { describe, expect, it } from 'vitest';
import { conjugate, conjugateByRule, wrongAnswers } from './conjugate.js';

describe('conjugate', () => {
  it('conjugates group I by the last kana of the stem', () => {
    expect(conjugate('のみます', 1)).toEqual({
      dict: 'のむ',
      te: 'のんで',
      ta: 'のんだ',
      nai: 'のまない',
    });
    expect(conjugate('かいます', 1)?.nai).toBe('かわない');
    expect(conjugate('かきます', 1)?.te).toBe('かいて');
    expect(conjugate('およぎます', 1)?.ta).toBe('およいだ');
    expect(conjugate('はなします', 1)?.te).toBe('はなして');
    expect(conjugate('まちます', 1)?.dict).toBe('まつ');
    expect(conjugate('あそびます', 1)?.te).toBe('あそんで');
  });

  it('follows the group, not the look of the verb', () => {
    expect(conjugate('かえります', 1)).toEqual({
      dict: 'かえる',
      te: 'かえって',
      ta: 'かえった',
      nai: 'かえらない',
    });
    expect(conjugate('みます', 2)).toEqual({
      dict: 'みる',
      te: 'みて',
      ta: 'みた',
      nai: 'みない',
    });
  });

  it('conjugates group III, also after a noun', () => {
    expect(conjugate('きます', 3)).toEqual({
      dict: 'くる',
      te: 'きて',
      ta: 'きた',
      nai: 'こない',
    });
    expect(conjugate('かくにんします', 3)).toEqual({
      dict: 'かくにんする',
      te: 'かくにんして',
      ta: 'かくにんした',
      nai: 'かくにんしない',
    });
  });

  it('puts the exceptions written in the file on top of the rules', () => {
    expect(conjugateByRule('いきます', 1)?.te).toBe('いいて');
    expect(conjugate('いきます', 1, { te: 'いって', ta: 'いった' })).toEqual({
      dict: 'いく',
      te: 'いって',
      ta: 'いった',
      nai: 'いかない',
    });
    expect(conjugate('あります', 1, { nai: 'ない' })?.nai).toBe('ない');
  });

  it('gives null when the verb cannot follow its group', () => {
    expect(conjugate('たべます', 1)).toBeNull();
    expect(conjugate('たべる', 2)).toBeNull();
    expect(conjugate('みます', 3)).toBeNull();
  });
});

describe('wrongAnswers', () => {
  it('gives three different wrong answers, the other group first', () => {
    const wrong = wrongAnswers('たべます', 2, 'te');
    expect(wrong).toHaveLength(3);
    expect(new Set(wrong).size).toBe(3);
    expect(wrong[0]).toBe('たべって');
    expect(wrong).not.toContain('たべて');
  });

  it('reads a group I verb ending in る as group II', () => {
    expect(wrongAnswers('かえります', 1, 'te')[0]).toBe('かえて');
  });

  it('offers the rule that an exception breaks', () => {
    const wrong = wrongAnswers('いきます', 1, 'te', {
      te: 'いって',
      ta: 'いった',
    });
    expect(wrong).toContain('いいて');
    expect(wrong).not.toContain('いって');
  });

  it('has three answers for every form of group III', () => {
    for (const form of ['dict', 'te', 'ta', 'nai'] as const) {
      const right = conjugate('します', 3)![form];
      const wrong = wrongAnswers('します', 3, form);
      expect(wrong).toHaveLength(3);
      expect(wrong).not.toContain(right);
    }
  });
});
