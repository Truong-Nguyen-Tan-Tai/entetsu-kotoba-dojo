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

/* ---------- hiragana ---------- */

/**
 * The 46 basic hiragana: [character, romaji, mnemonic], in the same order as KANA_BASE.
 * Dakuten, handakuten and yōon hiragana are derived from the katakana rows above.
 */
export const HIRAGANA_BASE: [string, string, string][] = [
  ['あ', 'a', 'Dấu cộng và một vòng xoáy bên dưới — người há miệng kêu "A!".'],
  ['い', 'i', 'Hai nét dọc đứng cạnh nhau, hơi cong vào nhau — như hai con lươn.'],
  ['う', 'u', 'Chấm trên đầu và một nét cong như cái tai đang nghe "u~".'],
  ['え', 'e', 'Chấm trên đầu, nét gập zíc zắc và đuôi lượn sóng — như con chim kêu "ê!".'],
  ['お', 'o', 'Giống あ nhưng có thêm chấm nhỏ ở góc trên bên phải: "Ô!".'],
  ['か', 'ka', 'Giống カ có thêm chấm bên phải — người vung dao (ka) hét lên.'],
  ['き', 'ki', 'Chìa khoá (key): hai gạch ngang, nét xiên và nét cong bên dưới.'],
  ['く', 'ku', 'Một nét gập như dấu < — mỏ chim cu đang mở.'],
  ['け', 'ke', 'Nét dọc bên trái, bên phải là dấu cộng có nét dọc dài cong xuống.'],
  ['こ', 'ko', 'Hai nét ngang cong, nằm song song như hai con cá koi.'],
  ['さ', 'sa', 'Giống き nhưng chỉ có MỘT gạch ngang; nét dưới cong như chữ c.'],
  ['し', 'shi', 'Một nét như lưỡi câu chữ J — cái móc.'],
  ['す', 'su', 'Gạch ngang, nét dọc thắt một vòng ở giữa — như sợi mì xoắn.'],
  ['せ', 'se', 'Gạch ngang dài, hai nét dọc, nét bên trái gập ngang ở chân.'],
  ['そ', 'so', 'Nét zíc zắc rồi uốn cong — như sợi chỉ khâu (sew).'],
  ['た', 'ta', 'Bên trái là chữ t (nét ngang và nét xiên), bên phải là こ: t + a.'],
  ['ち', 'chi', 'Gạch ngang, nét xiên, phần dưới phồng sang phải như số 5.'],
  ['つ', 'tsu', 'Một nét cong nằm ngang — con sóng tsunami.'],
  ['て', 'te', 'Gạch ngang và nét cong xuống — cánh tay (te) duỗi ra.'],
  ['と', 'to', 'Nét ngắn xiên và một nét cong — ngón chân (toe) bị dằm đâm.'],
  ['な', 'na', 'Dấu cộng bên trái, chấm và nét thắt vòng bên phải — quả na treo cành.'],
  ['に', 'ni', 'Nét dọc bên trái và hai gạch ngang bên phải (như ニ).'],
  ['ぬ', 'nu', 'Như め nhưng đuôi thắt một vòng nút nhỏ — sợi mì (noodle) cuộn lại.'],
  ['ね', 'ne', 'Nét dọc và nét lượn có vòng ở đuôi — con mèo (neko) cuộn đuôi.'],
  ['の', 'no', 'Một vòng xoáy — biển cấm "No!".'],
  ['は', 'ha', 'Nét dọc bên trái, bên phải một gạch ngang và nét dọc thắt vòng ở chân.'],
  ['ひ', 'hi', 'Một nét cong như cái miệng cười "hi hi".'],
  ['ふ', 'fu', 'Bốn nét rời — núi Phú Sĩ (Fuji) và các chấm xung quanh.'],
  ['へ', 'he', 'Mái nhà nhọn — y hệt ヘ.'],
  ['ほ', 'ho', 'Như は nhưng bên phải có HAI gạch ngang.'],
  ['ま', 'ma', 'Hai gạch ngang và một nét dọc thắt vòng ở chân — cột buồm (mast).'],
  ['み', 'mi', 'Như số 21 viết liền: nét lượn có vòng và một nét xiên cắt qua.'],
  ['む', 'mu', 'Dấu cộng, nét dọc thắt vòng rồi vòng sang phải, chấm nhỏ bên phải — bò kêu "mu".'],
  ['め', 'me', 'Hai nét cắt nhau, đuôi để trơn không có vòng — con mắt (me).'],
  ['も', 'mo', 'Lưỡi câu có hai gạch ngang cắt qua — câu thêm (more) cá.'],
  ['や', 'ya', 'Giống ヤ có thêm chấm nhỏ — đầu con bò Tây Tạng (yak) có sừng.'],
  ['ゆ', 'yu', 'Nét vòng và một nét dọc xuyên qua giữa — con cá có vây.'],
  ['よ', 'yo', 'Gạch ngang ngắn, nét dọc thắt vòng ở chân — người chơi yo-yo.'],
  ['ら', 'ra', 'Chấm xiên trên đầu, nét dọc xuống rồi uốn cong như số 5.'],
  ['り', 'ri', 'Hai nét dọc, nét phải dài hơn hẳn — dòng sông (river).'],
  ['る', 'ru', 'Như ろ nhưng đuôi thắt một vòng nút nhỏ.'],
  ['れ', 're', 'Nét dọc bên trái, bên phải nét lượn rồi hất RA ngoài ở đuôi.'],
  ['ろ', 'ro', 'Như số 3 — đuôi để hở, không có vòng.'],
  ['わ', 'wa', 'Nét dọc bên trái, bên phải cong tròn rồi khép VÀO trong.'],
  ['を', 'wo', 'Người lướt sóng — ít dùng, chủ yếu làm trợ từ.'],
  ['ん', 'n', 'Như chữ n viết tay.'],
]

/** Hiragana that look alike, with how to tell them apart. */
export const HIRAGANA_CONFUSABLE_GROUPS: ConfusableGroup[] = [
  { c: 'ぬめ', t: 'め: hai nét cắt nhau, đuôi trơn. ぬ: giống め nhưng đuôi thắt một vòng nút nhỏ.' },
  { c: 'われね', t: 'Cùng nét dọc bên trái. わ: bên phải cong tròn khép vào trong. れ: đuôi hất ra ngoài. ね: đuôi thắt vòng.' },
  { c: 'るろ', t: 'ろ: đuôi để hở như số 3. る: đuôi thắt một vòng nút nhỏ.' },
  { c: 'はほ', t: 'は: bên phải một gạch ngang. ほ: bên phải hai gạch ngang.' },
  { c: 'さち', t: 'さ: nét dưới cong như chữ c, mở sang phải. ち: nét dưới phồng sang phải như số 5.' },
  { c: 'きさ', t: 'き: hai gạch ngang. さ: chỉ một gạch ngang.' },
  { c: 'あお', t: 'あ: không có chấm. お: có chấm nhỏ ở góc trên bên phải.' },
  { c: 'いり', t: 'い: hai nét gần bằng nhau, cong vào nhau. り: nét phải dài hơn hẳn, kéo xuống.' },
  { c: 'しつ', t: 'し: nét dọc móc lên như chữ J. つ: nét nằm ngang cong như con sóng.' },
  { c: 'たな', t: 'た: bên phải là こ (hai nét ngang). な: bên phải là chấm và nét thắt vòng.' },
]
