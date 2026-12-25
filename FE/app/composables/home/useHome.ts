export type TileArt = 'challenge' | 'hira' | 'kata' | 'editWords' | 'editCount' | 'editPattern'

export interface Tile {
  key: string
  title: string
  text: string
  art: TileArt
  /** Where the tile leads; null while the feature is not built ("Sắp ra mắt"). */
  to: string | null
}

export interface Choice {
  icon: 'vocab' | 'homework' | 'kana' | 'grammar'
  title: string
  text: string
  to: string
}

/**
 * The four choices on the home screen (docs/spec/05-ui.md, section 3). "Thách đấu" (HomeArt 'challenge')
 * comes back with the leaderboard (spec 06); until then its spot is Ngữ pháp (spec 07, D2).
 */
const CHOICES: Choice[] = [
  { icon: 'vocab', title: 'Ôn từ mới', text: 'Từ vựng theo từng nhóm nhỏ', to: '/ja/vocab?mode=learn' },
  { icon: 'homework', title: 'Làm bài tập về nhà', text: 'Kiểm tra từ vựng của một bài', to: '/ja/vocab?mode=test' },
  { icon: 'kana', title: 'Học bảng chữ cái', text: 'Hiragana và Katakana', to: '/ja/kana' },
  { icon: 'grammar', title: 'Ngữ pháp', text: 'Chia động từ, mẫu câu theo thể', to: '/ja/grammar' },
]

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
 * The home screen (spec 05, sections 3 and 5): greeting, the lesson being learned with its next step, the
 * four choices and "Từ của ngày". What needs the vocabulary shows only once it has loaded.
 */
export function useHomePage() {
  const auth = useAuth()
  const minna = useMinna()
  const vg = useVocabGame()

  /** `Chào buổi sáng, anh Tài` (the nickname when they set one); without a signed-in user, no name. */
  const greeting = computed(() => {
    const name = auth.user?.nickname || auth.user?.greetingName
    return partOfDay(new Date().getHours()) + (name ? `, ${name}` : '')
  })
  const ready = computed(() => minna.status === 'ready' && vg.ids.value.length > 0)

  const next = computed(() => vg.nextGroup())
  const lesson = computed(() => {
    const no = vg.lessonNo.value
    const total = vg.groups.value.length
    const done = vg.groups.value.filter((_, i) => vg.groupDone(i)).length
    const line = `đã học ${done} trên ${total} nhóm`
    return {
      no,
      title: minna.lessons[no]?.title ?? '',
      line: minna.lessons[no]?.kind === 'topic' ? `Chủ đề, ${line}` : `Bài ${no}, ${line}`,
      done, total,
      action: next.value < 0 ? 'Kiểm tra cả bài' : 'Vào học',
      next: next.value < 0 ? `${vg.ids.value.length} từ` : `Nhóm ${next.value + 1}: ${vg.groups.value[next.value]} (${vg.groupIds(next.value).length} từ)`,
    }
  })
  /** Starts the next group, or the lesson's test once every group is done, and opens the vocab page on it. */
  function resume() {
    if (next.value < 0) vg.startTest()
    else vg.startLearn(next.value)
    return navigateTo('/ja/vocab')
  }

  // Word of the day: from textbook lessons only (not topics such as "Số đếm"), the same word all day.
  const wordOfDay = computed(() => {
    const pool = minna.words.filter(w => minna.lessons[w.b]?.kind !== 'topic')
    if (!pool.length) return null
    const day = new Date().toLocaleDateString('sv-SE')
    const w = pool[dayHash(day) % pool.length]!
    return { markup: w.m, meaning: w.vi, romaji: w.r, lesson: minna.lessonName(w.b).toLowerCase(), to: `/ja/vocab?lesson=${w.b}` }
  })
  return { choices: CHOICES, greeting, ready, lesson, resume, wordOfDay }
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
