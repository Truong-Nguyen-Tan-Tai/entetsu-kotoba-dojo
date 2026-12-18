import { nameKey } from './name-key.js';

describe('nameKey', () => {
  it.each([
    'Nguyễn Tấn Tài',
    'nguyen tan tai',
    'NGUYEN  TAN TAI',
    '  Nguyễn   Tấn Tài ',
    'NGUYỄN TẤN TÀI',
  ])('matches %j to the same key', (name) => {
    expect(nameKey(name)).toBe('nguyen tan tai');
  });

  it('turns đ and Đ into d', () => {
    expect(nameKey('Đặng Đức Độ')).toBe('dang duc do');
  });

  it('removes marks typed as separate combining characters', () => {
    expect(nameKey('Nguyễn')).toBe('nguyen');
  });

  it('keeps Japanese names as written, voiced marks included', () => {
    expect(nameKey('タナカ　ダイスケ')).toBe('タナカ ダイスケ');
    expect(nameKey('ﾀﾞｲｽｹ')).toBe('ダイスケ');
  });
});
