# 01. Mô hình dữ liệu

| | |
|---|---|
| Trạng thái | Nội dung, tài khoản: **đã code**. Tiến độ (nhóm 3): **đã duyệt, chưa code**, cần bổ sung trước khi làm 1c (mục cuối) |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [07](07-content-editor.md) (mẫu câu, bài luyện), [03](03-flows.md) (chuyển dữ liệu) |

DB: MySQL (máy dev dùng MariaDB 10.4 của XAMPP). Charset `utf8mb4`, collation `utf8mb4_unicode_ci`. Mọi cột thời gian là `DATETIME` lưu giờ UTC (quyết định D13).

Thay đổi DB chỉ qua migration TypeORM. Bảng `minna_lessons` / `minna_words` cũ đã được chuyển sang (1a) `lessons` / `lesson_groups` / `words` bằng một migration, giữ nguyên id của từ.

## ERD

```mermaid
erDiagram
  courses ||--o{ lessons : "có"
  lessons ||--o{ lesson_groups : "chia nhóm"
  lessons ||--o{ words : "có"
  lesson_groups ||--o{ words : "thuộc nhóm"
  lessons ||--o{ patterns : "mẫu câu"
  patterns ||--o{ pattern_examples : "ví dụ"
  drill_sets ||--o{ drill_sentences : "có"

  employees ||--o| users : "có tối đa 1 tài khoản"
  users ||--o{ auth_sessions : "đăng nhập"
  users ||--|| user_settings : "cài đặt"
  users ||--o{ item_stats : "thống kê từng chữ/từ"
  users ||--o{ completions : "bài đã xong"
  users ||--o{ study_sessions : "lượt học"
  study_sessions ||--o{ answer_logs : "câu trả lời"
  courses ||--o{ study_sessions : "thuộc course"

  courses {
    smallint id PK
    varchar code UK
    varchar name
  }
  lessons {
    int id PK
    smallint course_id FK
    smallint no
    varchar title
  }
  lesson_groups {
    int id PK
    int lesson_id FK
    tinyint position
    varchar name
  }
  words {
    int id PK "gán tay, cố định"
    int lesson_id FK
    int group_id FK
    smallint position
    varchar markup
    varchar romaji
    varchar meaning
    varchar audio_url
  }
  employees {
    int id PK
    varchar full_name
    varchar name_key UK
    varchar greeting_name
    varchar level
    varchar welcome_message
    bool is_active
  }
  welcome_messages {
    int id PK
    varchar level
    varchar message
  }
  users {
    int id PK
    int employee_id FK,UK
    varchar username UK
    char password_hash
    varchar nickname
    enum leaderboard_name
    enum role
  }
  auth_sessions {
    char id PK "sha256 của token"
    int user_id FK
    datetime expires_at
  }
  user_settings {
    int user_id PK,FK
    tinyint time_limit_sec
    varchar last_section
  }
  item_stats {
    int user_id PK,FK
    enum item_type PK
    varchar item_key PK
    tinyint weakness
    int correct
    int wrong
  }
  completions {
    int user_id PK,FK
    enum kind PK
    varchar item_key PK
    datetime completed_at
  }
  study_sessions {
    bigint id PK
    int user_id FK
    smallint course_id FK
    varchar mode
    varchar scope
    int score
  }
  answer_logs {
    bigint id PK
    bigint session_id FK
    int user_id FK
    varchar item_key
    bool is_correct
  }
```

`welcome_messages` không có khóa ngoại: nó nối với `employees` qua giá trị `level`. `drill_sets`, `drill_verbs`, `ref_words` không có khóa ngoại tới bảng khác, vì mỗi lần import ghi lại hết.

## Nhóm 1: Nội dung

### `courses`

Một "bản" của app. Hiện chỉ có `ja-vi`. Bản tiếng Việt cho người Nhật sẽ là `vi-ja`.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | SMALLINT UNSIGNED | PK, AUTO_INCREMENT | |
| code | VARCHAR(16) | UNIQUE, NOT NULL | `ja-vi`: học tiếng Nhật, giao diện tiếng Việt |
| name | VARCHAR(100) | NOT NULL | Tên hiển thị |
| target_lang | CHAR(2) | NOT NULL | Ngôn ngữ đang học: `ja` |
| ui_lang | CHAR(2) | NOT NULL | Ngôn ngữ giao diện và nghĩa của từ: `vi` |
| is_active | BOOLEAN | NOT NULL, mặc định 1 | |

### `lessons`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | |
| course_id | SMALLINT UNSIGNED | FK → courses.id, NOT NULL | |
| no | SMALLINT UNSIGNED | NOT NULL | Số bài trong giáo trình (1–99); chủ đề từ 100 |
| title | VARCHAR(200) | NOT NULL | |
| kind | ENUM('lesson','topic') | NOT NULL, mặc định 'lesson' | `topic`: chủ đề như "Số đếm" (07-content-editor) |
| status | ENUM('draft','published') | NOT NULL, mặc định 'published' | Bài nháp chỉ thấy trong màn soạn bài |

Index: `UNIQUE (course_id, no)`.

### `lesson_groups`

Nhóm từ trong một bài (hiện lưu dạng mảng JSON `groups` trong `minna_lessons`, chuyển thành bảng riêng).

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | |
| lesson_id | INT UNSIGNED | FK → lessons.id, ON DELETE CASCADE | |
| position | TINYINT UNSIGNED | NOT NULL | Thứ tự nhóm, từ 0 |
| name | VARCHAR(200) | NOT NULL | |

Index: `UNIQUE (lesson_id, position)`.

### `words`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, **không** AUTO_INCREMENT | Gán tay và không bao giờ đổi. Bằng chỉ số cũ ở FE, nên tiến độ trong localStorage chuyển sang được. Từ mới lấy id lớn nhất + 1 |
| lesson_id | INT UNSIGNED | FK → lessons.id, ON DELETE CASCADE | |
| group_id | INT UNSIGNED | FK → lesson_groups.id | |
| position | SMALLINT UNSIGNED | NOT NULL | Thứ tự trong bài |
| markup | VARCHAR(255) | NOT NULL | Chữ viết có furigana: `{私\|わたし}` (D9) |
| romaji | VARCHAR(255) | NULL | Bản `vi-ja` có thể không dùng |
| meaning | VARCHAR(500) | NOT NULL | Nghĩa, viết bằng `ui_lang` của course |
| audio_url | VARCHAR(500) | NULL | File audio dự phòng cho TTS (giai đoạn 4) |
| note | VARCHAR(200) | NULL | Ghi chú, ví dụ cách đọc của số đếm |
| irregular | BOOLEAN | NOT NULL, mặc định false | Cách đọc đặc biệt (ついたち), có nhãn ⚠ |
| is_active | BOOLEAN | NOT NULL, mặc định true | Ẩn thay cho xóa: tiến độ lưu theo id |
| updated_at | DATETIME | NULL | Lần sửa cuối trong màn soạn bài |
| updated_by | INT UNSIGNED | FK → users.id, ON DELETE SET NULL, NULL | Ai sửa lần cuối |

Index: `UNIQUE (lesson_id, position)`, `INDEX (group_id)`. Các cột từ `note` trở xuống thêm bằng migration `ContentEditor` (07-content-editor, 7a).

Loại từ, ví dụ câu: chưa thêm cột vì dữ liệu chưa có. Thêm bằng migration khi có dữ liệu.

### Kana: không có bảng (D8)

Kana nằm ở `FE/app/data/ja/kana.ts`. Trong DB, một chữ kana được nhận diện bằng chính ký tự của nó (`ア`, `あ`, `キャ`). Hiragana và katakana là ký tự khác nhau nên không trùng.

### Danh sách từ tham khảo: `ref_words`

Danh sách từ N5–N3 do chủ dự án soạn, dùng để tìm theo nghĩa trong màn soạn bài; không phải nội dung học, người học không thấy. Chỉ lệnh `npm run vocab:import` ghi (xóa hết rồi ghi lại); không có khóa ngoại. Cột và lý do: [07-content-editor.md](07-content-editor.md), mục 7a+. `kana` dùng collation `utf8mb4_bin`, vì collation mặc định coi は, ば, ぱ và hiragana, katakana là bằng nhau.

### Mẫu câu và bài luyện

Chi tiết cột nằm ở [07-content-editor.md](07-content-editor.md), không chép lại ở đây.

| Bảng | Nội dung | Ai ghi | Migration |
|---|---|---|---|
| `patterns`, `pattern_examples` | Cấu trúc câu của bài và câu ví dụ | Màn `/admin/patterns` | `Patterns` (7c-1) |
| `drill_verbs`, `drill_sets`, `drill_sentences` | Bài luyện chia động từ, mẫu câu theo thể, câu ghép | Lệnh `drill:import` (xóa hết rồi ghi lại) | `Drills` (7c-2) |

## Nhóm 2: Người dùng

### `employees`

Danh sách người trong công ty, nhập tay. Khi đăng ký, người dùng gõ họ tên; khớp với một dòng ở đây thì được đăng ký và nhận lời chào riêng (D6, D7). Dữ liệu **không commit vào git** (D12).

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | |
| full_name | VARCHAR(100) | NOT NULL | Họ tên đầy đủ, có dấu: `Nguyễn Tấn Tài` |
| name_key | VARCHAR(100) | UNIQUE, NOT NULL | Họ tên đã chuẩn hóa, BE tự tính từ `full_name` khi nạp dữ liệu: `nguyen tan tai`. Dùng để so khớp (xem quy tắc dưới) |
| greeting_name | VARCHAR(50) | NOT NULL | Cách xưng hô trong lời chào: `anh Tài`, `chị Lan`, `Tanaka-san` |
| level | VARCHAR(16) | NOT NULL | Trình độ đang học theo thang JLPT: `N5`, `N4`, `N3`… (Q3) |
| welcome_message | VARCHAR(500) | NULL | Lời chào viết riêng cho người này, có thể dùng `{name}`. NULL thì lấy câu mẫu theo level |
| is_active | BOOLEAN | NOT NULL, mặc định 1 | 0: không đăng ký và không đăng nhập được |
| created_at, updated_at | DATETIME | NOT NULL | |

**Chuẩn hóa họ tên** (`name_key`), dùng chung cho lúc nạp dữ liệu và lúc người dùng gõ:

1. Unicode NFKC, chữ thường.
2. Bỏ dấu tiếng Việt, `đ` thành `d`. Gõ `nguyen tan tai`, `Nguyễn Tấn Tài` hay `NGUYEN  TAN TAI` đều khớp.
3. Gộp nhiều khoảng trắng thành một, bỏ khoảng trắng hai đầu.

Tên tiếng Nhật (sếp, ở bản `vi-ja`) qua bước 1 và 3 vẫn giữ nguyên chữ, nên phải gõ đúng cách viết đã nhập (ví dụ cùng là katakana).

**Trùng tên:** `name_key` là UNIQUE, nên hai người trùng họ tên thì không nạp được người thứ hai. Với khoảng 18 người khả năng này thấp; khi xảy ra mới thêm bước phân biệt (ví dụ hỏi thêm phòng ban).

### `welcome_messages`

Lời chúc mẫu theo trình độ. Một level có thể có nhiều câu, chọn ngẫu nhiên. Có thể commit vào git (không có dữ liệu cá nhân).

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | |
| level | VARCHAR(16) | NOT NULL | `*` là câu dùng chung khi level không có câu nào |
| message | VARCHAR(500) | NOT NULL | Có thể chứa `{name}`, thay bằng `greeting_name`: `Chào {name}! Cùng chinh phục N5 nào` |
| is_active | BOOLEAN | NOT NULL, mặc định 1 | |

Index: `INDEX (level)`.

### `users`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | INT UNSIGNED | PK, AUTO_INCREMENT | |
| employee_id | INT UNSIGNED | FK → employees.id, UNIQUE, NOT NULL | Mỗi nhân viên tối đa 1 tài khoản |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Lưu chữ thường. 1–50 ký tự, không giới hạn loại ký tự (từ 18/12/2026, migration `UsernameLength`) |
| password_hash | VARCHAR(255) | NOT NULL | scrypt, do `PasswordHasher` của `@nestjs/authentication` tạo (`$scrypt$ln=17,r=8,p=1$…`). Chuỗi tự ghi tham số, nên sau này tăng độ khó được mà mật khẩu cũ vẫn dùng được |
| nickname | VARCHAR(50) | NULL | Biệt danh |
| leaderboard_name | ENUM('full_name','nickname','hidden') | NOT NULL, mặc định 'full_name' | Tên hiện trên bảng xếp hạng. `hidden`: hiện "Ẩn danh" |
| role | ENUM('learner','admin') | NOT NULL, mặc định 'learner' | Chưa dùng, chừa cho admin |
| local_imported_at | DATETIME | NULL | Thời điểm đã chuyển dữ liệu localStorage lên. Khác NULL thì không nhận lần nữa |
| created_at | DATETIME | NOT NULL | |
| last_login_at | DATETIME | NULL | |

### `auth_sessions`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | CHAR(64) | PK | SHA-256 (hex) của token trong cookie. DB không giữ token gốc |
| user_id | INT UNSIGNED | FK → users.id, ON DELETE CASCADE | |
| created_at | DATETIME | NOT NULL | |
| last_active_at | DATETIME | NOT NULL | Lần dùng gần nhất. Quá 30 ngày không dùng thì phiên hết hạn (xem 03-flows) |
| expires_at | DATETIME | NOT NULL | Hạn tuyệt đối, 365 ngày từ lúc đăng nhập; dùng thường xuyên cũng không kéo dài quá hạn này |
| user_agent | VARCHAR(255) | NULL | Để biết phiên trên máy nào |

Index: `INDEX (user_id)`, `INDEX (expires_at)` (để dọn phiên hết hạn).

### `user_settings`

Thay cho các trường cài đặt trong localStorage (`tlim`, `sec`, `vbai`).

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| user_id | INT UNSIGNED | PK, FK → users.id, ON DELETE CASCADE | |
| time_limit_sec | TINYINT UNSIGNED | NOT NULL, mặc định 0 | Giây cho mỗi câu, 0 là không giới hạn |
| last_section | VARCHAR(16) | NULL | `hira`, `kata`, `vocab`: mở lại đúng chỗ |
| last_lesson_id | INT UNSIGNED | NULL, FK → lessons.id, ON DELETE SET NULL | Bài từ vựng đang chọn |
| door_animation | BOOLEAN | NOT NULL, mặc định 1 | Bật/tắt animation cửa khi vào app ([04-door-animation.md](04-door-animation.md)) |
| updated_at | DATETIME | NOT NULL | |

## Nhóm 3: Tiến độ

### `item_stats`

Thống kê của một người với một chữ kana hoặc một từ. Thay cho `s`, `n`, `v` trong localStorage. Đây là **trạng thái hiện tại**, BE cập nhật mỗi khi nhận câu trả lời. Lịch sử đầy đủ nằm ở `answer_logs`.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| user_id | INT UNSIGNED | PK, FK → users.id, ON DELETE CASCADE | |
| item_type | ENUM('kana','word') | PK | |
| item_key | VARCHAR(16) | PK | Kana: ký tự (`ア`). Từ: id dạng chuỗi (`17`) |
| weakness | TINYINT UNSIGNED | NOT NULL, mặc định 0 | 0–6. Sai +2, đúng −1 (giữ quy tắc hiện tại). ≥ 3 là "chữ hay sai" |
| correct | INT UNSIGNED | NOT NULL, mặc định 0 | Số lần đúng. Với kana, đây cũng là tiến độ tới mục tiêu 50 lần |
| wrong | INT UNSIGNED | NOT NULL, mặc định 0 | |
| last_answered_at | DATETIME | NULL | |
| mastered_at | DATETIME | NULL | Lần đầu đạt mục tiêu (kana: 50 lần đúng). Dùng cho điểm "từ mới thuộc" ở bảng xếp hạng |
| next_review_at | DATETIME | NULL | Chừa cho SRS, chưa dùng |

Index: `INDEX (user_id, item_type, weakness)` (lấy danh sách chữ hay sai).

### `completions`

Bài đã học xong. Thay cho `done` và `vdone` trong localStorage.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| user_id | INT UNSIGNED | PK, FK → users.id, ON DELETE CASCADE | |
| kind | ENUM('kana_lesson','vocab_group') | PK | |
| item_key | VARCHAR(32) | PK | Kana: id bài ở FE (`b0`, `d1`, `y2`; hiragana có thêm `h-`: `h-b0`). Từ vựng: `<số bài>-<vị trí nhóm>` (`1-2`) |
| completed_at | DATETIME | NOT NULL | Lần đầu xong |

### `study_sessions`

Một lượt học hoặc kiểm tra: một round điền/ghép kana, một bài kiểm tra, một nhóm từ vựng. Kỷ lục (`best`, `test`, `vtests` trong localStorage) **không lưu riêng** mà tính từ bảng này.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | |
| client_id | CHAR(36) | NOT NULL | UUID do FE tạo, chống ghi trùng khi gửi lại (xem 02-api). Lượt `import` dùng UUID do BE tạo |
| user_id | INT UNSIGNED | FK → users.id, ON DELETE CASCADE | |
| course_id | SMALLINT UNSIGNED | FK → courses.id | |
| mode | VARCHAR(24) | NOT NULL | Xem bảng dưới |
| scope | VARCHAR(32) | NOT NULL | Kana: `hira` hoặc `kata`. Từ vựng: số bài (`1`) |
| total | SMALLINT UNSIGNED | NOT NULL | Số câu |
| correct | SMALLINT UNSIGNED | NOT NULL | Số câu đúng |
| score | INT UNSIGNED | NOT NULL | `kana_fill`, `kana_match`: điểm round như FE đang tính. Các bài kiểm tra: phần trăm 0–100 |
| record_eligible | BOOLEAN | NOT NULL | Round "luyện cả bảng" (hơn 20 chữ) không được tính kỷ lục |
| source | ENUM('app','import') | NOT NULL, mặc định 'app' | `import`: tạo ra khi chuyển dữ liệu localStorage |
| started_at | DATETIME | NOT NULL | |
| finished_at | DATETIME | NOT NULL | |

Index: `UNIQUE (user_id, client_id)`, `INDEX (user_id, mode, scope, finished_at)`, `INDEX (finished_at)`.

Giá trị `mode` (đúng với các chế độ FE đang có):

| mode | Màn hình | Kỷ lục suy ra |
|---|---|---|
| `kana_learn` | Kana: học bài mới | Không |
| `kana_fill` | Kana: điền romaji | Điểm cao nhất (`record_eligible = 1`) theo scope |
| `kana_match` | Kana: ghép cặp | Như trên, chung kỷ lục với `kana_fill` |
| `kana_test` | Kana: kiểm tra | Lần gần nhất và % cao nhất theo scope |
| `vocab_learn` | Từ vựng: học một nhóm | Không |
| `vocab_test` | Từ vựng: kiểm tra một bài | Lần gần nhất và % cao nhất theo bài |

### `answer_logs`

Một câu trả lời. **Chỉ thêm, không sửa, không xóa.** Là nguồn dữ liệu cho bảng xếp hạng, streak và thống kê sau này.

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | |
| session_id | BIGINT UNSIGNED | FK → study_sessions.id, ON DELETE CASCADE | |
| user_id | INT UNSIGNED | FK → users.id | Lặp lại từ session, để truy vấn xếp hạng không phải join |
| item_type | ENUM('kana','word') | NOT NULL | |
| item_key | VARCHAR(16) | NOT NULL | |
| exercise_type | VARCHAR(16) | NOT NULL | Dạng câu hỏi, xem dưới |
| is_correct | BOOLEAN | NOT NULL | Giai đoạn 1: FE gửi lên (D11) |
| answer | VARCHAR(100) | NULL | Người dùng trả lời gì: romaji đã gõ, id từ đã chọn, ký tự đã ghép. NULL khi hết giờ |
| time_ms | INT UNSIGNED | NULL | Thời gian trả lời |
| answered_at | DATETIME(3) | NOT NULL | |

Index: `INDEX (user_id, answered_at)`, `INDEX (answered_at)`, `INDEX (session_id)`.

Giá trị `exercise_type`:

| Giá trị | Nghĩa |
|---|---|
| `kana_type` | Thấy chữ kana, gõ romaji |
| `kana_choose` | Thấy chữ kana, chọn romaji |
| `kana_match` | Ghép chữ kana với romaji |
| `kana_learn` | Câu hỏi trong phần học bài mới |
| `vocab_v2j` | Thấy nghĩa tiếng Việt, chọn từ tiếng Nhật |
| `vocab_j2v` | Thấy từ tiếng Nhật, chọn nghĩa |
| `vocab_type` | Gõ romaji của từ |
| `vocab_match` | Ghép từ với nghĩa |
| `vocab_read` | Chữ Hán đọc là gì (đang tắt vì `SHOW_KANJI = false`) |

Thêm dạng bài mới chỉ cần thêm một giá trị, không phải sửa cấu trúc bảng.

## Ánh xạ localStorage → bảng

Dùng khi chuyển dữ liệu cũ (luồng ở [03-flows.md](03-flows.md#3-chuyển-dữ-liệu-cũ-từ-localstorage)). Key `katakana-dojo-v3`:

| Trường localStorage | Bảng | Cách chuyển |
|---|---|---|
| `s[k]` = `{s, c, w}` | `item_stats` (`kana`, k) | `weakness = s`, `wrong = w` |
| `n[k]` | `item_stats` (`kana`, k) | `correct = max(c, n)` (site cũ có thể lệch hai số này) |
| `v[id]` = `{s, c, w}` | `item_stats` (`word`, id) | Như kana. Bỏ qua id không có trong `words` |
| `done[id]` | `completions` (`kana_lesson`, id) | `completed_at` = thời điểm chuyển |
| `vdone['1-2']` | `completions` (`vocab_group`, `1-2`) | Như trên |
| `best`, `hira.best` | `study_sessions` | Một dòng `kana_fill`, scope `kata` / `hira`, `source='import'`, `record_eligible=1` |
| `test`, `hira.test` = `{ok, n, best}` | `study_sessions` | Hai dòng `kana_test`: một cho lần gần nhất (`ok/n`), một cho % cao nhất nếu khác |
| `vtests[bai]` | `study_sessions` | Như `test`, mode `vocab_test`, scope = số bài |
| `tlim`, `sec`, `vbai` | `user_settings` | `vbai` đổi thành `lessons.id` |

Dữ liệu chuyển sang **không** tạo dòng `answer_logs`, nên không được tính điểm xếp hạng. Như vậy ai cũng bắt đầu bảng xếp hạng từ 0.

## Cần bổ sung trước khi làm 1c

Các phần thêm sau khi viết nhóm 3 chưa có chỗ lưu ở BE. Đây là **khoảng trống**, chưa phải thiết kế đã duyệt.

| # | Khoảng trống | Vì sao |
|---|---|---|
| M1 | `item_stats.item_type`, `answer_logs.item_type` chỉ có `kana`, `word` | Trang Ngữ pháp có thêm tiến độ `conj` (chia động từ) và `sent` (ghép câu) |
| M2 | `item_key` là VARCHAR(16) (`item_stats`, `answer_logs`) | Khóa `sent` là cả câu kana (tới 300 ký tự), khóa `conj` dạng `たべます:te` có thể dài hơn 16. Collation mặc định còn coi は, ば, ぱ và hiragana, katakana là bằng nhau: phải dùng `utf8mb4_bin` cho mọi khóa kana |
| M3 | Bảng `mode`, `exercise_type` chưa có giá trị cho chia động từ, ghép câu | Như M1 |
| M4 | `user_settings` chưa có cột sáng/tối (`kd-theme`), cách học và dạng câu hỏi (`vmode`, `vq`, `vtm`) | 05-ui nói sẽ chuyển từ localStorage lên |
| M5 | Bảng ánh xạ localStorage chưa có `vmode`, `vq`, `vtm`, `sent`, `conj` | Chuyển dữ liệu cũ sẽ bỏ sót |
| M6 | Mục tiêu "thuộc" của **từ vựng** chưa ghi rõ (`mastered_at` chỉ ghi kana 50 lần) | App đang hiện x/50 cho từ. Liên quan điểm +5 ở 06 và câu hỏi R4 ở [09](09-learning-ux.md) |
