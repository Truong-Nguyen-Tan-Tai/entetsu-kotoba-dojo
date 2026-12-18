import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Editing content in the app, phase 7a (docs/spec/07-content-editor.md, "Dữ liệu"):
 * lessons get a kind (textbook lesson or topic) and a status (draft or published);
 * words get a note, an irregular-reading flag, is_active (hide instead of delete)
 * and who changed them last. Existing rows stay published and active.
 */
export class ContentEditor1797520000000 implements MigrationInterface {
  name = 'ContentEditor1797520000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      "ALTER TABLE `lessons` ADD `kind` enum ('lesson', 'topic') NOT NULL DEFAULT 'lesson', ADD `status` enum ('draft', 'published') NOT NULL DEFAULT 'published'",
    );
    await queryRunner.query(
      'ALTER TABLE `words` ADD `note` varchar(200) NULL, ADD `irregular` tinyint NOT NULL DEFAULT 0, ADD `is_active` tinyint NOT NULL DEFAULT 1, ADD `updated_at` datetime NULL, ADD `updated_by` int UNSIGNED NULL',
    );
    await queryRunner.query(
      'ALTER TABLE `words` ADD CONSTRAINT `FK_3f407b186d8a9191d03b7923769` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE NO ACTION',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `words` DROP FOREIGN KEY `FK_3f407b186d8a9191d03b7923769`',
    );
    await queryRunner.query(
      'ALTER TABLE `words` DROP COLUMN `updated_by`, DROP COLUMN `updated_at`, DROP COLUMN `is_active`, DROP COLUMN `irregular`, DROP COLUMN `note`',
    );
    await queryRunner.query(
      'ALTER TABLE `lessons` DROP COLUMN `status`, DROP COLUMN `kind`',
    );
  }
}
