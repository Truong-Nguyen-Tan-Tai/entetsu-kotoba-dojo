import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Lesson 3's ここ/そこ/あそこ/どこ and こちら/そちら/あちら/どちら had meanings too alike
 * ("chỗ này", "chỗ đó", "phía này"…). They now say where the place is, as lesson 2's
 * これ/それ/あれ already do: near the speaker, near the listener, far from both.
 * `npm run seed` never updates rows that exist, so the change is made here; seed/minna.json has the same text.
 */
const MEANINGS: [id: number, before: string, after: string][] = [
  [89, 'chỗ này, đây', 'chỗ này, đây (gần người nói)'],
  [90, 'chỗ đó, đó', 'chỗ đó, đó (gần người nghe)'],
  [91, 'chỗ kia, kia', 'chỗ kia, đằng kia (xa cả hai người)'],
  [92, 'chỗ nào, đâu', 'chỗ nào, ở đâu (câu hỏi)'],
  [
    93,
    'phía này (lịch sự của ここ)',
    'phía này (gần người nói; lịch sự của ここ)',
  ],
  [
    94,
    'phía đó (lịch sự của そこ)',
    'phía đó (gần người nghe; lịch sự của そこ)',
  ],
  [
    95,
    'phía kia (lịch sự của あそこ)',
    'phía kia (xa cả hai người; lịch sự của あそこ)',
  ],
  [96, 'phía nào (lịch sự của どこ)', 'phía nào (câu hỏi; lịch sự của どこ)'],
];

export class Lesson3Meanings1797500000000 implements MigrationInterface {
  name = 'Lesson3Meanings1797500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Only rows still holding the old text: an edit made in the database since is kept.
    for (const [id, before, after] of MEANINGS) {
      await queryRunner.query(
        'UPDATE `words` SET `meaning` = ? WHERE `id` = ? AND `meaning` = ?',
        [after, id, before],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const [id, before, after] of MEANINGS) {
      await queryRunner.query(
        'UPDATE `words` SET `meaning` = ? WHERE `id` = ? AND `meaning` = ?',
        [before, id, after],
      );
    }
  }
}
