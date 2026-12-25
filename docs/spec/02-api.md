# 02. API

| | |
|---|---|
| Trạng thái | Auth, nội dung, `app-config`: **đã code**. Tiến độ (1c) và bảng xếp hạng (3): **đã thiết kế, chưa code** |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [01](01-data-model.md), [08](08-public-learning.md) (quyền khi học tự do) |

## Quy ước chung

- Mọi endpoint nằm dưới `/api`. Trên production, FE và BE chung domain `https://kotoba.entetsu.org`; Apache chuyển `/api/*` sang BE (D4).
- JSON, tên trường **camelCase** (DB dùng snake_case, TypeORM tự đổi).
- Thời gian trong JSON: chuỗi ISO 8601 có `Z` (UTC).
- Xác thực bằng cookie phiên `__Host-sid` (D3), do `@nestjs/authentication` đặt. Mọi endpoint **cần đăng nhập**, trừ những cái ghi "Công khai". Khi `PUBLIC_LEARNING=1`, các endpoint nội dung học (`/api/courses…`, `/api/drills`) không cần đăng nhập (08). Thiếu hoặc sai cookie thì trả `401 UNAUTHENTICATED`.
- Kiểm tra dữ liệu đầu vào bằng schema zod (`@Body({ schema })`). Trường lạ bị từ chối (`z.strictObject`).
- Swagger tại `/api/docs`, **chỉ bật khi chạy dev**.

### Định dạng lỗi

```json
{ "statusCode": 409, "code": "USERNAME_TAKEN", "message": "Username đã có người dùng" }
```

FE dựa vào `code` để hiện thông báo, không dựa vào `message`.

| code | HTTP | Khi nào |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Dữ liệu gửi lên sai định dạng. Kèm `errors: [{ field, message }]` |
| `UNAUTHENTICATED` | 401 | Chưa đăng nhập, hoặc phiên đã hết hạn |
| `INVALID_CREDENTIALS` | 401 | Sai username hoặc mật khẩu (không nói rõ sai cái nào) |
| `EMPLOYEE_NOT_FOUND` | 404 | Họ tên không có trong danh sách, hoặc người đó đã ngừng hoạt động |
| `NOT_FOUND` | 404 | Không có tài nguyên (course, bài…) |
| `EMPLOYEE_ALREADY_REGISTERED` | 409 | Nhân viên này đã có tài khoản |
| `USERNAME_TAKEN` | 409 | Username đã có người dùng |
| `REGISTER_CLOSED` | 403 | Đang học tự do (`PUBLIC_LEARNING=1`, spec 08): không mở đăng ký |
| `ALREADY_IMPORTED` | 409 | Dữ liệu localStorage đã chuyển rồi |
| `TOO_MANY_REQUESTS` | 429 | Thử đăng nhập/đăng ký quá nhiều lần |
| `FORBIDDEN` | 403 | Đã đăng nhập nhưng không có quyền (API soạn bài khi `canEdit = false`, hoặc việc chỉ admin được làm) |
| `WORD_DUPLICATE` | 409 | Soạn bài: bài đã có từ cùng kana. Kèm `wordId` |
| `WORD_HAS_KANJI` | 409 | Soạn bài: đổi kana của từ có kanji (chỉ sửa được nghĩa, nhóm) |
| `LESSON_LIMIT` | 409 | Soạn bài: hết số bài (bài 1–99, chủ đề từ 100) |

## Danh sách endpoint

| Method | Path | Cần đăng nhập | Giai đoạn | Mục đích |
|---|---|---|---|---|
| GET | `/api/health` | Không | có rồi | Kiểm tra BE còn sống |
| GET | `/api/app-config` | Không | 08 | `{ publicLearning }`: FE biết có cần đăng nhập không ([08-public-learning.md](08-public-learning.md)) |
| POST | `/api/auth/check-name` | Không | 1b | Bước 1 đăng ký: kiểm tra họ tên, lấy cách xưng hô |
| POST | `/api/auth/register` | Không | 1b | Bước 2 đăng ký: tạo tài khoản |
| POST | `/api/auth/login` | Không | 1b | Đăng nhập |
| POST | `/api/auth/logout` | Có | 1b | Đăng xuất |
| GET | `/api/auth/me` | Có | 1b | Người đang đăng nhập |
| GET | `/api/courses` | Có (*) | 1a | Danh sách course |
| GET | `/api/courses/:code/lessons` | Có (*) | 1a | Toàn bộ bài, nhóm và từ của một course |
| GET | `/api/drills` | Có (*) | 7c-2 | Bài luyện Chia động từ, mẫu câu theo thể, câu ghép theo bài ([07-content-editor.md](07-content-editor.md), mục "7c-2, 7c-3") |
| GET | `/api/me/progress` | Có | 1c | Toàn bộ tiến độ và cài đặt |
| PATCH | `/api/me/settings` | Có | 1c | Đổi cài đặt |
| PATCH | `/api/me/profile` | Có | 1c | Đổi biệt danh, cách hiện tên |
| POST | `/api/me/import-local` | Có | 1c | Chuyển dữ liệu localStorage lên một lần |
| POST | `/api/study-sessions` | Có | 1c | Gửi kết quả một lượt học |
| GET | `/api/leaderboard` | Có | 3 | Bảng xếp hạng (chi tiết ở spec giai đoạn 3) |
| | `/api/admin/…` | Admin | 7 | Soạn bài: xem [07-content-editor.md](07-content-editor.md), mục "API" |

(*) Không cần khi `PUBLIC_LEARNING=1`; cờ tắt thì cần.

Endpoint cũ `GET /api/minna/lessons` bị bỏ, thay bằng `/api/courses/ja-vi/lessons`.

## Auth

### `POST /api/auth/check-name` (Công khai)

Bước 1 của đăng ký. Không tạo gì trong DB, chỉ cho FE biết tên có khớp không để chào người dùng trước khi họ đặt username/password.

Request: `{ "fullName": "nguyen tan tai" }` (1–50 ký tự, BE chuẩn hóa theo quy tắc ở 01-data-model)

Response `200`:

```json
{ "greetingName": "anh Tài", "fullName": "Nguyễn Tấn Tài", "level": "N5" }
```

`level` để FE hiện màu đai ở bước 2 (05-ui, "Đai theo trình độ").

Lỗi: `VALIDATION_FAILED`, `EMPLOYEE_NOT_FOUND`, `EMPLOYEE_ALREADY_REGISTERED`, `TOO_MANY_REQUESTS`.

Endpoint này cho biết một cái tên có trong danh sách hay không. Chấp nhận được vì app nội bộ và không có dữ liệu nhạy cảm; giới hạn số lần thử để không dò cả danh sách được.

### `POST /api/auth/register` (Công khai)

Request:

```json
{
  "fullName": "nguyen tan tai",
  "username": "tai.nguyen",
  "password": "matkhau123",
  "nickname": "Tài"
}
```

| Trường | Bắt buộc | Kiểm tra |
|---|---|---|
| fullName | Có | 1–50 ký tự. BE kiểm tra lại như `check-name`, không tin kết quả bước 1 |
| username | Có | 1–50 ký tự, không giới hạn loại ký tự; đổi thành chữ thường |
| password | Có | 1–50 ký tự |
| nickname | Không | 1–50 ký tự |

Response `201`, kèm header `Set-Cookie: __Host-sid=...` (người dùng được đăng nhập luôn):

```json
{
  "user": {
    "id": 7,
    "username": "tai.nguyen",
    "fullName": "Nguyễn Tấn Tài",
    "greetingName": "anh Tài",
    "nickname": "Tài",
    "level": "N5",
    "leaderboardName": "full_name",
    "role": "learner",
    "canEdit": false,
    "localImported": false
  },
  "welcomeMessage": "Chào anh Tài! Cùng chinh phục N5 nào 🎉"
}
```

Lỗi: `VALIDATION_FAILED`, `EMPLOYEE_NOT_FOUND`, `EMPLOYEE_ALREADY_REGISTERED`, `USERNAME_TAKEN`, `TOO_MANY_REQUESTS`.

### `POST /api/auth/login` (Công khai)

Request: `{ "username": "tai.nguyen", "password": "matkhau123" }`

Response `200`, kèm `Set-Cookie`: `{ "user": { …như trên } }`

Lỗi: `VALIDATION_FAILED`, `INVALID_CREDENTIALS`, `TOO_MANY_REQUESTS`. Nhân viên đã ngừng hoạt động (`employees.is_active = 0`) cũng trả `INVALID_CREDENTIALS`.

### `POST /api/auth/logout`

Xóa phiên trong DB và xóa cookie. Response `204`. Gọi khi chưa đăng nhập cũng trả `204`.

### `GET /api/auth/me`

Response `200`: `{ "user": { …như trên } }`. FE gọi khi mở app để biết đã đăng nhập chưa.

## Nội dung

### `GET /api/courses`

```json
[{ "code": "ja-vi", "name": "Tiếng Nhật", "targetLang": "ja", "uiLang": "vi" }]
```

### `GET /api/courses/:code/lessons`

Trả toàn bộ nội dung của course trong một lần. Bỏ bài nháp và từ, mẫu câu bị ẩn. Từ 07, mỗi bài có thêm `kind`, `patterns: [{ id, structure, meaning, note, examples }]`; mỗi từ có thêm `note`, `irregular` (ví dụ dưới lược bớt). FE tải một lần khi mở app.

```json
[
  {
    "id": 1,
    "no": 1,
    "title": "Bài 1: はじめまして",
    "groups": [
      {
        "id": 1,
        "position": 0,
        "name": "Đại từ nhân xưng",
        "words": [
          { "id": 0, "position": 0, "markup": "{私|わたし}", "romaji": "watashi", "meaning": "tôi", "audioUrl": null }
        ]
      }
    ]
  }
]
```

Bài sắp theo `no`, nhóm theo `position`, từ theo `position`. `position` của từ là thứ tự trong **cả bài** (không phải trong nhóm), để FE xếp lại danh sách từ của bài. Lỗi: `NOT_FOUND` khi sai `code`.

## Tiến độ

### `GET /api/me/progress`

FE gọi một lần sau khi đăng nhập, giữ trong bộ nhớ, cập nhật từ response của `POST /api/study-sessions`.

```json
{
  "settings": { "timeLimitSec": 0, "lastSection": "kata", "lastLessonId": 1 },
  "stats": {
    "kana": { "ア": { "weakness": 0, "correct": 52, "wrong": 3 } },
    "word": { "17": { "weakness": 4, "correct": 2, "wrong": 3 } }
  },
  "completions": {
    "kanaLesson": ["b0", "b1", "h-b0"],
    "vocabGroup": ["1-0", "1-1"]
  },
  "records": {
    "kana": {
      "kata": { "bestRound": 180, "lastTest": { "correct": 40, "total": 46, "pct": 87 }, "bestTestPct": 91 },
      "hira": { "bestRound": 0, "lastTest": null, "bestTestPct": 0 }
    },
    "vocab": {
      "1": { "lastTest": { "correct": 18, "total": 20, "pct": 90 }, "bestTestPct": 90 }
    }
  }
}
```

`records` là số liệu BE tính từ `study_sessions` (xem bảng `mode` ở 01-data-model).

### `PATCH /api/me/settings`

Gửi trường nào thì đổi trường đó: `{ "timeLimitSec": 10 }`, `{ "lastSection": "vocab", "lastLessonId": 2 }`.

| Trường | Kiểm tra |
|---|---|
| timeLimitSec | 0–60 |
| lastSection | `hira`, `kata`, `vocab` |
| lastLessonId | id bài có thật, hoặc `null` |

Response `200`: `{ "settings": { … } }`

`user_settings.door_animation` (01) chưa có trong request này: thêm `doorAnimation` khi làm 1c, cùng các cài đặt ở mục M4 của 01.

### `PATCH /api/me/profile`

`{ "nickname": "Tài", "leaderboardName": "nickname" }`. Response `200`: `{ "user": { … } }`.

Chọn `leaderboardName = "nickname"` mà chưa có biệt danh thì trả `VALIDATION_FAILED`.

### `POST /api/me/import-local`

Gửi nguyên đối tượng localStorage `katakana-dojo-v3`, sau khi FE đã chạy hàm `load()` hiện có (hàm này đã sửa các định dạng cũ hơn).

```json
{ "data": { "s": { "ア": { "s": 0, "c": 50, "w": 2 } }, "n": { "ア": 50 }, "done": { "b0": true }, "best": 180, "hira": { "best": 0 }, "v": {}, "vdone": {}, "vtests": {}, "tlim": 0, "sec": "kana" } }
```

`sec` trong localStorage là `kana` (Katakana), `hira`, `vocab` hoặc `grammar`; khác với `lastSection` của API.

BE chuyển theo bảng ánh xạ ở 01-data-model. Trường lạ, id từ không tồn tại hoặc giá trị sai kiểu thì bỏ qua, không báo lỗi (dữ liệu cũ có thể bẩn).

Response `200`: giống `GET /api/me/progress`, cộng thêm `"imported": { "kana": 46, "words": 30, "completions": 5, "sessions": 3 }`.

Lỗi: `ALREADY_IMPORTED`. Giới hạn kích thước body 512 KB.

### `POST /api/study-sessions`

FE gửi **một lần khi kết thúc** một lượt (round kana, bài kiểm tra, nhóm từ vựng), không gửi từng câu.

```json
{
  "clientId": "5f0c1a7e-3b1d-4e0a-9f53-0c2a1d6b9e44",
  "courseCode": "ja-vi",
  "mode": "kana_fill",
  "scope": "kata",
  "recordEligible": true,
  "score": 180,
  "startedAt": "2026-12-16T02:10:00.000Z",
  "finishedAt": "2026-12-16T02:12:31.000Z",
  "completes": null,
  "answers": [
    { "itemType": "kana", "itemKey": "ア", "exerciseType": "kana_type", "isCorrect": true, "answer": "a", "timeMs": 1830, "answeredAt": "2026-12-16T02:10:04.120Z" },
    { "itemType": "kana", "itemKey": "シ", "exerciseType": "kana_type", "isCorrect": false, "answer": "tsu", "timeMs": 2950, "answeredAt": "2026-12-16T02:10:09.004Z" }
  ]
}
```

| Trường | Ghi chú |
|---|---|
| clientId | UUID do FE tạo. Gửi lại cùng `clientId` (do mạng lỗi rồi thử lại) thì BE không ghi lần hai mà trả lại kết quả cũ (`UNIQUE (user_id, client_id)`) |
| mode, scope | Theo bảng `mode` ở 01-data-model |
| completes | Bài vừa học xong, nếu có: `{ "kind": "kana_lesson", "itemKey": "b0" }` |
| answers | 0–500 câu. Lượt `kana_learn` / `vocab_learn` có thể không có câu nào |

BE làm trong **một transaction**:

1. Ghi `study_sessions`, rồi các `answer_logs`.
2. Cập nhật `item_stats` của từng câu theo thứ tự `answeredAt` (đúng: `weakness − 1`, `correct + 1`; sai: `weakness + 2`, `wrong + 1`; giới hạn 0–6). Ghi `mastered_at` nếu vừa đạt mục tiêu.
3. Ghi `completions` nếu có `completes` (đã có thì giữ nguyên ngày cũ).

Response `201`:

```json
{
  "sessionId": 1042,
  "stats": {
    "kana": { "ア": { "weakness": 0, "correct": 53, "wrong": 3 }, "シ": { "weakness": 3, "correct": 10, "wrong": 6 } }
  },
  "record": { "isNew": true, "previous": 150 }
}
```

`stats` chỉ gồm các chữ/từ có trong lượt này. `record` có khi lượt đó có kỷ lục (`kana_fill`, `kana_match`, các bài kiểm tra).
