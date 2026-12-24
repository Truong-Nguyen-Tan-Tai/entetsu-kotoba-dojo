export type TileArt = 'vocab' | 'homework' | 'kana' | 'challenge' | 'grammar' | 'hira' | 'kata' | 'editWords' | 'editCount' | 'editPattern'

export interface Tile {
  key: string
  title: string
  text: string
  art: TileArt
  /** Where the tile leads; null while the feature is not built ("Sắp ra mắt"). */
  to: string | null
}

/** The four choices on the home screen (docs/spec/05-ui.md, section 3). The editor is at /admin (spec 08). */
export function useHome() {
  const tiles: Tile[] = [
    { key: 'learn', title: 'Ôn từ mới', text: 'Học từ vựng Minna theo từng nhóm nhỏ', art: 'vocab', to: '/ja/vocab?mode=learn' },
    { key: 'test', title: 'Làm bài tập về nhà', text: 'Chọn bài Minna rồi làm bài kiểm tra từ vựng', art: 'homework', to: '/ja/vocab?mode=test' },
    { key: 'kana', title: 'Học bảng chữ cái', text: 'Luyện Hiragana và Katakana', art: 'kana', to: '/ja/kana' },
    // 'Thách đấu' (art 'challenge') comes back with the leaderboard (spec 06); until then this spot is Ngữ pháp (spec 07, D2).
    { key: 'grammar', title: 'Ngữ pháp', text: 'Chia động từ, mẫu câu theo thể', art: 'grammar', to: '/ja/grammar' },
  ]
  return { tiles }
}

/** `Chào buổi sáng`, by the hour on the learner's clock. */
function partOfDay(h: number) {
  return h < 11 ? 'Chào buổi sáng' : h < 13 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'
}

/** A number from a date such as `2026-12-22`, the same all day: picks the word of the day. */
function dayHash(day: string) {
  let h = 0
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/**
 * The home screen (spec 05, sections 3 and 5): greeting, the four tiles, "Tiếp tục bài đang học" and
 * "Từ của ngày". The two cards need the vocabulary, so they show only once it has loaded.
 */
export function useHomePage() {
  const auth = useAuth()
  const minna = useMinna()
  const vg = useVocabGame()
  const progress = useProgress()

  /** `Chào buổi sáng, anh Tài` (the nickname when they set one); without a signed-in user, no name. */
  const greeting = computed(() => {
    const name = auth.user?.nickname || auth.user?.greetingName
    return partOfDay(new Date().getHours()) + (name ? `, ${name}` : '')
  })
  const ready = computed(() => minna.status === 'ready' && vg.ids.value.length > 0)

  const groupsDone = computed(() => vg.groups.value.filter((_, i) => vg.groupDone(i)).length)
  const known = computed(() => vg.ids.value.filter(i => progress.vocabCount(i) >= GOAL).length)
  const lesson = computed(() => ({
    title: minna.lessonLabel(vg.lessonNo.value),
    line: `${groupsDone.value}/${vg.groups.value.length} nhóm đã học · ${known.value}/${vg.ids.value.length} từ đã thuộc`,
    width: `${vg.groups.value.length ? Math.round(groupsDone.value / vg.groups.value.length * 100) : 0}%`,
    action: vg.groups.value.length && groupsDone.value === vg.groups.value.length ? 'Kiểm tra cả bài →' : 'Học tiếp →',
    to: vg.groups.value.length && groupsDone.value === vg.groups.value.length ? '/ja/vocab?mode=test' : '/ja/vocab?mode=learn',
  }))

  // Word of the day: from textbook lessons only (not topics such as "Số đếm"), the same word all day.
  const wordOfDay = computed(() => {
    const pool = minna.words.filter(w => minna.lessons[w.b]?.kind !== 'topic')
    if (!pool.length) return null
    const day = new Date().toLocaleDateString('sv-SE')
    const w = pool[dayHash(day) % pool.length]!
    return { markup: w.m, meaning: w.vi, romaji: w.r, lesson: minna.lessonName(w.b) }
  })
  return { tiles: useHome().tiles, greeting, ready, lesson, wordOfDay }
}

/** The editor's home at /admin (docs/spec/07-content-editor.md, 08-public-learning.md K3). */
export function useAdminHome() {
  const tiles: Tile[] = [
    { key: 'edit-words', title: 'Nhập từ mới', text: 'Gõ romaji, vừa nhập vừa học thuộc', art: 'editWords', to: '/admin/words' },
    { key: 'edit-count', title: 'Nhập số đếm', text: 'Thứ, ngày, tháng và cách đọc đặc biệt', art: 'editCount', to: '/admin/counting' },
    { key: 'edit-pattern', title: 'Nhập mẫu câu', text: 'Cấu trúc câu theo bài', art: 'editPattern', to: '/admin/patterns' },
  ]
  return { tiles }
}

/** The alphabet screen: pick hiragana or katakana. */
export function useKanaChooser() {
  const tiles: Tile[] = [
    { key: 'hira', title: 'Hiragana', text: 'Bảng chữ mềm, dùng cho từ thuần Nhật', art: 'hira', to: '/ja/hiragana' },
    { key: 'kata', title: 'Katakana', text: 'Bảng chữ cứng, dùng cho từ mượn nước ngoài', art: 'kata', to: '/ja/katakana' },
  ]
  return { tiles }
}
