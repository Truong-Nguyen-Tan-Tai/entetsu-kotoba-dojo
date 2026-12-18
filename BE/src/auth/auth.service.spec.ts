import { Test } from '@nestjs/testing';
import { PasswordHasher, SignInService } from '@nestjs/authentication';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../common/api-exception.js';
import { Employee } from '../users/employee.entity.js';
import { User } from '../users/user.entity.js';
import { WelcomeMessage } from '../users/welcome-message.entity.js';
import { AuthService } from './auth.service.js';

const tai = {
  id: 3,
  fullName: 'Nguyễn Tấn Tài',
  nameKey: 'nguyen tan tai',
  greetingName: 'anh Tài',
  level: 'N5',
  welcomeMessage: null,
  isActive: true,
} as Employee;

const account = {
  id: 7,
  employeeId: 3,
  username: 'tai.nguyen',
  nickname: null,
  leaderboardName: 'full_name',
  role: 'learner',
  localImportedAt: null,
} as User;

async function code(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(ApiException);
  return (error as ApiException).code;
}

describe('AuthService', () => {
  const employees = { findOneBy: vi.fn() };
  const queryBuilder = {
    addSelect: vi.fn().mockReturnThis(),
    innerJoinAndSelect: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    getOne: vi.fn(),
  };
  const users = {
    existsBy: vi.fn(),
    findOneByOrFail: vi.fn(),
    update: vi.fn(),
    createQueryBuilder: vi.fn(() => queryBuilder),
  };
  const welcomes = { findBy: vi.fn() };
  const manager = {
    create: vi.fn((_entity: unknown, values: object) => values),
    save: vi.fn(),
    insert: vi.fn(),
  };
  const dataSource = {
    transaction: vi.fn((work: (m: typeof manager) => unknown) => work(manager)),
  };
  const signInService = { signIn: vi.fn(), signOut: vi.fn() };
  const hasher = new PasswordHasher({ logN: 10 });
  let service: AuthService;

  beforeEach(async () => {
    vi.clearAllMocks();
    employees.findOneBy.mockResolvedValue(tai);
    users.existsBy.mockResolvedValue(false);
    users.findOneByOrFail.mockResolvedValue(account);
    welcomes.findBy.mockResolvedValue([]);
    manager.save.mockResolvedValue(account);
    const app = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Employee), useValue: employees },
        { provide: getRepositoryToken(User), useValue: users },
        { provide: getRepositoryToken(WelcomeMessage), useValue: welcomes },
        { provide: getDataSourceToken(), useValue: dataSource },
        { provide: PasswordHasher, useValue: hasher },
        { provide: SignInService, useValue: signInService },
      ],
    }).compile();
    service = app.get(AuthService);
  });

  describe('checkName', () => {
    it('finds the active employee by the normalized name', async () => {
      await expect(service.checkName('  NGUYEN tan  tài ')).resolves.toEqual({
        greetingName: 'anh Tài',
        fullName: 'Nguyễn Tấn Tài',
        level: 'N5',
      });
      expect(employees.findOneBy).toHaveBeenCalledWith({
        nameKey: 'nguyen tan tai',
        isActive: true,
      });
    });

    it('answers EMPLOYEE_NOT_FOUND for an unknown or inactive name', async () => {
      employees.findOneBy.mockResolvedValue(null);
      expect(await code(service.checkName('ai do'))).toBe('EMPLOYEE_NOT_FOUND');
    });

    it('answers EMPLOYEE_ALREADY_REGISTERED when the person has an account', async () => {
      users.existsBy.mockResolvedValue(true);
      expect(await code(service.checkName('nguyen tan tai'))).toBe(
        'EMPLOYEE_ALREADY_REGISTERED',
      );
    });
  });

  describe('register', () => {
    const body = {
      fullName: 'nguyen tan tai',
      username: 'tai.nguyen',
      password: 'matkhau123',
    };

    it('creates the user and settings, signs in, and greets with a message for the level', async () => {
      welcomes.findBy.mockResolvedValue([
        { level: '*', message: 'Xin chào {name}' },
        { level: 'N5', message: 'Chào {name}! Cùng chinh phục N5 nào' },
      ]);
      const result = await service.register(body);

      const saved = manager.save.mock.calls[0][0] as Partial<User>;
      expect(saved).toMatchObject({
        employeeId: 3,
        username: 'tai.nguyen',
        nickname: null,
      });
      await expect(
        hasher.verify('matkhau123', saved.passwordHash),
      ).resolves.toBe(true);
      expect(manager.insert).toHaveBeenCalledWith(expect.anything(), {
        userId: 7,
      });
      expect(signInService.signIn).toHaveBeenCalledWith('7', {
        method: 'password',
      });
      expect(result.welcomeMessage).toBe(
        'Chào anh Tài! Cùng chinh phục N5 nào',
      );
      expect(result.user).toMatchObject({
        id: 7,
        fullName: 'Nguyễn Tấn Tài',
        level: 'N5',
        localImported: false,
      });
    });

    it("prefers the person's own message, then the `*` ones", async () => {
      employees.findOneBy.mockResolvedValue({
        ...tai,
        welcomeMessage: 'Riêng cho {name}',
      });
      expect((await service.register(body)).welcomeMessage).toBe(
        'Riêng cho anh Tài',
      );

      employees.findOneBy.mockResolvedValue(tai);
      welcomes.findBy.mockResolvedValue([
        { level: '*', message: 'Xin chào {name}' },
      ]);
      expect((await service.register(body)).welcomeMessage).toBe(
        'Xin chào anh Tài',
      );
    });

    it.each([
      ['users.IDX_fe0bb3f6520ee0469504521e71', 'USERNAME_TAKEN'],
      ['users.IDX_9760615d88ed518196bb79ea03', 'EMPLOYEE_ALREADY_REGISTERED'],
    ])('maps a duplicate key on %s to %s', async (index, expected) => {
      manager.save.mockRejectedValue(
        Object.assign(new Error(`Duplicate entry 'x' for key '${index}'`), {
          code: 'ER_DUP_ENTRY',
        }),
      );
      expect(await code(service.register(body))).toBe(expected);
      expect(signInService.signIn).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const withHash = async () => ({
      ...account,
      passwordHash: await hasher.hash('matkhau123'),
      employee: tai,
    });

    it('signs in with the right password', async () => {
      queryBuilder.getOne.mockResolvedValue(await withHash());
      const user = await service.login({
        username: 'tai.nguyen',
        password: 'matkhau123',
      });
      expect(user).toMatchObject({ id: 7, greetingName: 'anh Tài' });
      expect(signInService.signIn).toHaveBeenCalledWith('7', {
        method: 'password',
      });
      expect(users.update).toHaveBeenCalledWith(
        { id: 7 },
        { lastLoginAt: expect.any(Date) },
      );
    });

    it('answers INVALID_CREDENTIALS alike for a wrong password, an unknown user and an inactive employee', async () => {
      queryBuilder.getOne.mockResolvedValue(await withHash());
      expect(
        await code(service.login({ username: 'tai.nguyen', password: 'sai' })),
      ).toBe('INVALID_CREDENTIALS');

      queryBuilder.getOne.mockResolvedValue(null);
      expect(
        await code(service.login({ username: 'ai', password: 'matkhau123' })),
      ).toBe('INVALID_CREDENTIALS');

      queryBuilder.getOne.mockResolvedValue({
        ...(await withHash()),
        employee: { ...tai, isActive: false },
      });
      expect(
        await code(
          service.login({ username: 'tai.nguyen', password: 'matkhau123' }),
        ),
      ).toBe('INVALID_CREDENTIALS');
      expect(signInService.signIn).not.toHaveBeenCalled();
    });
  });
});
