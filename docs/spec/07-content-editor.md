# 07. Soạn bài: nhập từ mới, số đếm, mẫu câu

Trạng thái: **đã duyệt** (18/12/2026, E1–E6 theo đề xuất). **7a đã code** (Nhập từ mới, quyền admin, `user:set-role`, `content:export`); **7b đã code** (18/12/2026); **7c-1 đã code** (cấu trúc câu, câu ví dụ, thẻ "Mẫu câu"); 7c-2 (chia động từ) chưa làm. Mục **7a+ (tìm từ theo nghĩa tiếng Việt)** đã duyệt (18/12/2026, G1–G5 theo đề xuất) và **đã code**; phần JMdict làm trước đó đã gỡ.

## Mục tiêu

Chủ dự án tự nhập nội dung bài mới ngay trong app: vừa nhập vừa học thuộc, không phải sửa `BE/seed/minna.json` rồi deploy lại. Nội dung nhập qua app chỉ nằm trong DB, không vào repo public (bớt rủi ro bản quyền, xem mục "Bản quyền").

Ba menu riêng:

| Menu | Nhập gì |
|---|---|
| **Nhập từ mới** | Từ vựng theo từng bài: kana (gõ bằng romaji), nghĩa, nhóm |
| **Nhập số đếm** | Thứ, ngày, tháng (sau này thêm giờ, phút, trợ từ đếm), kèm đánh dấu cách đọc đặc biệt |
| **Nhập mẫu câu** | Cấu trúc câu theo bài (`N1 は N2 です`, giải thích, câu ví dụ) và chia động từ (thể ます, て, ない, た, từ điển) |

## Quyết định

| # | Quyết định | Lý do |
|---|---|---|
| C1 | **Chỉ `role = admin` được nhập và sửa** (chủ dự án quyết định 2026-12-17). Từ 18/12/2026 có thể tạm mở cho mọi người bằng cờ `CONTENT_EDIT_OPEN` (mục "Mở soạn bài cho mọi người"). Người khác không thấy các menu này; gọi API soạn bài thì nhận `403 FORBIDDEN` | Nội dung 18 người cùng học: một người gõ sai là cả nhóm học sai. Muốn cho thêm người thì đổi `role` của họ |
| C2 | **Gõ romaji, app đổi sang kana** ngay khi gõ. Chữ thường ra hiragana, CHỮ HOA ra katakana, `-` ra `ー`; có nút gạt Hiragana/Katakana | Chủ dự án chưa quen gõ bàn phím tiếng Nhật |
| C3 | Dùng thư viện **wanakana** (MIT) để đổi romaji ↔ kana, ở cả FE (ô nhập) và BE (BE tự sinh `romaji` từ kana khi lưu) | Thư viện phổ biến, xử lý đủ `っ`, `ん`, `ー`, katakana. Một nguồn quy tắc cho cả hai phía, nên romaji lưu trong DB luôn khớp với kana |
| C4 | **Không nhập kanji**: từ nhập qua app chỉ có kana (`SHOW_KANJI = false` từ trước). Từ cũ có kanji trong `markup` thì chỉ sửa được nghĩa và nhóm, không sửa chữ, để không mất kanji | Người học ở N5–N4 |
| C5 | **id của từ do BE cấp** (`MAX(id) + 1` trong transaction) và **không bao giờ dùng lại**. **Không xóa hẳn**: từ, mẫu câu chỉ bị ẩn (`is_active = false`) | Tiến độ học lưu theo id của từ |
| C6 | **Bài mới ở trạng thái nháp** (`draft`), chỉ admin thấy trong màn soạn bài. Bấm **"Xuất bản"** thì mọi người mới thấy ở phần học | Bài đang nhập dở không lọt ra cho người khác |
| C7 | `minna.json` **đóng băng** ở bài 1–3. Từ nay nội dung mới chỉ nhập qua app. Lệnh seed vẫn chỉ thêm dòng còn thiếu, nên không ghi đè chỗ đã sửa trong app | Một nguồn dữ liệu duy nhất cho nội dung mới |

## Màn hình

### Trang chủ

Từ 18/12/2026 soạn bài có trang riêng ở **`/admin`** (3 ô: Nhập từ mới, Nhập số đếm, Nhập mẫu câu), xem [08-public-learning.md](08-public-learning.md). Trang chủ người học không có hàng "Soạn bài"; menu tài khoản của admin có mục "Soạn bài".

Địa chỉ: `/admin/words`, `/admin/counting`, `/admin/patterns`. Chưa đăng nhập thì sang `/admin/login`; không có quyền thì về trang chủ.

### Ô nhập romaji (dùng chung cho cả 3 menu)

- Gõ `kaisha` thấy `かいしゃ`; gõ `KO-HI-` thấy `コーヒー`; `kitte` → `きって`; `kon'ya` → `こんや` (`konnya` ra `こんにゃ`, nên ん đứng trước nguyên âm hoặc y thì gõ `n'`).
- Trợ từ: gõ `ha` ra `は`, `wo` ra `を`, `he` ra `へ` (gõ `wa` sẽ ra `わ`).
- Kana hiện to ngay dưới ô; còn chữ Latin chưa thành âm (`k`) thì kana hiện màu xám và chưa lưu được.
- Nút gạt Hiragana/Katakana cạnh ô, cho ai không muốn gõ chữ hoa.

### 1. Nhập từ mới (`/admin/words`)

Bố cục hai cột trên máy tính (điện thoại một cột): trái là form nhập, phải là danh sách từ của bài đang chọn.

1. **Chọn bài**: danh sách bài (bài nháp có nhãn "Nháp") và nút **"+ Bài mới"**: số bài tự lấy số tiếp theo (bài 4), nhập tên bài.
2. **Chọn nhóm** trong bài ("Nghề nghiệp", "Quốc gia"…) hoặc thêm nhóm mới.
   - Nút bút chì cạnh ô Bài và ô Nhóm (chỉ admin, bổ sung 22/12/2026): **đổi tên** bài hoặc nhóm đang chọn, ngay tại chỗ (Enter lưu, Esc huỷ). Không đổi tên chủ đề "Số đếm" và các nhóm Thứ, Ngày, Tháng của nó, vì app tìm chủ đề theo tên và gợi ý nghĩa theo tên nhóm.
3. **Form một từ**: ô romaji (đổi ra kana), ô nghĩa tiếng Việt. Enter để lưu; lưu xong ô romaji trống và được focus lại để nhập từ tiếp.
4. **Cảnh báo trùng** (không chặn): kana đã có ở bài khác thì hiện "Đã có ở bài 2: これ (cái này)".
5. **Danh sách từ** của bài, theo thứ tự nhập. Di chuột qua thì dòng sáng lên; **bấm vào dòng** (hoặc Enter) thì mở sửa tại chỗ (kana, nghĩa, nhóm), không còn nút Sửa. Nút **Xoá** (chỉ admin, hỏi lại trước khi xoá): từ biến khỏi danh sách và khỏi phần học. Xoá là **xoá mềm** (C5; đổi 22/12/2026, thay cho nút Ẩn / Hiện lại): dòng vẫn còn trong DB với `is_active = false`, id không dùng lại; giao diện không có cách hiện lại. Từ đã xoá không tính trùng, nên thêm lại cùng kana vào bài vẫn được (id mới). Sửa kana: gõ romaji mới, để trống thì giữ nguyên.
6. **Hỏi nhanh để học thuộc**: cứ 5 từ vừa nhập, app hỏi lại: hiện nghĩa, gõ romaji. Sai thì hiện đáp án. Có thể tắt hoặc bỏ qua. Không tính điểm, không lưu tiến độ.
7. Bài nháp: nút **"Xuất bản"**. Bài đã xuất bản vẫn thêm và sửa từ được; mọi người thấy thay đổi ở lần mở app sau.

### 2. Nhập số đếm (`/admin/counting`)

Số đếm là một "chủ đề" riêng (không phải bài Minna), tên **"Số đếm"**, chia nhóm: **Thứ**, **Ngày**, **Tháng** (E3: thêm nhóm nào sau).

- Chọn nhóm. App gợi ý sẵn nghĩa cho mục tiếp theo (Ngày → "ngày 5"; Tháng → "tháng 4"; Thứ → "thứ Hai"…), sửa được.
- Gõ romaji như trên. Ô tích **"Cách đọc đặc biệt"** cho các mục bất quy tắc: ngày 1 `ついたち`, 2 `ふつか`, 4 `よっか`, 14 `じゅうよっか`, 20 `はつか`, 24 `にじゅうよっか`; tháng 4 `しがつ`, 7 `しちがつ`, 9 `くがつ`.
- Ô ghi chú (không bắt buộc), ví dụ "không đọc よんがつ".
- Phần học: "Số đếm" hiện trong danh sách bài ở màn Từ vựng, sau các bài Minna, dùng được mọi cách luyện hiện có. Mục có cách đọc đặc biệt có nhãn ⚠ trong bảng từ.

### 3. Nhập mẫu câu (`/admin/patterns`)

Hai thẻ trong màn hình:

**a. Cấu trúc câu** (theo bài):

- Chọn bài (như Nhập từ mới).
- Mỗi mẫu: **cấu trúc** (`N1 は N2 です`; gõ romaji cho phần tiếng Nhật, ký hiệu viết HOA như `N1`, `V`, `A` giữ nguyên, kể cả dính với romaji: `Vte` → `Vて`; `~` ra `〜`), **ý nghĩa và cách dùng** (tiếng Việt), **ghi chú** (không bắt buộc).
- Mỗi mẫu có **câu ví dụ** (một hoặc nhiều): câu tiếng Nhật (gõ romaji, có dấu cách giữa các từ để dễ đọc) và nghĩa tiếng Việt. Câu ví dụ do chủ dự án **tự đặt**, không chép từ sách.

**b. Chia động từ**:

- Chọn một động từ **đã có trong từ vựng** (tìm theo kana hoặc nghĩa), ví dụ `たべます`.
- Chọn **nhóm** I, II, III.
- Gõ các thể: **từ điển** (`たべる`), **ます** (`たべます`), **て** (`たべて`), **ない** (`たべない`), **た** (`たべた`). Thể nào chưa học thì bỏ trống.
- E2: app tự tính các thể theo quy tắc của nhóm để **kiểm tra** (không điền sẵn): khác quy tắc thì hiện "Theo quy tắc là たべて, bạn nhập …, kiểm tra lại?" (vẫn lưu được, vì có ngoại lệ như `いきます → いって`).

**Phần học** (đợt này chỉ đọc): màn Từ vựng có thêm thẻ **"Mẫu câu"** cạnh bảng từ của bài: danh sách cấu trúc kèm ví dụ, và bảng chia động từ của các động từ trong bài. Bài luyện mẫu câu và chia động từ để giai đoạn sau.

## Dữ liệu

Thay đổi bảng hiện có (một migration):

| Bảng | Cột mới | Ghi chú |
|---|---|---|
| `lessons` | `kind` ENUM('lesson','topic') NOT NULL, mặc định `lesson` | `topic` cho Số đếm. Topic lấy `no` từ 100 trở lên (giữ nguyên khóa UNIQUE `course_id, no`); FE hiện tên, không hiện số |
| `lessons` | `status` ENUM('draft','published') NOT NULL, mặc định `published` | Bài 1–3 hiện có là `published` |
| `words` | `note` VARCHAR(200) NULL | Ghi chú (số đếm) |
| `words` | `irregular` BOOLEAN NOT NULL, mặc định false | "Cách đọc đặc biệt" |
| `words` | `is_active` BOOLEAN NOT NULL, mặc định true | Ẩn thay cho xóa (C5) |
| `words` | `updated_at`, `updated_by` (FK `users`, NULL) | Biết ai sửa, lúc nào |

Các cột trên có ở migration `ContentEditor` (7a). Bảng `patterns`, `pattern_examples` có ở migration `Patterns` (7c-1); `verb_forms` thêm ở 7c-2.

Bảng mới:

**`patterns`**: cấu trúc câu của một bài.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | INT UNSIGNED PK AUTO_INCREMENT | |
| lesson_id | FK `lessons` | |
| position | SMALLINT UNSIGNED | Thứ tự trong bài; UNIQUE (`lesson_id`, `position`) |
| structure | VARCHAR(200) | `N1 は N2 です` |
| meaning | VARCHAR(1000) | Ý nghĩa, cách dùng |
| note | VARCHAR(500) NULL | |
| is_active | BOOLEAN | |
| updated_at, updated_by | | |

**`pattern_examples`**: câu ví dụ.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | INT UNSIGNED PK AUTO_INCREMENT | |
| pattern_id | FK `patterns` ON DELETE CASCADE | |
| position | SMALLINT UNSIGNED | |
| jp | VARCHAR(300) | Câu kana, có dấu cách |
| romaji | VARCHAR(300) | BE sinh từ `jp` |
| vi | VARCHAR(300) | Nghĩa |

**`verb_forms`**: chia động từ, một dòng cho một động từ.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| word_id | PK, FK `words` | Động từ trong từ vựng |
| verb_group | TINYINT (1, 2, 3) | Nhóm I, II, III |
| dict, masu, te, nai, ta | VARCHAR(50) NULL | Kana từng thể |
| updated_at, updated_by | | |

## API

Mọi endpoint soạn bài nằm dưới `/api/admin/…`, cần đăng nhập **và** `role = admin` (thiếu quyền: `403 FORBIDDEN`, mã lỗi mới). Dữ liệu gửi lên kiểm tra bằng zod như các endpoint khác. Độ dài: tên bài, tên nhóm 1–100; kana 1–100; nghĩa 1–200; ghi chú tối đa 200.

7a có các endpoint bài, nhóm, từ; `patterns` và `verb-forms` làm ở 7c.

| Method | Path | Mục đích |
|---|---|---|
| GET | `/api/admin/courses/:code/lessons` | Như API học, nhưng có cả bài nháp, từ bị ẩn, mẫu câu, chia động từ |
| POST | `/api/admin/lessons` | Tạo bài nháp `{ courseCode, kind, title }`; BE cấp `no` |
| PATCH | `/api/admin/lessons/:id` | Đổi tên, xuất bản `{ title?, status? }` |
| POST | `/api/admin/lessons/:id/groups` | Thêm nhóm `{ name }` |
| PATCH | `/api/admin/groups/:id` | Đổi tên nhóm |
| POST | `/api/admin/words` | Thêm từ `{ lessonId, groupId, kana, meaning, note?, irregular? }`; BE cấp `id`, `position`, sinh `romaji` |
| PATCH | `/api/admin/words/:id` | Sửa `{ kana?, meaning?, groupId?, note?, irregular?, isActive? }` |
| POST | `/api/admin/patterns` | Thêm cấu trúc `{ lessonId, structure, meaning, note?, examples: [{ jp, vi }] }` |
| PATCH | `/api/admin/patterns/:id` | Sửa, ẩn, thay danh sách ví dụ |
| PUT | `/api/admin/words/:id/verb-forms` | Lưu chia động từ `{ verbGroup, dict?, masu?, te?, nai?, ta? }` |

- `kana`, `jp` và các thể động từ chỉ nhận hiragana, katakana, `ー`, `〜`/`～`, dấu cách và dấu câu Nhật (`。、？`). Có kanji hoặc chữ Latin thì `VALIDATION_FAILED`.
- Thêm từ trùng kana trong **cùng bài**: `409 WORD_DUPLICATE`. Trùng ở bài khác thì chỉ là cảnh báo ở FE.

API học (`GET /api/courses/:code/lessons`) thay đổi:

- Bỏ bài `draft` và từ, mẫu câu bị ẩn.
- Mỗi bài thêm `kind`, `patterns: [{ id, structure, meaning, note, examples }]`.
- Mỗi từ thêm `note`, `irregular`, và `verbForms` nếu có.

## 7a+. Tìm từ theo nghĩa tiếng Việt

Thay cho bản kiểm tra bằng JMdict (đã code ngày 18/12/2026, chủ dự án quyết định bỏ cùng ngày: JMdict chỉ có nghĩa tiếng Anh, lại phải ghi nguồn và cập nhật hằng tháng).

### Vấn đề

Gõ romaji đôi khi ra kana khác với từ định nhập (`konnya` ra `こんにゃ`, `sensee` ra `せんせえ`). Chủ dự án có sẵn danh sách từ N5–N3 tự soạn, gồm nghĩa tiếng Việt, kana và romaji. Tìm theo nghĩa rồi bấm chọn thì không phải gõ romaji, nên không lệch.

### Nguồn dữ liệu

| | |
|---|---|
| File | Các file Markdown `Tu-vung-N5-…md`, `…N4…`, `…N3…` do chủ dự án soạn, để trong thư mục `dictionary/` ở gốc repo, có trong git (file tự soạn, không lấy từ sách; đổi ngày 2026-12-23) |
| Dạng bảng | Tiêu đề bảng cho biết vai trò từng cột (bổ sung 18/12/2026): cột **nghĩa** (`Tiếng Việt`, `Nghĩa`, `Số`, `Tên`, `Họ`, `Dùng khi`), cột **bỏ qua** (`Đọc`, `Romaji`), còn lại là cột **tiếng Nhật**, có thể nhiều cột (`Tiếng Nhật`, `Của mình`, `Kính trọng`, `Thể từ điển`, `Thể ます`, `Trái nghĩa`, `Tôn kính ngữ…`). Bảng không có tiêu đề quen: cột 1 là nghĩa, cột 2 là tiếng Nhật. Ô tiếng Nhật viết `会社（かいしゃ）`, `休み（やすみ）`, `お待（ま）ちください` hoặc chỉ kana (`パソコン`) |
| Lấy gì | Mỗi ô tiếng Nhật cho một hoặc nhiều từ, nghĩa lấy ở cột nghĩa gần nhất bên trái (không có thì bên phải). Cột không phải dạng gốc thì nghĩa thêm loại: `Bố (kính trọng)`, `Ăn (thể ます)`, `Nói (tôn kính ngữ)`. Cột `Trái nghĩa`: nghĩa là ghi chú trong ngoặc của ô (`安い（やすい） (rẻ)` → `rẻ`), không có thì `trái nghĩa của "To"`. Ô có `/` tách thành nhiều từ (`どうして / なぜ`, `四（よん / し）`). Chữ Hán không ghi cách đọc (`行きます`, `弟さん`) đọc theo ô khác cùng dòng (`行く（いく）` → 行 = い). Bỏ phần sau dấu gạch (`なさる – na-xa-rư`). Cùng với **cấp** (N5/N4/N3, từ tên file) và **chủ đề** (tiêu đề `##`). Romaji tự sinh từ kana (C3). **Không lấy kanji** (C4) |
| Ô không đọc được | Kana còn chữ Hán hoặc chữ Latin (ví dụ `ICカード`): bỏ qua và **in ra** khi import để sửa file |

Lệnh `npm run vocab:import -- <thư mục>`: đọc mọi file `.md` trong thư mục, **xóa hết rồi ghi lại** (sửa file thì chạy lại). In ra số từ mỗi file, các dòng bỏ qua, và các kana trùng nhau. Kana trùng (cùng file hay khác file) **chỉ giữ một dòng** (đổi 22/12/2026): lấy trình độ dễ nhất (N5 trước N4, N4 trước N3; cùng trình độ thì dòng đứng trước), các nghĩa khác nhau nối bằng ` / ` (`かみ`: `Giấy / Tóc`), nên tìm theo nghĩa nào cũng ra.

### Dữ liệu

Bảng mới **`ref_words`** (từ tham khảo, không phải nội dung học; người học không thấy):

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | INT UNSIGNED PK AUTO_INCREMENT | Đổi mỗi lần import, không ai lưu |
| level | VARCHAR(5) | `N5`, `N4`, `N3` |
| topic | VARCHAR(100) | Chủ đề: "Công ty & văn phòng" |
| meaning | VARCHAR(200) | Nghĩa tiếng Việt, giữ nguyên chữ trong file |
| meaning_key | VARCHAR(200) | Nghĩa viết thường, bỏ dấu, `đ` → `d`: để tìm `cong ty` |
| kana | VARCHAR(100), collation `utf8mb4_bin` | Có index. So sánh đúng từng ký tự (collation mặc định coi は, ば, ぱ là một) |
| romaji | VARCHAR(100) | Sinh từ kana |

Migration mới xóa luôn các bảng `dict_*` của bản JMdict nếu đã có.

### Màn hình (Nhập từ mới)

1. **Ô "Tìm theo nghĩa"** ở đầu form thêm từ. Gõ `công ty` (hoặc không dấu `cong ty`) thì hiện tối đa 8 dòng: `かいしゃ · kaisha · Công ty · N5`, mỗi dòng có nút **Dùng**. Kết quả: nghĩa trùng hẳn lên trước, rồi nghĩa bắt đầu bằng chữ đã gõ, rồi nghĩa có chứa chữ đã gõ. Gõ romaji hoặc kana vào ô này cũng tìm được.
2. **Dùng**: điền **kana vào ô romaji** (ô giữ nguyên kana) và **nghĩa vào ô nghĩa**, rồi focus ô nghĩa để sửa nếu muốn. Chưa lưu: vẫn bấm Lưu (Enter) như thường, nên cảnh báo trùng và hỏi nhanh vẫn chạy.
3. **Gõ romaji như cũ** thì dưới ô kana hiện: `✓ Có trong danh sách: Công ty (N5)` nếu kana khớp một từ trong danh sách; không khớp thì không hiện gì (danh sách chỉ ~650 từ, nên không báo "sai").
4. Chưa import danh sách: ô tìm hiện "Chưa có danh sách từ", mọi thứ khác như cũ.
5. Màn **Nhập số đếm** (7b) cũng có ô này (bổ sung 21/12/2026), chạy y như trên. Bấm **Dùng** thì nghĩa trong danh sách thay cho nghĩa app gợi ý (`ngày 5`); dấu ⚠ và ghi chú vẫn nhập tay.

### API

| Method | Path | Mục đích |
|---|---|---|
| GET | `/api/admin/ref-words?q=công ty` | Chỉ admin. `q` 1–50 ký tự. Tìm trong nghĩa (không phân biệt hoa thường, có dấu hay không), romaji (bắt đầu bằng) và kana. Trả `{ loaded, words: [{ kana, romaji, meaning, level, topic }] }`, tối đa 8 |
| GET | `/api/admin/ref-words?kana=かいしゃ` | Chỉ admin. Các từ có đúng kana này (cho mục 3) |

### Câu hỏi (đã duyệt theo đề xuất)

| # | Câu hỏi | Đề xuất |
|---|---|---|
| G1 | Tìm không dấu (`cong ty` ra "Công ty")? | Có |
| G2 | **Dùng** điền cả kana lẫn nghĩa (sửa được trước khi lưu)? | Có |
| G3 | Gõ romaji thì báo `✓ Có trong danh sách` khi khớp? | Có |
| G4 | Ô tìm chỉ ở form **thêm** từ, không ở form sửa? | Có (sửa thì đã có kana) |
| G5 | Lưu chủ đề và cấp để sau này lọc ("chỉ N5", "Công ty & văn phòng")? Đợt này chỉ hiện nhãn cấp | Có |

### Nghiệm thu

- Chưa import: màn nhập từ như cũ, ô tìm báo chưa có danh sách.
- `npm run vocab:import -- ../dictionary` in khoảng 640 từ, liệt kê các dòng bỏ qua.
- Gõ `cong ty` thấy `かいしゃ · Công ty · N5`; bấm Dùng thì ô kana là `かいしゃ`, ô nghĩa là `Công ty`; Enter lưu được, romaji trong DB là `kaisha`.
- Gõ romaji `kaisha` thấy `✓ Có trong danh sách: Công ty (N5)`.
- Tài khoản không phải admin gọi `/api/admin/ref-words` nhận 403.
- Không còn bảng `dict_*`, lệnh `dict:import` và dòng ghi nguồn JMdict.

## 7c+. Tìm mẫu câu từ file tự soạn (chờ duyệt)

Giống 7a+ (tìm từ theo nghĩa), cho màn Nhập mẫu câu. Nguồn: file Markdown chủ dự án soạn trong `dictionary/verbs/`, ví dụ `Chia-dong-tu-va-mau-cau-tieng-Nhat.md`.

### Lấy gì từ file

- Chỉ các bảng có tiêu đề `| Mẫu | Nghĩa | Ví dụ | Dịch / Đọc |` (khoảng 49 mẫu, mục 3.1–3.11). Các bảng quy tắc chia (2.1, 2.2) và bảng chia mẫu **không lấy**: 7c-2 tự tính theo quy tắc.
- Mỗi dòng: **mẫu** (`〜てください`, `A は B に 〜れる`), **nghĩa**, **câu ví dụ** (giữ nguyên chữ trong file), **dịch** (phần trước dấu `–` ở cột "Dịch / Đọc"), **nhóm** (tiêu đề `###` phía trên: "3.2 Thể て").
- Câu ví dụ đổi được hết sang kana (mọi chữ Hán có cách đọc trong ngoặc) thì lưu thêm bản kana. Hiện chỉ 8/49 câu đổi được; còn lại chữ Hán không ghi cách đọc (`一緒（いっしょ）に食べませんか`).

### Dữ liệu

Bảng mới `ref_patterns` (tham khảo, người học không thấy), lệnh `npm run pattern:import -- <thư mục>` xóa hết rồi ghi lại, in các dòng bỏ qua:

| Cột | Ghi chú |
|---|---|
| id, topic | Nhóm: "3.2 Thể て" |
| structure | Như trong file |
| meaning, meaning_key | Nghĩa; bản bỏ dấu để tìm không dấu |
| example | Câu ví dụ như trong file (có thể có chữ Hán) |
| example_kana | Bản kana, NULL nếu không đổi được |
| example_vi | Bản dịch |

### Màn hình

Ô **"Tìm mẫu"** ở đầu form Nhập mẫu câu: gõ `phai lam` ra `〜なければなりません · Phải làm`. Bấm **Dùng**: điền cấu trúc (nếu đúng dạng kana và ký hiệu), nghĩa, và câu ví dụ 1 (bản kana nếu có). Câu chưa có bản kana: ô ví dụ để trống, hiện "Câu gốc: 一緒に食べませんか: gõ lại bằng romaji" để gõ lại (vừa gõ vừa học).

### Câu hỏi cần duyệt

| # | Câu hỏi | Đề xuất |
|---|---|---|
| P1 | Câu ví dụ có chữ Hán chưa ghi cách đọc: lưu nguyên để tham khảo và gõ lại khi dùng (không bắt sửa file)? | Có. Muốn điền sẵn thì bổ sung cách đọc trong file rồi import lại |
| P2 | Lệnh `pattern:import`, đọc thư mục `dictionary/verbs/`? | Có |
| P3 | Tìm theo nghĩa (không dấu), theo mẫu (kana hoặc romaji)? | Có |
| P4 | Chỉ lấy bảng có cột `Mẫu`; bỏ bảng quy tắc và bảng chia mẫu? | Có |

## Mở soạn bài cho mọi người (cờ `CONTENT_EDIT_OPEN`)

Chủ dự án quyết định 18/12/2026: có thể tạm mở màn soạn bài cho mọi người cùng nhập từ. Sửa C1: quyền soạn bài là `role = admin` **hoặc** cờ đang bật.

- Bật: thêm dòng `CONTENT_EDIT_OPEN=1` vào `.env` của BE rồi restart. Tắt: xóa dòng đó (hoặc để giá trị khác `1`) rồi restart. Không phải sửa code, không phải deploy lại.
- `user` trong API đăng nhập (`/api/auth/me`…) có thêm `canEdit`: `true` khi là admin hoặc cờ đang bật. FE dùng `canEdit` để cho vào `/admin…`. Khi `PUBLIC_LEARNING=1` (spec 08) chỉ admin đăng nhập được, nên cờ này không còn tác dụng thực tế.
- Đai không đổi: đai sư phụ vẫn chỉ của admin.
- Mỗi lần sửa từ vẫn ghi `updated_by`, `updated_at`, nên biết ai sửa gì.

| Việc | Admin | Người khác khi cờ bật |
|---|---|---|
| Xem bài (cả bài nháp), tìm theo nghĩa | ✅ | ✅ |
| Thêm từ, sửa từ (kana, nghĩa, nhóm) | ✅ | ✅ |
| Thêm nhóm | ✅ | ✅ |
| Tạo bài mới, đổi tên bài, **xuất bản**, đổi tên nhóm | ✅ | ❌ `403 FORBIDDEN` (FE ẩn nút) |
| Xoá từ (xoá mềm) | ✅ | ❌ `403 FORBIDDEN` (FE ẩn nút) |

Như vậy mọi người chỉ nhập vào bài có sẵn (kể cả bài nháp); admin xem lại rồi mới xuất bản cho cả nhóm.

## Bản quyền

- Từ vựng, số đếm, thứ, ngày, tháng là ngôn ngữ, không ai giữ bản quyền.
- Nghĩa, giải thích và **câu ví dụ tự viết** là của chủ dự án. Không chép nguyên văn giải thích hoặc câu ví dụ trong sách Minna.
- Dữ liệu nhập qua app chỉ nằm trong DB. E6 bàn chuyện sao lưu.

## Thứ tự làm

| Đợt | Nội dung |
|---|---|
| 7a ✅ | Quyền admin (C1), migration, ô nhập romaji, **Nhập từ mới** (bài nháp, xuất bản, hỏi nhanh), hàng "Soạn bài" ở trang chủ (2 ô còn lại hiện "Sắp ra mắt"), `user:set-role`, `content:export` |
| 7a+ ✅ | Tìm từ theo nghĩa tiếng Việt từ danh sách tự soạn: bảng `ref_words`, `vocab:import`, ô "Tìm theo nghĩa"; bỏ phần JMdict |
| 7b ✅ | **Nhập số đếm** và chủ đề "Số đếm" ở phần học. Chủ đề tạo bằng một nút (nháp, nhóm Thứ, Ngày, Tháng); xuất bản như bài thường |
| 7c-1 ✅ | **Nhập mẫu câu** (`/admin/patterns`): cấu trúc câu, câu ví dụ, ẩn (chỉ admin); thẻ "Mẫu câu" ở bảng từ của bài |
| 7c-2 | **Chia động từ** (bảng `verb_forms`, kiểm tra theo quy tắc E2) |
| Sau | Bài luyện mẫu câu, chia động từ |

Trước 7a: đặt `role = admin` cho tài khoản của chủ dự án (một câu SQL, hoặc thêm lệnh `npm run user:set-role`).

## Câu hỏi còn mở

| # | Câu hỏi | Đề xuất |
|---|---|---|
| E1 | Dùng thư viện wanakana (C3)? | Có |
| E2 | Chia động từ: app tự tính theo quy tắc để **kiểm tra** (không điền sẵn)? | Có: vẫn tự gõ để học, app chỉ nhắc khi khác quy tắc |
| E3 | Số đếm đợt đầu chỉ Thứ, Ngày, Tháng? Sau thêm Giờ, Phút, Tuổi, trợ từ đếm (`〜つ`, `〜にん`, `〜まい`…) | Đợt đầu 3 nhóm; nhóm mới thêm được ngay trong màn nhập |
| E4 | Thẻ "Mẫu câu" ở màn Từ vựng (cạnh bảng từ của bài)? | Có |
| E5 | Đặt quyền admin bằng SQL hay thêm lệnh `npm run user:set-role -- <username> admin`? | Thêm lệnh, giống `user:reset-password` |
| E6 | Sao lưu nội dung: thêm lệnh `npm run content:export -- <file.json>` xuất toàn bộ nội dung ra file **ngoài repo**? | Có, làm trong 7a |

## Nghiệm thu

- Tài khoản không phải admin không thấy hàng "Soạn bài" và nhận 403 khi gọi `/api/admin/…`.
- Gõ `kaisha` thấy `かいしゃ`, `KO-HI-` thấy `コーヒー`; lưu xong romaji trong DB khớp kana.
- Tạo bài 4 (nháp), nhập 5 từ: hỏi nhanh xuất hiện. Người khác chưa thấy bài 4; bấm Xuất bản thì họ thấy ở lần mở app sau.
- Xoá một từ: nó biến khỏi danh sách soạn bài và phần học, tiến độ của các từ khác không đổi; thêm lại cùng kana thì được id mới.
- Sửa nghĩa một từ bài 1 rồi chạy lại `npm run seed`: nghĩa mới vẫn giữ.
- Số đếm: ngày 1 `ついたち` có nhãn ⚠; "Số đếm" học được như một bài.
- Mẫu câu: thêm `N1 は N2 です` kèm 2 ví dụ, thấy ở thẻ "Mẫu câu" của bài 1. Nhập `いきます` nhóm I, thể て `いって`: app nhắc khác quy tắc nhưng vẫn lưu được.
