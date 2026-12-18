import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * The owner's reference word list (docs/spec/07-content-editor.md, 7a+), filled by
 * `npm run vocab:import`. Also drops the JMdict tables of an earlier 7a+ draft, where they
 * were created. `kana` is compared byte for byte (utf8mb4_bin): the default collation
 * treats は, ば and ぱ, and hiragana and katakana, as equal. `meaning_key` is the meaning
 * without tone marks, for searching `cong ty`.
 */
export class RefWords1797540000000 implements MigrationInterface {
  name = 'RefWords1797540000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS `dict_readings`');
    await queryRunner.query('DROP TABLE IF EXISTS `dict_entries`');
    await queryRunner.query('DROP TABLE IF EXISTS `dict_info`');
    await queryRunner.query(
      'CREATE TABLE `ref_words` (`id` int UNSIGNED NOT NULL AUTO_INCREMENT, `level` varchar(5) NOT NULL, `topic` varchar(100) NOT NULL, `meaning` varchar(200) NOT NULL, `meaning_key` varchar(200) NOT NULL, `kana` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, `romaji` varchar(100) NOT NULL, INDEX `IDX_ref_words_kana` (`kana`), PRIMARY KEY (`id`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `ref_words`');
  }
}
