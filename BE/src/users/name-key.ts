/**
 * The form names are matched in (docs/spec/01-data-model.md, `employees.name_key`):
 * NFKC, lower case, Vietnamese diacritics removed (`đ` → `d`), spaces collapsed.
 * `Nguyễn Tấn Tài`, `nguyen tan tai` and `NGUYEN  TAN TAI` all give `nguyen tan tai`.
 *
 * Only Latin letters lose their marks, so Japanese names keep their kana
 * (the voiced mark in `ダ` is not stripped).
 */
export function nameKey(name: string): string {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('đ', 'd')
    .normalize('NFD')
    .replace(/(?<=[a-z])\p{M}+/gu, '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim();
}
