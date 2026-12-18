import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sentence patterns of a lesson and their examples (docs/spec/07-content-editor.md, 7c,
 * "Dữ liệu"). Verb forms come in a later migration (7c-2).
 */
export class Patterns1797550000000 implements MigrationInterface {
  name = 'Patterns1797550000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'CREATE TABLE `patterns` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `lesson_id` int UNSIGNED NOT NULL, `position` smallint UNSIGNED NOT NULL, `structure` varchar(200) NOT NULL, `meaning` varchar(1000) NOT NULL, `note` varchar(500) NULL, `is_active` tinyint NOT NULL DEFAULT 1, `updated_at` datetime NULL, `updated_by` int UNSIGNED NULL, UNIQUE INDEX `IDX_patterns_lesson_position` (`lesson_id`, `position`), PRIMARY KEY (`id`)) ENGINE=InnoDB',
    );
    await queryRunner.query(
      'CREATE TABLE `pattern_examples` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `pattern_id` int UNSIGNED NOT NULL, `position` smallint UNSIGNED NOT NULL, `jp` varchar(300) NOT NULL, `romaji` varchar(300) NOT NULL, `vi` varchar(300) NOT NULL, PRIMARY KEY (`id`)) ENGINE=InnoDB',
    );
    await queryRunner.query(
      'ALTER TABLE `patterns` ADD CONSTRAINT `FK_patterns_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON DELETE NO ACTION ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE `patterns` ADD CONSTRAINT `FK_patterns_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION',
    );
    await queryRunner.query(
      'ALTER TABLE `pattern_examples` ADD CONSTRAINT `FK_pattern_examples_pattern` FOREIGN KEY (`pattern_id`) REFERENCES `patterns`(`id`) ON DELETE CASCADE ON UPDATE NO ACTION',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `pattern_examples` DROP FOREIGN KEY `FK_pattern_examples_pattern`',
    );
    await queryRunner.query(
      'ALTER TABLE `patterns` DROP FOREIGN KEY `FK_patterns_updated_by`',
    );
    await queryRunner.query(
      'ALTER TABLE `patterns` DROP FOREIGN KEY `FK_patterns_lesson`',
    );
    await queryRunner.query('DROP TABLE `pattern_examples`');
    await queryRunner.query('DROP TABLE `patterns`');
  }
}
