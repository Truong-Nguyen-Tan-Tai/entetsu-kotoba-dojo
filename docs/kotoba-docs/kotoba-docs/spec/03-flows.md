# 03. Các luồng chính

| | |
|---|---|
| Trạng thái | Luồng 1, 2, 5: **đã code**. Luồng 3, 4 (1c): **đã duyệt, chưa code**. Đăng ký tự do (H1–H4): **tạm gác** |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [01](01-data-model.md), [02](02-api.md), [08](08-public-learning.md) |

> **Đang chạy ở chế độ học tự do** (`PUBLIC_LEARNING=1`, 08): chỉ admin đăng nhập, ở `/admin/login`; không mở đăng ký; tiến độ lưu localStorage. Luồng 1, 2 (phần người học), 3 và 4 chỉ áp dụng khi cờ **tắt**.

## 1. Đăng ký

```mermaid
sequenceDiagram
  actor U as Người dùng
  participant FE
  participant BE
  participant DB

  U->>FE: Mở /register, bước 1: gõ họ tên
  FE->>BE: POST /api/auth/check-name
  BE->>DB: Chuẩn hóa tên, tìm employees theo name_key
  alt Không khớp, hoặc is_active = 0
    BE-->>FE: 404 EMPLOYEE_NOT_FOUND
    FE->>U: "Không tìm thấy tên trong danh sách. Kiểm tra lại cách viết hoặc báo người quản lý"
  else Người này đã có tài khoản
    BE-->>FE: 409 EMPLOYEE_ALREADY_REGISTERED
    FE->>U: Gợi ý đăng nhập
  else Khớp
    BE-->>FE: greetingName
    FE->>U: Bước 2: "Chào anh Tài! Đặt tài khoản để bắt đầu nhé"
  end
  U->>FE: Nhập username, mật khẩu, biệt danh
  FE->>FE: Kiểm tra định dạng (giống quy tắc ở BE)
  FE->>BE: POST /api/auth/register (gửi lại cả họ tên)
  BE->>DB: Kiểm tra lại họ tên như bước 1
  alt Không khớp, hoặc is_active = 0
    BE-->>FE: 404 EMPLOYEE_NOT_FOUND
  else Đã có users.employee_id này
    BE-->>FE: 409 EMPLOYEE_ALREADY_REGISTERED
  else Username đã có
    BE-->>FE: 409 USERNAME_TAKEN
  else Hợp lệ
    BE->>BE: Hash mật khẩu (scrypt)
    BE->>DB: Transaction: INSERT users, user_settings, auth_sessions
    BE->>DB: Lấy lời chúc (xem dưới)
    BE-->>FE: 201 + Set-Cookie + user + welcomeMessage
    FE->>U: Màn hình chào mừng với lời chúc
    FE->>FE: Có dữ liệu localStorage cũ? Chạy luồng 3
    FE->>U: Vào trang chủ
  end
```

Hai người đăng ký cùng lúc với cùng họ tên hoặc cùng username: ràng buộc UNIQUE của DB chặn người thứ hai, BE đổi lỗi DB thành 409 tương ứng.

**Chọn lời chúc** (không có if/else theo tên người, D7):

1. `employees.welcome_message` khác NULL: dùng câu này.
2. Không thì chọn ngẫu nhiên một câu đang hoạt động trong `welcome_messages` có `level` = level của nhân viên.
3. Không có câu nào: chọn ngẫu nhiên trong các câu `level = '*'`.
4. Thay `{name}` bằng `greeting_name` (ví dụ `anh Tài`).

**Có người đăng ký nhầm tên người khác:** người thật sẽ gặp lỗi `EMPLOYEE_ALREADY_REGISTERED` và báo người quản lý. Người quản lý xóa tài khoản sai trong DB (tiến độ của tài khoản đó bị xóa theo), người thật đăng ký lại.

### Đăng ký tự do (cờ `REGISTER_OPEN`, tạm gác)

Chủ dự án yêu cầu 18/12/2026: có công tắc cho người **không có trong danh sách nhân viên** cũng đăng ký được.

- Bật: `REGISTER_OPEN=1` trong `.env` của BE rồi restart. Tắt: xóa dòng đó rồi restart. Tắt rồi thì tài khoản đã tạo vẫn đăng nhập bình thường, chỉ không ai đăng ký tự do thêm được.
- Tên **có** trong danh sách: như cũ (lời chào, trình độ, lời chúc theo danh sách).
- Tên **không** có trong danh sách, khi cờ bật: BE tạo luôn một dòng `employees` cho người đó lúc đăng ký (bước 2), rồi tạo tài khoản như thường:

| Cột | Giá trị |
|---|---|
| `full_name`, `name_key` | Tên đã gõ |
| `greeting_name` | `bạn` + chữ cuối của tên: `Trương Văn Nam` → `bạn Nam` |
| `level` | `N5` (đai trắng) |
| `welcome_message` | NULL: lời chúc chọn ngẫu nhiên như mục "Chọn lời chúc" |
| `self_registered` | **cột mới**, `1`: biết ai tự đăng ký |

- Bước 1 (`check-name`) trả thêm `listed: false`; bước 2 hiện "Chào bạn Nam! Tên bạn chưa có trong danh sách nhân viên, vẫn đăng ký được."
- Tên có trong danh sách nhưng `is_active = 0` (đã nghỉ): vẫn `404 EMPLOYEE_NOT_FOUND`, kể cả khi cờ bật.
- Sau này thêm người đó vào file danh sách rồi chạy `seed:employees`: lệnh cập nhật đúng dòng đó theo tên (lời chào, trình độ thật) và đặt `self_registered = 0`.

| # | Câu hỏi | Đề xuất |
|---|---|---|
| H1 | Người ngoài danh sách: lời chào `bạn <tên>`, trình độ N5? | Có |
| H2 | Thêm cột `employees.self_registered` để biết ai tự đăng ký? | Có |
| H3 | Bước 2 có dòng báo "tên chưa có trong danh sách"? | Có |
| H4 | Người đã nghỉ (`is_active = 0`) vẫn bị chặn khi cờ bật? | Có |

## 2. Đăng nhập và phiên

**Đăng nhập:**

1. `POST /api/auth/login`. BE tìm user theo username (chữ thường), kiểm tra `employees.is_active` và so mật khẩu (`PasswordHasher.verify`). Username không tồn tại thì vẫn so với một hash giả, để thời gian trả lời không lộ ra username nào có thật.
2. Sai bất kỳ điều gì: `401 INVALID_CREDENTIALS`, cùng một thông báo.
3. Đúng: tạo token ngẫu nhiên 32 byte, lưu SHA-256 của nó vào `auth_sessions`, cập nhật `last_login_at`, trả cookie.

**Cookie `__Host-sid`:** `HttpOnly; Secure; SameSite=Lax; Path=/`, do `@nestjs/authentication` đặt. Trình duyệt nhận cookie `Secure` cả từ `http://localhost`, nên chạy dev qua `npm run dev` vẫn dùng được. Chỉ khi chạy http trên host khác localhost mới cần `SESSION_COOKIE_SECURE=false` (cookie khi đó tên là `sid`). Package cũng từ chối đăng nhập gửi từ trang của site khác (403), chống CSRF.

**Mỗi request cần đăng nhập** (một guard dùng chung cho cả app):

1. Đọc cookie, tính SHA-256, tìm trong `auth_sessions` có `expires_at > now`.
2. Không thấy: `401 UNAUTHENTICATED`.
3. Thấy: gắn user vào request (user đọc cùng câu truy vấn với phiên). Nhân viên đã ngừng hoạt động thì phiên bị xóa, trả 401.
4. **Thời hạn:** 30 ngày không dùng thì phiên hết hạn; mỗi lần dùng đẩy mốc này lùi lại (`last_active_at`, ghi tối đa 1 lần/giờ để không ghi DB ở mọi request). Dù dùng liên tục, phiên cũng hết sau 365 ngày.

**Đăng xuất:** xóa dòng `auth_sessions`, gửi cookie rỗng có `Max-Age=0`.

**Dọn phiên hết hạn:** mỗi lần đăng nhập, xóa các phiên đã hết hạn của chính user đó. Không cần cron.

**Giới hạn thử:** `check-name`, `register`, `login` tối đa 30 lần mỗi phút cho mỗi IP (`@nestjs/throttler`). Cả văn phòng có thể chung một IP, nên để 30 thay vì 10, đủ cho cả phòng đăng ký cùng lúc. BE đọc IP thật từ `X-Forwarded-For` của Apache (`trust proxy` chỉ tin loopback).

**Quên mật khẩu** (tạm thời, chưa có màn hình admin): người quản lý chạy lệnh trên server `npm run user:reset-password -- <username>`. Lệnh in ra mật khẩu tạm và xóa mọi phiên của user đó. Người dùng đổi lại mật khẩu sau (màn hình đổi mật khẩu thuộc giai đoạn 2).

**Ở FE:**

- Khi mở app, gọi `GET /api/auth/me`. `401` thì chuyển tới `/login`, nhớ trang đang định mở để quay lại sau khi đăng nhập.
- Mọi request nhận `401` giữa chừng (phiên hết hạn) cũng chuyển tới `/login`.
- `/login` và `/register` là hai trang duy nhất không cần đăng nhập.

## 3. Chuyển dữ liệu cũ từ localStorage

Chạy **một lần cho mỗi tài khoản**, ngay sau lần đăng nhập/đăng ký đầu tiên trên một máy có dữ liệu cũ.

```mermaid
flowchart TD
  A[Đăng nhập xong] --> B{user.localImported?}
  B -- true --> Z[Dùng dữ liệu BE]
  B -- false --> C{localStorage có katakana-dojo-v3?}
  C -- không --> Z
  C -- có --> D[Hỏi: Chuyển tiến độ trên máy này vào tài khoản?]
  D -- Bỏ qua --> Z
  D -- Đồng ý --> E[POST /api/me/import-local]
  E -- 200 --> F[Đổi tên key thành katakana-dojo-v3.imported]
  E -- 409 ALREADY_IMPORTED --> F
  F --> Z
```

- Hỏi trước khi chuyển, vì máy dùng chung có thể chứa tiến độ của người khác.
- Không xóa localStorage mà **đổi tên key**, để còn khôi phục được nếu việc chuyển có lỗi.
- Bấm "Bỏ qua" thì lần đăng nhập sau sẽ hỏi lại, cho tới khi tài khoản đã chuyển một lần.
- Cách chuyển từng trường: bảng ánh xạ cuối [01-data-model.md](01-data-model.md#ánh-xạ-localstorage--bảng).

**Giới hạn:** localStorage gắn với domain. Chỉ chuyển được dữ liệu đã học trên chính `kotoba.entetsu.org`. Tiến độ trên bản GitHub Pages hoặc trang katakana-dojo cũ nằm ở domain khác, nên không chuyển được. Với khoảng 18 người và app mới chạy vài ngày, chấp nhận mất phần này.

## 4. Học và lưu tiến độ

```mermaid
sequenceDiagram
  participant FE
  participant BE

  FE->>BE: GET /api/me/progress (sau khi đăng nhập)
  BE-->>FE: settings, stats, completions, records
  Note over FE: Giữ trong bộ nhớ, thay cho useProgress đọc localStorage
  loop Mỗi câu trả lời
    FE->>FE: Cập nhật stats trong bộ nhớ ngay (để chọn câu tiếp và tô màu không phải chờ mạng)
    FE->>FE: Thêm câu vào danh sách answers của lượt
  end
  FE->>BE: POST /api/study-sessions (khi kết thúc lượt)
  BE-->>FE: stats chính thức của các chữ/từ trong lượt, record
  FE->>FE: Ghi đè stats trong bộ nhớ bằng số của BE
```

- **Thuật toán chọn câu** (chữ hay sai ra nhiều hơn) vẫn chạy ở FE, dùng `stats` lấy từ BE.
- **Quy tắc cập nhật stats** có ở cả FE (để hiện ngay) và BE (số chính thức). Hai bên phải giống nhau; viết unit test cho cả hai với cùng bộ dữ liệu mẫu.
- **Gửi lỗi** (mất mạng, server khởi động lại): FE lưu lượt đó vào localStorage key `kd-pending-sessions`, thử gửi lại khi mở app hoặc khi có mạng. Gửi lại an toàn nhờ `clientId`.
- **Bỏ ngang giữa lượt** (đóng tab, chuyển trang): các câu đã trả lời của lượt đó không được lưu. Chấp nhận vì một lượt chỉ vài phút.
- **Cài đặt** (giới hạn giây, mục đang mở, bài đang chọn): FE gọi `PATCH /api/me/settings` khi người dùng đổi, có debounce 500 ms.
- **Hết phiên giữa lượt:** `POST` trả 401 thì lưu lượt vào `kd-pending-sessions`, chuyển tới `/login`, đăng nhập xong thì gửi lại. Pending chỉ gửi khi đúng user đã tạo ra nó (lưu kèm `userId`).

## 5. Deploy

### Sơ đồ trên server

```mermaid
flowchart LR
  B[Trình duyệt] -->|https| A[Apache kotoba.entetsu.org]
  A -->|/api/*| BE[NestJS, pm2, 127.0.0.1:3090]
  A -->|còn lại| FE[Nuxt, pm2, 127.0.0.1:3089]
  BE --> M[(MySQL của công ty)]
```

- Thêm vào vhost hiện có một `ProxyPass /api/ http://127.0.0.1:3090/api/` (đặt trước dòng chuyển `/` sang FE). Cổng 3090 chờ PM xác nhận (Q1).
- BE chỉ nghe trên `127.0.0.1`, không mở ra ngoài.
- pm2 thêm app thứ hai trong `ecosystem.config.cjs` hiện có: `cwd` là `BE`, chạy `dist/main.js`. File `.env` của BE chỉ nằm trên server.
- Migration chạy tự động khi BE khởi động (`migrationsRun: true`).
- Khi chạy dev trên máy: FE cấu hình `nitro.devProxy` chuyển `/api` sang `http://localhost:3001`, để FE và BE trông như chung một domain giống production.

### Nạp dữ liệu

| Dữ liệu | Cách nạp | Có trong git? |
|---|---|---|
| courses, lessons, lesson_groups, words | `npm run seed` (từ `BE/seed/minna.json`) | Có |
| welcome_messages | `npm run seed` (từ `BE/seed/welcome-messages.json`) | Có |
| employees | `npm run seed:employees -- <đường dẫn file>`: file JSON/CSV đặt trên server, ngoài thư mục repo | **Không** (D12) |

Các lệnh seed chạy lại nhiều lần không tạo dòng trùng.

### Thứ tự lên production

1. **1a:** deploy BE, thêm `ProxyPass /api`. Kiểm tra `https://kotoba.entetsu.org/api/health`. Sau đó (1a++) **bỏ basic auth** khỏi vhost (D2): trang và API công khai.
2. **1b, 1c:** deploy auth và tiến độ. Nạp employees. Một hai người thử đăng ký, học, đổi máy.
3. Thử xong: báo mọi người đăng ký.
