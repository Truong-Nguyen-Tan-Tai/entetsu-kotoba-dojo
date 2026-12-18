export type TileArt = 'vocab' | 'homework' | 'kana' | 'challenge' | 'hira' | 'kata' | 'editWords' | 'editCount' | 'editPattern'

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
    { key: 'duel', title: 'Thách đấu', text: 'Thi với đồng nghiệp', art: 'challenge', to: null },
  ]
  return { tiles }
}

/** The editor's home at /admin (docs/spec/07-content-editor.md, 08-public-learning.md K3). */
export function useAdminHome() {
  const tiles: Tile[] = [
    { key: 'edit-words', title: 'Nhập từ mới', text: 'Gõ romaji, vừa nhập vừa học thuộc', art: 'editWords', to: '/admin/words' },
    { key: 'edit-count', title: 'Nhập số đếm', text: 'Thứ, ngày, tháng và cách đọc đặc biệt', art: 'editCount', to: '/admin/counting' },
    { key: 'edit-pattern', title: 'Nhập mẫu câu', text: 'Cấu trúc câu và chia động từ', art: 'editPattern', to: '/admin/patterns' },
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
