import { ApiProperty } from '@nestjs/swagger';

// Response shapes, for the OpenAPI document. Request bodies are validated by the zod schemas in auth.schemas.ts.

export class CheckNameRequestDto {
  @ApiProperty({ example: 'nguyen tan tai', maxLength: 100 })
  fullName: string;
}

export class RegisterRequestDto {
  @ApiProperty({ example: 'nguyen tan tai', maxLength: 100 })
  fullName: string;

  @ApiProperty({ example: 'tai.nguyen', pattern: '^[a-z0-9._-]{3,32}$' })
  username: string;

  @ApiProperty({ example: 'matkhau123', minLength: 8, maxLength: 128 })
  password: string;

  @ApiProperty({ required: false, example: 'Tài', maxLength: 50 })
  nickname?: string;
}

export class LoginRequestDto {
  @ApiProperty({ example: 'tai.nguyen' })
  username: string;

  @ApiProperty({ example: 'matkhau123' })
  password: string;
}

export class CheckNameResponseDto {
  @ApiProperty({ example: 'anh Tài' })
  greetingName: string;

  @ApiProperty({ example: 'Nguyễn Tấn Tài' })
  fullName: string;

  @ApiProperty({
    example: 'N5',
    description: 'JLPT level; picks the belt shown at step 2',
  })
  level: string;
}

export class AuthUserDto {
  @ApiProperty({ example: 7 })
  id: number;

  @ApiProperty({ example: 'tai.nguyen' })
  username: string;

  @ApiProperty({ example: 'Nguyễn Tấn Tài' })
  fullName: string;

  @ApiProperty({
    example: 'anh Tài',
    description: 'How greetings address the user.',
  })
  greetingName: string;

  @ApiProperty({ type: String, nullable: true, example: 'Tài' })
  nickname: string | null;

  @ApiProperty({ example: 'N5' })
  level: string;

  @ApiProperty({ enum: ['full_name', 'nickname', 'hidden'] })
  leaderboardName: string;

  @ApiProperty({ enum: ['learner', 'admin'] })
  role: string;

  @ApiProperty({
    description:
      'May use the content editor: an admin, or anyone while CONTENT_EDIT_OPEN=1.',
  })
  canEdit: boolean;

  @ApiProperty({
    description: 'Old localStorage progress already imported (phase 1c).',
  })
  localImported: boolean;
}

export class AuthResponseDto {
  @ApiProperty({ type: AuthUserDto })
  user: AuthUserDto;
}

export class RegisterResponseDto extends AuthResponseDto {
  @ApiProperty({ example: 'Chào anh Tài! Cùng chinh phục N5 nào 🎉' })
  welcomeMessage: string;
}
