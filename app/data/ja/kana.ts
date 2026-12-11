import type { ConfusableGroup, KanaSet } from '../types'

/** The 46 basic katakana: [character, romaji, mnemonic]. */
export const KANA_BASE: [string, string, string][] = [
  ['ア', 'a', 'Như chữ A viết nghiêng — cánh cửa đang hé mở.'],
  ['イ', 'i', 'Hai nét: một người đứng nghiêng, chân dài.'],
  ['ウ', 'u', 'Như う nhưng đội thêm mái nhà và chấm trên đầu.'],
  ['エ', 'e', 'Thanh dầm thép chữ I nằm ngang — "E-lê-vê-tơ".'],
  ['オ', 'o', 'Người dang tay, chân đá bóng: "Ô!". Giống phần đầu của お.'],
  ['カ', 'ka', 'Y hệt か, chỉ bỏ dấu chấm bên phải.'],
  ['キ', 'ki', 'Giống き bỏ nét cong dưới — như chiếc chìa khoá (key).'],
  ['ク', 'ku', 'Như く có thêm mái che phía trên.'],
  ['ケ', 'ke', 'Chữ K viết nghiêng, nét ngang chìa dài ra ngoài.'],
  ['コ', 'ko', 'Góc hộp mở bên trái — như hai nét của こ nối lại.'],
  ['サ', 'sa', 'Cái nĩa hai răng xúc salad.'],
  ['シ', 'shi', 'Hai chấm NẰM NGANG xếp dọc bên trái, nét dài hất TỪ DƯỚI LÊN — như mặt cười.'],
  ['ス', 'su', 'Người đang chạy, một chân đá ra phía sau.'],
  ['セ', 'se', 'Gần như せ, nét dọc bên phải gập vào trong.'],
  ['ソ', 'so', 'Chấm DỰNG ĐỨNG, nét dài đi TỪ TRÊN XUỐNG — như cây kim khâu đâm xuống.'],
  ['タ', 'ta', 'Như ク có thêm một gạch nhỏ ở giữa.'],
  ['チ', 'chi', 'Cây có cành ngang, nét dọc xuyên qua giữa và cong xuống.'],
  ['ツ', 'tsu', 'Hai chấm DỰNG ĐỨNG ở phía trên, nét dài đi TỪ TRÊN XUỐNG — sóng tsunami đổ xuống.'],
  ['テ', 'te', 'Cột ăng-ten TV: hai gạch ngang và một nét cong.'],
  ['ト', 'to', 'Cột mốc có biển chỉ đường nhỏ bên phải.'],
  ['ナ', 'na', 'Dấu cộng có chân xiên — như phần đầu của な.'],
  ['ニ', 'ni', 'Hai gạch ngang — như に bỏ nét bên trái.'],
  ['ヌ', 'nu', 'Đôi đũa gắp mì (noodle): フ bị một nét chéo cắt ngang.'],
  ['ネ', 'ne', 'Con mèo (ネコ) ngồi: mái nhỏ, nét dọc và hai chân.'],
  ['ノ', 'no', 'Chỉ một nét xiên — gạch bỏ: "No!"'],
  ['ハ', 'ha', 'Hai nét toả ra như miệng cười "ha ha".'],
  ['ヒ', 'hi', 'Giống ひ viết góc cạnh: một nét ngang và một nét gập.'],
  ['フ', 'fu', 'Lưỡi câu móc — như nét đầu tiên của ふ.'],
  ['ヘ', 'he', 'Y hệt へ — mái nhà nhọn.'],
  ['ホ', 'ho', 'Cây thánh giá có hai chân — giống phần bên phải của ほ.'],
  ['マ', 'ma', 'Mặt nạ (mask) hình tam giác, có chấm nhỏ bên dưới.'],
  ['ミ', 'mi', 'Ba nét xiên song song xếp tầng.'],
  ['ム', 'mu', 'Mũi con bò hình tam giác kêu "mu~".'],
  ['メ', 'me', 'Dấu X đánh dấu — "mê" đánh chéo.'],
  ['モ', 'mo', 'Gần như も, thêm gạch ngang ở trên đầu.'],
  ['ヤ', 'ya', 'Gần như や, bỏ dấu chấm nhỏ.'],
  ['ユ', 'yu', 'Chữ U nằm ngang, nét dưới chìa dài ra như cái chân.'],
  ['ヨ', 'yo', 'Chữ E ngược — ba răng lược.'],
  ['ラ', 'ra', 'Như フ có thêm gạch ngang ở trên — giống ら.'],
  ['リ', 'ri', 'Y hệt り, hai nét dọc.'],
  ['ル', 'ru', 'Hai chân bước đi trên con đường (route).'],
  ['レ', 're', 'Một nét như chữ L — giống phần bên phải của れ.'],
  ['ロ', 'ro', 'Hình vuông như ô cửa của robot.'],
  ['ワ', 'wa', 'Như phần trên của わ — cái ly úp ngược.'],
  ['ヲ', 'wo', 'Như フ có thêm gạch ngang ở giữa — ít dùng, chủ yếu làm trợ từ.'],
  ['ン', 'n', 'Chấm NẰM NGANG, nét dài hất TỪ DƯỚI LÊN — như ソ nhưng hất ngược.'],
]

/** Characters that look alike, with how to tell them apart. */
export const CONFUSABLE_GROUPS: ConfusableGroup[] = [
  { c: 'シツ', t: 'シ: hai chấm nằm ngang, nét dài hất từ dưới lên. ツ: hai chấm dựng đứng ở trên, nét dài đi từ trên xuống.' },
  { c: 'ソン', t: 'ソ: chấm dựng đứng, nét dài đi từ trên xuống. ン: chấm nằm ngang, nét dài hất từ dưới lên.' },
  { c: 'クケタ', t: 'ク: mái + nét cong. ケ: nét ngang chìa dài ra ngoài. タ: ク có thêm gạch nhỏ ở giữa.' },
  { c: 'ワウフ', t: 'ワ: có nét dọc bên trái. ウ: như ワ đội thêm chấm trên đầu. フ: chỉ có mái, không có nét dọc.' },
  { c: 'ナメ', t: 'ナ: gạch ngang + nét xiên (dấu cộng). メ: hai nét xiên cắt nhau (dấu X).' },
  { c: 'ユコ', t: 'コ: hai nét ngang dài bằng nhau. ユ: nét dưới dài hơn, chìa ra như cái chân.' },
  { c: 'チテ', t: 'チ: nét trên xiên, nét dọc xuyên qua gạch ngang. テ: hai gạch ngang tách rời, nét cong mọc từ gạch dưới.' },
  { c: 'ヌス', t: 'ス: một nét cong và một chân. ヌ: như フ có một nét chéo cắt ngang.' },
  { c: 'ルレ', t: 'ル: hai nét, hai chân. レ: một nét như chữ L.' },
  { c: 'アマ', t: 'ア: nét thứ hai là nét dọc cong xuống trái. マ: nét thứ hai là chấm nhỏ ở giữa bên dưới.' },
]

/** Dakuten rows: [base row, voiced row, romaji of the voiced row]. */
export const DAKUTEN_ROWS: [string, string, string][] = [
  ['カキクケコ', 'ガギグゲゴ', 'ga gi gu ge go'],
  ['サシスセソ', 'ザジズゼゾ', 'za ji zu ze zo'],
  ['タチツテト', 'ダヂヅデド', 'da ji zu de do'],
  ['ハヒフヘホ', 'バビブベボ', 'ba bi bu be bo'],
]

/** Handakuten row: [base row, p-row]. */
export const HANDAKUTEN_ROW: [string, string, string] = ['ハヒフヘホ', 'パピプペポ', 'pa pi pu pe po']

/** Bases that combine with small ャュョ. */
export const YOON_BASES = 'キシチニヒミリギジビピ'
export const YOON_SMALL = 'ャュョ'
export const YOON_VOWELS = ['a', 'u', 'o']

/** Accepted alternative romaji, keyed by canonical romaji or by character. */
export const ALT_BASE: Record<string, string[]> = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], wo: ['o'], n: ['nn'] }
export const ALT_DAKUTEN: Record<string, string[]> = { ジ: ['zi'], ヂ: ['di', 'zi'], ヅ: ['du', 'dzu'] }
export const ALT_YOON: Record<string, string[]> = {
  sha: ['sya'], shu: ['syu'], sho: ['syo'],
  cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'],
  ja: ['jya', 'zya'], ju: ['jyu', 'zyu'], jo: ['jyo', 'zyo'],
}

/** Extra notes for the two rarely used dakuten characters. */
export const DAKUTEN_NOTES: Record<string, string> = {
  ヂ: ' Đọc giống ジ nhưng rất ít dùng.',
  ヅ: ' Đọc giống ズ nhưng rất ít dùng.',
}

/** Lesson rows for step 1 (basic kana). */
export const BASE_LESSON_ROWS = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', 'ヤユヨ', 'ラリルレロ', 'ワヲン']
/** Yōon lessons, as the bases they cover. */
export const YOON_LESSON_BASES = ['キシ', 'チニ', 'ヒミ', 'リ', 'ギジ', 'ビピ']

/** Section headings of the lesson list. */
export const SET_STEPS: Record<KanaSet, string> = {
  base: 'Bước 1 · Chữ cơ bản',
  dak: 'Bước 2 · Âm đục ゛',
  han: 'Bước 3 · Bán đục ゜',
  yoon: 'Bước 4 · Âm ghép',
}

/** Set labels and their character counts. */
export const SET_INFO: Record<KanaSet, [label: string, count: string]> = {
  base: ['Cơ bản', '46'],
  dak: ['Âm đục ゛', '20'],
  han: ['Bán đục ゜', '5'],
  yoon: ['Âm ghép', '33'],
}

/** Rows of the basic chart; '・' is an empty cell. */
export const BASE_CHART_ROWS = ['アイウエオ', 'カキクケコ', 'サシスセソ', 'タチツテト', 'ナニヌネノ', 'ハヒフヘホ', 'マミムメモ', 'ヤ・ユ・ヨ', 'ラリルレロ', 'ワ・・・ヲ', 'ン・・・・']

export const CHART_NOTES: Record<KanaSet, string> = {
  base: '46 chữ cơ bản.',
  dak: 'Thêm dấu ゛ vào hàng カ サ タ ハ. ヂ và ヅ đọc giống ジ và ズ.',
  han: 'Chỉ hàng ハ mới có vòng tròn ゜, đọc thành p.',
  yoon: 'Chữ kết thúc bằng i + ャ ュ ョ viết nhỏ.',
}

/** Column headers of each chart, used to select a whole column. */
export const CHART_COLUMNS: Record<KanaSet, string[]> = {
  base: ['a', 'i', 'u', 'e', 'o'],
  dak: ['a', 'i', 'u', 'e', 'o'],
  han: ['a', 'i', 'u', 'e', 'o'],
  yoon: ['ya', 'yu', 'yo'],
}
