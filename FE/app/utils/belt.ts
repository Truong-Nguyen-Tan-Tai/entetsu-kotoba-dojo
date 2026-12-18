/** The belt a learner wears in the dojo (docs/spec/05-ui.md, "Đai theo trình độ"). */
export type BeltKind = 'white' | 'brown' | 'black' | 'master'

export interface Belt {
  kind: BeltKind
  /** `Đai trắng` */
  name: string
  /** `白帯` */
  jp: string
  /** `Nhập môn` */
  title: string
}

const BELTS: Record<BeltKind, Belt> = {
  white: { kind: 'white', name: 'Đai trắng', jp: '白帯', title: 'Nhập môn' },
  brown: { kind: 'brown', name: 'Đai nâu', jp: '茶帯', title: 'Đệ tử' },
  black: { kind: 'black', name: 'Đai đen', jp: '黒帯', title: 'Cao thủ' },
  master: { kind: 'master', name: 'Đai sư phụ', jp: '師範', title: 'Trưởng môn' },
}

/**
 * N5 → white, N4 → brown, N3 and above (N2, N1) → black; an admin wears the master's belt.
 * An unknown level gets the white belt.
 */
export function beltOf(level: string, role?: string): Belt {
  if (role === 'admin') return BELTS.master
  const n = /^N([1-5])$/i.exec(level.trim())?.[1]
  if (n === '4') return BELTS.brown
  if (n && Number(n) <= 3) return BELTS.black
  return BELTS.white
}
