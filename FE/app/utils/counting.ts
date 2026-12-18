/**
 * The "Số đếm" topic of the editor (docs/spec/07-content-editor.md, "2. Nhập số đếm").
 * Its groups and the meaning suggested for the next item of each.
 */
export const COUNTING_TITLE = 'Số đếm'
export const COUNTING_GROUPS = ['Thứ', 'Ngày', 'Tháng']

const WEEKDAYS = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật']

/** `Tháng` and `thang` compare equal: lower case, no tone marks, đ → d. */
function key(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * The meaning of the next item of a group: the first of its series not entered yet
 * (`thứ Hai`…`Chủ nhật`, `ngày 1`…`ngày 31`, `tháng 1`…`tháng 12`), or '' for other groups.
 */
export function suggestCountingMeaning(group: string, meanings: string[]): string {
  const have = new Set(meanings.map(key))
  const g = key(group)
  const series = g === 'thu' ? WEEKDAYS
    : g === 'ngay' ? Array.from({ length: 31 }, (_, i) => `ngày ${i + 1}`)
      : g === 'thang' ? Array.from({ length: 12 }, (_, i) => `tháng ${i + 1}`)
        : []
  return series.find(m => !have.has(key(m))) ?? ''
}
