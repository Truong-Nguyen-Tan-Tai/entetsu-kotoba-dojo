import { describe, expect, it } from 'vitest';
import { assemble } from './drills.service.js';

describe('assemble', () => {
  const verbs = [
    {
      masu: '{行|い}きます',
      kana: 'いきます',
      meaning: 'đi',
      verb_group: 1,
      dict: 'いく',
      te: 'いって',
      ta: 'いった',
      nai: 'いかない',
    },
  ];
  const sets = [
    {
      id: 1,
      kind: 'form' as const,
      form: 'te' as const,
      lesson_no: null,
      structure: '〜てください',
      meaning: 'Hãy làm',
    },
    {
      id: 2,
      kind: 'form' as const,
      form: 'te' as const,
      lesson_no: null,
      structure: '〜ています',
      meaning: 'Đang làm',
    },
    {
      id: 3,
      kind: 'lesson' as const,
      form: null,
      lesson_no: 1,
      structure: 'N1 は N2 です',
      meaning: null,
    },
  ];
  const sentences = [
    {
      set_id: 1,
      jp: 'ちょっと まって ください',
      kana: 'ちょっと まって ください',
      vi: 'Xin chờ',
      alts: '[]',
    },
    {
      set_id: 3,
      jp: 'わたし は がくせい です',
      kana: 'わたし は がくせい です',
      vi: 'Tôi là sinh viên',
      alts: [],
    },
  ];
  const out = assemble(verbs, sets, sentences);

  it('groups patterns by form and sentences by lesson', () => {
    expect(out.forms).toEqual([
      {
        form: 'te',
        patterns: [
          {
            structure: '〜てください',
            meaning: 'Hãy làm',
            sentences: [
              {
                jp: 'ちょっと まって ください',
                kana: 'ちょっと まって ください',
                vi: 'Xin chờ',
                alts: [],
              },
            ],
          },
          { structure: '〜ています', meaning: 'Đang làm', sentences: [] },
        ],
      },
    ]);
    expect(out.lessons).toEqual([
      {
        no: 1,
        grammar: 'N1 は N2 です',
        sentences: [
          expect.objectContaining({ kana: 'わたし は がくせい です' }),
        ],
      },
    ]);
  });

  it('gives each verb three wrong answers per form, the broken rule among them', () => {
    const [v] = out.verbs;
    expect(v.group).toBe(1);
    expect(v.exceptions).toEqual(['te', 'ta']);
    expect(v.wrong.te).toHaveLength(3);
    expect(v.wrong.te).toContain('いいて');
    expect(v.wrong.te).not.toContain('いって');
  });
});
