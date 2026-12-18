import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sign-up and sign-in (phase 1b, docs/spec/01-data-model.md, "Nhóm 2: Người dùng"):
 * employees, welcome_messages, users, user_settings, auth_sessions.
 * Index and key names are the ones TypeORM derives from the entities, so
 * `migration:generate` finds nothing to change afterwards.
 */
export class AuthTables1797490000000 implements MigrationInterface {
  name = 'AuthTables1797490000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`employees\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`full_name\` varchar(100) NOT NULL, \`name_key\` varchar(100) NOT NULL, \`greeting_name\` varchar(50) NOT NULL, \`level\` varchar(16) NOT NULL, \`welcome_message\` varchar(500) NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_d9993ddf62f1d0afbd60cc7e66\` (\`name_key\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`welcome_messages\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`level\` varchar(16) NOT NULL, \`message\` varchar(500) NOT NULL, \`is_active\` tinyint NOT NULL DEFAULT 1, INDEX \`IDX_4e75aa6f0fef576451c2667b5d\` (\`level\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`users\` (\`id\` int UNSIGNED NOT NULL AUTO_INCREMENT, \`employee_id\` int UNSIGNED NOT NULL, \`username\` varchar(32) NOT NULL, \`password_hash\` varchar(255) NOT NULL, \`nickname\` varchar(50) NULL, \`leaderboard_name\` enum ('full_name', 'nickname', 'hidden') NOT NULL DEFAULT 'full_name', \`role\` enum ('learner', 'admin') NOT NULL DEFAULT 'learner', \`local_imported_at\` datetime NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`last_login_at\` datetime NULL, UNIQUE INDEX \`IDX_9760615d88ed518196bb79ea03\` (\`employee_id\`), UNIQUE INDEX \`IDX_fe0bb3f6520ee0469504521e71\` (\`username\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`user_settings\` (\`user_id\` int UNSIGNED NOT NULL, \`time_limit_sec\` tinyint UNSIGNED NOT NULL DEFAULT 0, \`last_section\` varchar(16) NULL, \`last_lesson_id\` int UNSIGNED NULL, \`door_animation\` tinyint NOT NULL DEFAULT 1, \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`user_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`auth_sessions\` (\`id\` char(64) NOT NULL, \`user_id\` int UNSIGNED NOT NULL, \`created_at\` datetime NOT NULL, \`last_active_at\` datetime NOT NULL, \`expires_at\` datetime NOT NULL, \`user_agent\` varchar(255) NULL, INDEX \`IDX_50ccaa6440288a06f0ba693ccc\` (\`user_id\`), INDEX \`IDX_a4a11809dcf8cdd5fcceec774e\` (\`expires_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD CONSTRAINT \`FK_9760615d88ed518196bb79ea03d\` FOREIGN KEY (\`employee_id\`) REFERENCES \`employees\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_settings\` ADD CONSTRAINT \`FK_4ed056b9344e6f7d8d46ec4b302\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_settings\` ADD CONSTRAINT \`FK_1e43747a5c2cf5c06f6590af22d\` FOREIGN KEY (\`last_lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`auth_sessions\` ADD CONSTRAINT \`FK_50ccaa6440288a06f0ba693ccc6\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`auth_sessions\` DROP FOREIGN KEY \`FK_50ccaa6440288a06f0ba693ccc6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_settings\` DROP FOREIGN KEY \`FK_1e43747a5c2cf5c06f6590af22d\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_settings\` DROP FOREIGN KEY \`FK_4ed056b9344e6f7d8d46ec4b302\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_9760615d88ed518196bb79ea03d\``,
    );
    await queryRunner.query(`DROP TABLE \`auth_sessions\``);
    await queryRunner.query(`DROP TABLE \`user_settings\``);
    await queryRunner.query(`DROP TABLE \`users\``);
    await queryRunner.query(`DROP TABLE \`welcome_messages\``);
    await queryRunner.query(`DROP TABLE \`employees\``);
  }
}
