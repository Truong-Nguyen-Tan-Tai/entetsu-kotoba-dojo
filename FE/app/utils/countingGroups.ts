/** How the groups of the "Số đếm" topic look on its menu (docs/spec/05-ui.md, 5.3). Groups are matched by name. */
export type CountingArt = 'text' | 'calendar' | 'span' | 'clock' | 'minute' | 'hourglass' | 'things' | 'people' | 'order' | 'flat'
  | 'machine' | 'age' | 'book' | 'clothes' | 'floors' | 'small' | 'shoes' | 'house' | 'long' | 'drink' | 'animal' | 'other'

export interface CountingLook {
  art: CountingArt
  /** Text drawn in the picture. */
  label?: string
  /** The counter, in kana: 〜まい. */
  unit?: string
}

export const COUNTING_SECTIONS: { title: string, groups: Record<string, CountingLook> }[] = [
  {
    title: 'Con số',
    groups: {
      'Số 0–10': { art: 'text', label: '0–10' },
      'Số 11–90': { art: 'text', label: '11–90' },
      'Số hàng trăm': { art: 'text', label: '100' },
      'Số hàng nghìn trở lên': { art: 'text', label: '1.000' },
      'Số thập phân, phân số': { art: 'text', label: '½ 0,8' },
    },
  },
  {
    title: 'Thời gian',
    groups: {
      'Thứ': { art: 'calendar', label: 'T2', unit: '〜ようび' },
      'Ngày': { art: 'calendar', label: '1', unit: '〜にち' },
      'Tháng': { art: 'calendar', label: 'Th1', unit: '〜がつ' },
      'Giờ': { art: 'clock', unit: '〜じ' },
      'Phút': { art: 'minute', unit: '〜ふん' },
    },
  },
  {
    title: 'Khoảng thời gian',
    groups: {
      'Số tiếng': { art: 'hourglass', unit: '〜じかん' },
      'Số tuần': { art: 'span', label: 'tuần', unit: '〜しゅうかん' },
      'Số tháng': { art: 'span', label: 'tháng', unit: '〜かげつ' },
      'Số năm': { art: 'span', label: 'năm', unit: '〜ねん' },
    },
  },
  {
    title: 'Đếm người, đồ vật',
    groups: {
      'Đồ vật nói chung': { art: 'things', unit: '〜つ' },
      'Người': { art: 'people', unit: '〜にん' },
      'Số thứ tự': { art: 'order', unit: '〜ばん' },
      'Vật mỏng': { art: 'flat', unit: '〜まい' },
      'Máy móc, xe': { art: 'machine', unit: '〜だい' },
      'Tuổi': { art: 'age', unit: '〜さい' },
      'Sách, vở': { art: 'book', unit: '〜さつ' },
      'Quần áo': { art: 'clothes', unit: '〜ちゃく' },
      'Lần, tầng': { art: 'floors', unit: '〜かい' },
      'Vật nhỏ': { art: 'small', unit: '〜こ' },
      'Giày, tất': { art: 'shoes', unit: '〜そく' },
      'Nhà': { art: 'house', unit: '〜けん' },
      'Vật thon dài': { art: 'long', unit: '〜ほん' },
      'Đồ uống': { art: 'drink', unit: '〜はい' },
      'Động vật nhỏ': { art: 'animal', unit: '〜ひき' },
    },
  },
]
