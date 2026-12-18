import { HttpStatus, Injectable } from '@nestjs/common';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { type DataSource, In, type Repository } from 'typeorm';
import { ApiException } from '../common/api-exception.js';
import { publicLearning } from '../config/flags.js';
import { Employee } from '../users/employee.entity.js';
import { nameKey } from '../users/name-key.js';
import { UserSettings } from '../users/user-settings.entity.js';
import { User } from '../users/user.entity.js';
import { WelcomeMessage } from '../users/welcome-message.entity.js';
import type { CheckNameResponseDto } from './auth.dto.js';
import type { Login, Register } from './auth.schemas.js';
import { type AuthUser, toAuthUser } from './auth-user.js';

/** Sign-up and sign-in (docs/spec/03-flows.md, sections 1 and 2). */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(WelcomeMessage)
    private readonly welcomes: Repository<WelcomeMessage>,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly passwordHasher: PasswordHasher,
    private readonly signInService: SignInService,
  ) {}

  /** Step 1 of sign-up: is this name on the list, and still free? Creates nothing. */
  async checkName(fullName: string): Promise<CheckNameResponseDto> {
    refuseWhileClosed();
    const employee = await this.findFreeEmployee(fullName);
    return {
      greetingName: employee.greetingName,
      fullName: employee.fullName,
      level: employee.level,
    };
  }

  /** Step 2: creates the account and signs it in (sets the cookie). Checks the name again. */
  async register(
    body: Register,
  ): Promise<{ user: AuthUser; welcomeMessage: string }> {
    refuseWhileClosed();
    const employee = await this.findFreeEmployee(body.fullName);
    const passwordHash = await this.passwordHasher.hash(body.password);

    const user = await this.dataSource
      .transaction(async (manager) => {
        const user = await manager.save(
          manager.create(User, {
            employeeId: employee.id,
            username: body.username,
            passwordHash,
            nickname: body.nickname ?? null,
            lastLoginAt: new Date(),
          }),
        );
        await manager.insert(UserSettings, { userId: user.id });
        return user;
      })
      .catch((error: unknown) => {
        // Two sign-ups at once: the unique keys stop the second one.
        throw duplicateError(error) ?? error;
      });

    await this.signInService.signIn(String(user.id), { method: 'password' });
    const created = await this.users.findOneByOrFail({ id: user.id });
    return {
      user: toAuthUser(created, employee),
      welcomeMessage: await this.welcomeMessage(employee),
    };
  }

  /** Signs in and sets the cookie. Any failure is the same 401, and takes as long. */
  async login(body: Login): Promise<AuthUser> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .innerJoinAndSelect('user.employee', 'employee')
      .where('user.username = :username', { username: body.username })
      .getOne();
    // No such user: verify() checks a dummy hash, so the timing does not show which usernames exist.
    const valid = await this.passwordHasher.verify(
      body.password,
      user?.passwordHash,
    );
    // While learning is public only admins sign in (spec 08, K2); others get the same 401.
    const allowed = !publicLearning() || user?.role === 'admin';
    if (!valid || !user || !user.employee.isActive || !allowed) {
      throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        'INVALID_CREDENTIALS',
        'Sai username hoặc mật khẩu',
      );
    }

    const changes: Partial<User> = { lastLoginAt: new Date() };
    if (this.passwordHasher.needsRehash(user.passwordHash)) {
      changes.passwordHash = await this.passwordHasher.hash(body.password);
    }
    await this.users.update({ id: user.id }, changes);
    await this.signInService.signIn(String(user.id), { method: 'password' });
    return toAuthUser(user, user.employee);
  }

  /** Ends this browser's session and clears the cookie. Nothing to end is fine too. */
  async logout(): Promise<void> {
    await this.signInService.signOut();
  }

  /**
   * The employee for a typed name, if active and without an account.
   * Inactive and unknown names get the same answer.
   */
  private async findFreeEmployee(fullName: string): Promise<Employee> {
    const employee = await this.employees.findOneBy({
      nameKey: nameKey(fullName),
      isActive: true,
    });
    if (!employee) {
      throw new ApiException(
        HttpStatus.NOT_FOUND,
        'EMPLOYEE_NOT_FOUND',
        'Không tìm thấy tên trong danh sách',
      );
    }
    if (await this.users.existsBy({ employeeId: employee.id })) {
      throw employeeTaken();
    }
    return employee;
  }

  /**
   * The person's own message, else a random active one for their level, else one for `*`;
   * `{name}` becomes their greeting name (docs/spec/03-flows.md, "Chọn lời chúc").
   */
  private async welcomeMessage(employee: Employee): Promise<string> {
    let template = employee.welcomeMessage;
    if (!template) {
      const candidates = await this.welcomes.findBy({
        level: In([employee.level, '*']),
        isActive: true,
      });
      const own = candidates.filter((m) => m.level === employee.level);
      const pool = own.length ? own : candidates;
      template =
        pool[Math.floor(Math.random() * pool.length)]?.message ??
        'Chào {name}!';
    }
    return template.replaceAll('{name}', employee.greetingName);
  }
}

/** Sign-up is closed while learning is public (docs/spec/08-public-learning.md, K2). */
function refuseWhileClosed(): void {
  if (publicLearning()) {
    throw new ApiException(
      HttpStatus.FORBIDDEN,
      'REGISTER_CLOSED',
      'Hiện không mở đăng ký',
    );
  }
}

function employeeTaken(): ApiException {
  return new ApiException(
    HttpStatus.CONFLICT,
    'EMPLOYEE_ALREADY_REGISTERED',
    'Người này đã có tài khoản',
  );
}

/** Maps a unique-key violation on `users` to its 409, by the index it hit. */
function duplicateError(error: unknown): ApiException | undefined {
  const { code, message } = (error ?? {}) as {
    code?: string;
    message?: string;
  };
  if (code !== 'ER_DUP_ENTRY') return undefined;
  if (message?.includes('IDX_9760615d88ed518196bb79ea03')) {
    return employeeTaken();
  }
  return new ApiException(
    HttpStatus.CONFLICT,
    'USERNAME_TAKEN',
    'Username đã có người dùng',
  );
}
