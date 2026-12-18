import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Usernames may be up to 50 characters, with no format rule (docs/spec/02-api.md, register). */
export class UsernameLength1797510000000 implements MigrationInterface {
  name = 'UsernameLength1797510000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `users` MODIFY `username` varchar(50) NOT NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // Fails if a username is now longer than 32 characters: shorten those first.
    await queryRunner.query(
      'ALTER TABLE `users` MODIFY `username` varchar(32) NOT NULL',
    );
  }
}
