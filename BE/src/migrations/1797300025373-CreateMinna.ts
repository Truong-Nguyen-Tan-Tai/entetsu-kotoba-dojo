import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMinna1797300025373 implements MigrationInterface {
  name = 'CreateMinna1797300025373';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`minna_words\` (\`id\` int UNSIGNED NOT NULL, \`lessonNo\` smallint UNSIGNED NOT NULL, \`position\` smallint UNSIGNED NOT NULL, \`markup\` varchar(255) NOT NULL, \`romaji\` varchar(255) NOT NULL, \`meaning\` varchar(500) NOT NULL, \`groupIndex\` tinyint UNSIGNED NOT NULL, UNIQUE INDEX \`IDX_7fe4ef9b01acb6439de219c0a3\` (\`lessonNo\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`minna_lessons\` (\`no\` smallint UNSIGNED NOT NULL, \`title\` varchar(200) NOT NULL, \`groups\` text NOT NULL, PRIMARY KEY (\`no\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`minna_words\` ADD CONSTRAINT \`FK_483723e0f5af782a76e6d086061\` FOREIGN KEY (\`lessonNo\`) REFERENCES \`minna_lessons\`(\`no\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`minna_words\` DROP FOREIGN KEY \`FK_483723e0f5af782a76e6d086061\``,
    );
    await queryRunner.query(`DROP TABLE \`minna_lessons\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_7fe4ef9b01acb6439de219c0a3\` ON \`minna_words\``,
    );
    await queryRunner.query(`DROP TABLE \`minna_words\``);
  }
}
