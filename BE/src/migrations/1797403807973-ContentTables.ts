import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replaces minna_lessons / minna_words with courses / lessons / lesson_groups / words
 * (docs/spec/01-data-model.md). Existing rows are copied into the `ja-vi` course and
 * word ids are kept, because saved progress is keyed by them.
 */
export class ContentTables1797403807973 implements MigrationInterface {
  name = 'ContentTables1797403807973';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`words\` (\`id\` int UNSIGNED NOT NULL, \`lesson_id\` int UNSIGNED NOT NULL, \`group_id\` int UNSIGNED NOT NULL, \`position\` smallint UNSIGNED NOT NULL, \`markup\` varchar(255) NOT NULL, \`romaji\` varchar(255) NULL, \`meaning\` varchar(500) NOT NULL, \`audio_url\` varchar(500) NULL, UNIQUE INDEX \`IDX_8f81c836df417233a30ed2dc49\` (\`lesson_id\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`lesson_groups\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`lesson_id\` int UNSIGNED NOT NULL, \`position\` tinyint UNSIGNED NOT NULL, \`name\` varchar(200) NOT NULL, UNIQUE INDEX \`IDX_136f772731bdf45cf10b7bac36\` (\`lesson_id\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`lessons\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`course_id\` smallint UNSIGNED NOT NULL, \`no\` smallint UNSIGNED NOT NULL, \`title\` varchar(200) NOT NULL, UNIQUE INDEX \`IDX_63843486c38503e0673c8b0ba4\` (\`course_id\`, \`no\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`courses\` (\`id\` smallint UNSIGNED NOT NULL AUTO_INCREMENT, \`code\` varchar(16) NOT NULL, \`name\` varchar(100) NOT NULL, \`target_lang\` char(2) NOT NULL, \`ui_lang\` char(2) NOT NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, UNIQUE INDEX \`IDX_86b3589486bac01d2903e22471\` (\`code\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`words\` ADD CONSTRAINT \`FK_6c2698363f427bcc5e7a47c24a8\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`words\` ADD CONSTRAINT \`FK_fa16dd5832f32c3c71f161b1d6e\` FOREIGN KEY (\`group_id\`) REFERENCES \`lesson_groups\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_groups\` ADD CONSTRAINT \`FK_ffda760749ef88634d46ab0e738\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD CONSTRAINT \`FK_3c4e299cf8ed04093935e2e22fe\` FOREIGN KEY (\`course_id\`) REFERENCES \`courses\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // The only course so far. `npm run seed` inserts it too, if this migration ran on an empty database.
    await queryRunner.query(
      `INSERT INTO \`courses\` (\`code\`, \`name\`, \`target_lang\`, \`ui_lang\`) VALUES ('ja-vi', 'Tiếng Nhật', 'ja', 'vi')`,
    );
    const [{ id: courseId }] = (await queryRunner.query(
      `SELECT \`id\` FROM \`courses\` WHERE \`code\` = 'ja-vi'`,
    )) as { id: number }[];

    // Copy the old content.
    await queryRunner.query(
      `INSERT INTO \`lessons\` (\`course_id\`, \`no\`, \`title\`) SELECT ?, \`no\`, \`title\` FROM \`minna_lessons\` ORDER BY \`no\``,
      [courseId],
    );
    // Group names were a JSON array in minna_lessons.groups; JSON_TABLE is missing from older MariaDB, so split them here.
    const oldLessons = (await queryRunner.query(
      `SELECT l.\`id\`, m.\`groups\` FROM \`minna_lessons\` m JOIN \`lessons\` l ON l.\`course_id\` = ? AND l.\`no\` = m.\`no\``,
      [courseId],
    )) as { id: number; groups: string }[];
    for (const lesson of oldLessons) {
      const names = JSON.parse(lesson.groups) as string[];
      for (const [position, name] of names.entries()) {
        await queryRunner.query(
          `INSERT INTO \`lesson_groups\` (\`lesson_id\`, \`position\`, \`name\`) VALUES (?, ?, ?)`,
          [lesson.id, position, name],
        );
      }
    }
    await queryRunner.query(
      `INSERT INTO \`words\` (\`id\`, \`lesson_id\`, \`group_id\`, \`position\`, \`markup\`, \`romaji\`, \`meaning\`)
       SELECT w.\`id\`, l.\`id\`, g.\`id\`, w.\`position\`, w.\`markup\`, w.\`romaji\`, w.\`meaning\`
       FROM \`minna_words\` w
       JOIN \`lessons\` l ON l.\`course_id\` = ? AND l.\`no\` = w.\`lessonNo\`
       JOIN \`lesson_groups\` g ON g.\`lesson_id\` = l.\`id\` AND g.\`position\` = w.\`groupIndex\``,
      [courseId],
    );

    await queryRunner.query(
      `ALTER TABLE \`minna_words\` DROP FOREIGN KEY \`FK_483723e0f5af782a76e6d086061\``,
    );
    await queryRunner.query(`DROP TABLE \`minna_words\``);
    await queryRunner.query(`DROP TABLE \`minna_lessons\``);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Recreate the old tables (as in CreateMinna1797300025373) and copy the ja-vi course back.
    await queryRunner.query(
      `CREATE TABLE \`minna_words\` (\`id\` int UNSIGNED NOT NULL, \`lessonNo\` smallint UNSIGNED NOT NULL, \`position\` smallint UNSIGNED NOT NULL, \`markup\` varchar(255) NOT NULL, \`romaji\` varchar(255) NOT NULL, \`meaning\` varchar(500) NOT NULL, \`groupIndex\` tinyint UNSIGNED NOT NULL, UNIQUE INDEX \`IDX_7fe4ef9b01acb6439de219c0a3\` (\`lessonNo\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`minna_lessons\` (\`no\` smallint UNSIGNED NOT NULL, \`title\` varchar(200) NOT NULL, \`groups\` text NOT NULL, PRIMARY KEY (\`no\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`minna_words\` ADD CONSTRAINT \`FK_483723e0f5af782a76e6d086061\` FOREIGN KEY (\`lessonNo\`) REFERENCES \`minna_lessons\`(\`no\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    const lessons = (await queryRunner.query(
      `SELECT l.\`id\`, l.\`no\`, l.\`title\` FROM \`lessons\` l JOIN \`courses\` c ON c.\`id\` = l.\`course_id\` WHERE c.\`code\` = 'ja-vi' ORDER BY l.\`no\``,
    )) as { id: number; no: number; title: string }[];
    for (const lesson of lessons) {
      const groups = (await queryRunner.query(
        `SELECT \`name\` FROM \`lesson_groups\` WHERE \`lesson_id\` = ? ORDER BY \`position\``,
        [lesson.id],
      )) as { name: string }[];
      await queryRunner.query(
        `INSERT INTO \`minna_lessons\` (\`no\`, \`title\`, \`groups\`) VALUES (?, ?, ?)`,
        [lesson.no, lesson.title, JSON.stringify(groups.map((g) => g.name))],
      );
    }
    await queryRunner.query(
      `INSERT INTO \`minna_words\` (\`id\`, \`lessonNo\`, \`position\`, \`markup\`, \`romaji\`, \`meaning\`, \`groupIndex\`)
       SELECT w.\`id\`, l.\`no\`, w.\`position\`, w.\`markup\`, COALESCE(w.\`romaji\`, ''), w.\`meaning\`, g.\`position\`
       FROM \`words\` w
       JOIN \`lessons\` l ON l.\`id\` = w.\`lesson_id\`
       JOIN \`courses\` c ON c.\`id\` = l.\`course_id\` AND c.\`code\` = 'ja-vi'
       JOIN \`lesson_groups\` g ON g.\`id\` = w.\`group_id\``,
    );

    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP FOREIGN KEY \`FK_3c4e299cf8ed04093935e2e22fe\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_groups\` DROP FOREIGN KEY \`FK_ffda760749ef88634d46ab0e738\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`words\` DROP FOREIGN KEY \`FK_fa16dd5832f32c3c71f161b1d6e\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`words\` DROP FOREIGN KEY \`FK_6c2698363f427bcc5e7a47c24a8\``,
    );
    await queryRunner.query(`DROP TABLE \`courses\``);
    await queryRunner.query(`DROP TABLE \`lessons\``);
    await queryRunner.query(`DROP TABLE \`lesson_groups\``);
    await queryRunner.query(`DROP TABLE \`words\``);
  }
}
