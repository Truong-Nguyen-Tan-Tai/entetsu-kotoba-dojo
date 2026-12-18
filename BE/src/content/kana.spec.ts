import { describe, expect, it } from 'vitest';
import { hasKanji, isKanaText, kanaOfMarkup, romajiOf } from './kana.js';

describe('kana helpers', () => {
  it('accepts kana, long marks, wave dashes and spaces', () => {
    for (const ok of [
      'かいしゃ',
      'コーヒー',
      '～さん',
      'これは ほん です。',
      'じゅうよっか',
    ])
      expect(isKanaText(ok), ok).toBe(true);
  });

  it('refuses kanji, Latin letters, digits and punctuation alone', () => {
    for (const bad of ['会社', 'かいsha', 'k', '1にち', '。', 'ー', ''])
      expect(isKanaText(bad), bad).toBe(false);
  });

  it('turns kana into romaji', () => {
    expect(romajiOf('かいしゃ')).toBe('kaisha');
    expect(romajiOf('コーヒー')).toBe('koohii');
    expect(romajiOf('きって')).toBe('kitte');
  });

  it('reads a furigana markup', () => {
    expect(kanaOfMarkup('{私|わたし}たち')).toBe('わたしたち');
    expect(hasKanji('{私|わたし}')).toBe(true);
    expect(hasKanji('あなた')).toBe(false);
  });
});
