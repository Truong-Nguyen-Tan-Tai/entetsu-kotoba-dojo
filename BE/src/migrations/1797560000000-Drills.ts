import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * The "Chia động từ" and "Ghép câu" drills (docs/spec/07-content-editor.md, "7c-2, 7c-3"),
 * filled only by `npm run drill:import` from the files in `dictionary/`, which replaces them all.
 * Kana columns compare byte for byte (utf8mb4_bin), as in `ref_words`.
 */
export class Drills1797560000000 implements MigrationInterface {
  name = 'Drills1797560000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'CREATE TABLE `drill_verbs` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `masu` varchar(100) NOT NULL, `kana` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, `meaning` varchar(200) NOT NULL, `verb_group` tinyint UNSIGNED NOT NULL, `dict` varchar(100) NOT NULL, `te` varchar(100) NOT NULL, `ta` varchar(100) NOT NULL, `nai` varchar(100) NOT NULL, UNIQUE INDEX `IDX_drill_verbs_kana` (`kana`), PRIMARY KEY (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
    );
    await queryRunner.query(
      "CREATE TABLE `drill_sets` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `kind` enum ('form', 'lesson') NOT NULL, `form` enum ('masu', 'te', 'nai', 'ta', 'dict') NULL, `lesson_no` smallint UNSIGNED NULL, `position` smallint UNSIGNED NOT NULL, `structure` varchar(500) NOT NULL, `meaning` varchar(1000) NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
    );
    await queryRunner.query(
      'CREATE TABLE `drill_sentences` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `set_id` int UNSIGNED NOT NULL, `position` smallint UNSIGNED NOT NULL, `jp` varchar(300) NOT NULL, `kana` varchar(300) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, `vi` varchar(300) NOT NULL, `alts` json NOT NULL, INDEX `IDX_drill_sentences_set` (`set_id`, `position`), PRIMARY KEY (`id`), CONSTRAINT `FK_drill_sentences_set` FOREIGN KEY (`set_id`) REFERENCES `drill_sets` (`id`) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `drill_sentences`');
    await queryRunner.query('DROP TABLE `drill_sets`');
    await queryRunner.query('DROP TABLE `drill_verbs`');
  }
}
