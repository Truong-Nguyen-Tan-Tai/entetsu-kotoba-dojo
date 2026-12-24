# Spec: Kotoba Dojo (にほんご どうじょう)

Tài liệu thiết kế của app. Đọc theo thứ tự:

| File | Nội dung |
|---|---|
| `README.md` (file này) | Mục tiêu, phạm vi, các quyết định đã chốt, lộ trình, câu hỏi còn mở |
| [01-data-model.md](01-data-model.md) | ERD và chi tiết từng bảng (MySQL) |
| [02-api.md](02-api.md) | Danh sách endpoint, request/response, mã lỗi |
| [03-flows.md](03-flows.md) | Luồng đăng ký, đăng nhập, lưu tiến độ, chuyển dữ liệu cũ từ localStorage, deploy |
| [04-door-animation.md](04-door-animation.md) | Animation cửa shoji mở khi vào app |
| [05-ui.md](05-ui.md) | Giao diện mới: màu xanh nhạt sáng/tối, header và menu sticky, trang chủ 4 ô |
| [06-leaderboard.md](06-leaderboard.md) | Bảng xếp hạng ở trang chủ và trong lúc làm bài (bản nháp, chờ duyệt) |
| [07-content-editor.md](07-content-editor.md) | Soạn bài trong app: nhập từ mới, số đếm, mẫu câu; chỉ admin; tìm từ theo nghĩa tiếng Việt (đã duyệt; 7a, 7a+, 7b, 7c-1 đã code); chia động từ và ghép câu từ file tự soạn (7c-2, 7c-3: chờ duyệt) |
| [08-public-learning.md](08-public-learning.md) | Học tự do không cần đăng nhập (công tắc `PUBLIC_LEARNING`), soạn bài ở `/admin` chỉ admin đăng nhập (đã duyệt, đã code) |

Trạng thái: **đã duyệt hướng đi** (16/12/2026). Chưa có code nào theo spec này.

**Việc tiếp theo:** làm **1b** (đăng ký, đăng nhập): BE và FE đã code và có test (FE thử với API giả), còn chạy thử với DB thật. **Không deploy BE 1b trước FE 1b**: từ 1b mọi API (cả từ vựng) cần đăng nhập, FE cũ sẽ không tải được từ vựng. U1–U4 trong [05-ui.md](05-ui.md) đã chốt; bài nghe theo giáo trình không làm (U4, vì bản quyền audio). Làm từng việc một theo thứ tự lộ trình ở mục 5; xong việc nào thì ghi "✅" cạnh tên giai đoạn trong bảng lộ trình.

## 1. Bối cảnh

- App học ngoại ngữ nội bộ, khoảng 18 người dùng. Dự án cá nhân nhưng làm theo quy trình chuẩn: spec trước, duyệt, rồi mới code.
- Hai bản (edition):
  - **Tiếng Nhật cho người Việt** (đang có): bảng chữ Hiragana/Katakana và từ vựng theo giáo trình Minna no Nihongo. Giao diện tiếng Việt.
  - **Tiếng Việt cho người Nhật** (chưa làm): dành cho sếp người Nhật, giao diện tiếng Nhật. Spec này chỉ *chừa chỗ* cho bản này (bảng `courses`), chưa thiết kế chi tiết.
- Trình độ người học: N5–N4. Chữ Hán đang ẩn (`SHOW_KANJI = false` ở FE), dữ liệu vẫn giữ chữ Hán.

## 2. Hiện trạng (tháng 12/2026)

| Phần | Công nghệ | Tình trạng |
|---|---|---|
| FE | Nuxt 4 + Vue 3 + TypeScript, SPA (`ssr:false`) | Đã deploy: `https://kotoba.entetsu.org` (pm2, cổng 3089, sau Apache; đã bỏ basic auth) |
| BE | NestJS 12 + TypeORM + MySQL | Có API từ vựng `/api/minna/lessons` (bài 1–3, 132 từ), **chưa deploy** |
| Dữ liệu từ vựng | `FE/app/data/ja/minna.ts`, bản sao trong DB của BE | FE vẫn đọc file của chính nó |
| Dữ liệu kana | `FE/app/data/ja/kana.ts` (mẹo nhớ, nhóm chữ dễ nhầm) | Chỉ có ở FE |
| Tiến độ học | localStorage, key `katakana-dojo-v3` | Mỗi máy một bản, mất khi đổi máy |

## 3. Phạm vi

**Trong phạm vi (giai đoạn 1–3):**

- Đăng nhập bằng username/password để biết ai đang học. Đăng ký có kiểm tra với danh sách nhân viên.
- Toàn bộ tiến độ học chuyển sang BE. Dữ liệu cũ trong localStorage được chuyển lên một lần.
- FE đọc từ vựng qua API.
- Ghi log từng câu trả lời; bảng xếp hạng tuần/tháng/tổng.
- Nghe phát âm (TTS), **không** chấm phát âm.

**Ngoài phạm vi (để sau, nhưng thiết kế không chặn):**

- Màn hình admin (quản lý nhân viên, nội dung). Trước mắt thao tác trực tiếp trên DB. Cột `role` đã có sẵn.
- Bản tiếng Việt cho người Nhật.
- SRS (ôn tập ngắt quãng). Cột `next_review_at` đã có sẵn.
- Chấm phát âm (SpeechRecognition, Azure).
- Mã mời, quên mật khẩu qua email. Quên mật khẩu tạm thời do người quản lý DB đặt lại.

## 4. Quyết định đã chốt

| # | Quyết định | Lý do |
|---|---|---|
| D1 | Dùng **MySQL** | Server công ty đã có MySQL. BE đã dùng MySQL và có migration |
| D2 | **Bỏ basic auth của Apache** ngay từ 1a++ (chủ dự án quyết định 2026-12-17, sớm hơn kế hoạch cũ là chờ login) | Không có dữ liệu nhạy cảm: từ vựng đã công khai trong repo GitHub. Bỏ sớm để FE ở máy dev gọi thẳng API staging, và đồng nghiệp vào thẳng không cần tài khoản chung. Từ 1b, login của app cho biết ai đang dùng |
| D3 | Phiên đăng nhập bằng **session cookie httpOnly**, lưu trong DB | Đơn giản, đăng xuất được thật (xóa session). Không đụng header `Authorization` |
| D4 | FE và BE **chung một domain**: Apache chuyển `/api/*` sang BE | Cookie không cần cấu hình cross-site, không cần CORS ở production |
| D5 | **Bắt buộc đăng nhập** mới dùng app (không có chế độ khách). Từ 18/12/2026 tạm gác bằng công tắc `PUBLIC_LEARNING=1`: học không cần tài khoản ([08-public-learning.md](08-public-learning.md)) | Tiến độ chỉ có một nơi lưu là BE. Nội dung Minna không public ra internet |
| D6 | Đăng ký hai bước: (1) gõ **họ tên**, khớp với danh sách nhập tay trong bảng `employees` (không phân biệt dấu, hoa thường); (2) đặt username/password. Tên không có trong danh sách thì không đăng ký được. **Không dùng mã mời, không dùng mã nhân viên** | Thân thiện: app chào đúng tên ngay ở bước 1. Bảo mật không phải ưu tiên. Rủi ro đã chấp nhận: ai biết họ tên đồng nghiệp thì đăng ký thay được; xử lý tay khi xảy ra (03-flows) |
| D7 | Lời chào sau đăng ký lấy từ dữ liệu: mỗi người có cách xưng hô (`anh Tài`) và có thể có lời chào viết riêng; không có thì dùng câu mẫu theo trình độ | Không viết lời chào trong code, không có if/else theo tên |
| D8 | Dữ liệu kana (mẹo nhớ, nhóm chữ) **vẫn ở FE** | Dữ liệu tĩnh, không bản quyền, gắn chặt với giao diện. Tiến độ và log chỉ cần mã chữ (ví dụ `ア`) |
| D9 | Từ vựng giữ dạng markup furigana `{漢字|かな}` | Ghi được furigana cho từng chữ, nhiều thông tin hơn cột kanji/kana tách rời. Kana, chữ không furigana… đều sinh ra được từ markup |
| D10 | Có bảng `courses` ngay từ đầu, mọi bài học gắn với một course | Để thêm bản tiếng Việt sau này mà không phải sửa cấu trúc DB |
| D11 | Giai đoạn 1: BE **tin cờ đúng/sai** FE gửi lên, nhưng lưu kèm đáp án người dùng chọn | Kana chưa có ở BE nên BE chưa tự chấm được. Có đáp án trong log thì sau này chấm lại được. Chuyển sang BE tự chấm ở giai đoạn bảng xếp hạng (xem Q4) |
| D12 | Danh sách nhân viên (mã, họ tên) **không commit vào git** | Repo đang public trên GitHub. Nhập vào DB từ file ngoài git hoặc bằng SQL trên server |
| D13 | Mọi thời gian lưu UTC. "Ngày", "tuần", "tháng", streak tính theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), tuần bắt đầu thứ Hai | Tránh lệch ngày khi học sau 0h |

## 5. Lộ trình

| Giai đoạn | Nội dung | Kết quả nghiệm thu |
|---|---|---|
| 1a ✅ | Deploy BE lên server, Apache chuyển `/api`. Đổi bảng từ vựng sang cấu trúc mới (courses/lessons/words). FE đọc từ vựng qua API | Mở web, từ vựng lấy từ API; `GET /api/health` trả 200 qua domain |
| 1a+ ✅ | Animation cửa shoji khi vào app ([04-door-animation.md](04-door-animation.md)). Chưa có tên người, lời chào riêng có từ 1b | Mở app lần đầu trong ngày thấy cửa mở, chạm để bỏ qua |
| 1a++ ✅ | Giao diện mới ([05-ui.md](05-ui.md)): màu, header/menu sticky, thanh menu dưới trên điện thoại, cài đặt, trang chủ 4 ô. Layout `focus` làm cùng U3 | Theo mục nghiệm thu trong 05-ui |
| 1b | Bảng employees/users, đăng ký, đăng nhập, đăng xuất. FE có màn hình đăng nhập/đăng ký | 18 người đăng ký được, sai mật khẩu bị từ chối |
| 1c | Tiến độ lưu ở BE (thống kê từng chữ/từ, bài đã xong, kỷ lục, cài đặt). Chuyển dữ liệu localStorage. Ghi log câu trả lời | Học trên máy A, mở máy B thấy cùng tiến độ |
| 2 | Phần giao diện cần dữ liệu từ BE: lời chào, streak, mục tiêu hôm nay trên trang chủ; trang hồ sơ | Viết spec sau |
| 3 | Bảng xếp hạng tuần/tháng/tổng, biệt danh, ẩn tên. BE tự chấm | Duyệt theo spec xếp hạng (viết sau) |
| 4 | Nghe: Web Speech API (`ja-JP`), dự phòng bằng file audio tạo sẵn (`audio_url`) | Bấm loa nghe được trên Chrome/Edge Windows và iPhone |
| 5 | SRS | Viết spec sau |

Phần giao diện không cần BE (1a++) làm trước đăng nhập. Phần cần streak và tiến độ từ BE (2) làm sau 1c.

## 6. Yêu cầu phi chức năng

- Quy mô: khoảng 18 người dùng, vài nghìn dòng log mỗi tuần. Không cần cache, không cần bảng tổng hợp; truy vấn tổng hợp trực tiếp là đủ.
- Đăng nhập dùng package chính thức `@nestjs/authentication`: mật khẩu hash bằng scrypt (có sẵn trong Node, không cần build native), phiên cookie lưu trong bảng `auth_sessions`.
- Giới hạn số lần thử đăng nhập/đăng ký (`@nestjs/throttler`), mức nhẹ.
- Migration TypeORM cho mọi thay đổi DB (`synchronize: false`).
- Test: unit test cho logic cập nhật thống kê và chuyển dữ liệu localStorage; e2e cho đăng ký/đăng nhập.
- Backup DB: hỏi PM server có backup MySQL tự động không (Q2).

## 7. Câu hỏi còn mở

| # | Câu hỏi | Hỏi ai |
|---|---|---|
| Q1 | MySQL trên server là phiên bản nào? Tạo DB và user riêng cho app được không? Cổng nào cho BE (gợi ý 3090)? | PM |
| Q2 | DB trên server có backup tự động không? | PM |
| Q3 | ✅ Cột `level` dùng thang JLPT: `N5`, `N4`, `N3`… (chốt 2026-12-17) | Bạn |
| Q4 | Bảng xếp hạng tính điểm theo công thức nào? Bản nháp: 1 điểm/câu đúng, +5 khi một chữ/từ lần đầu đạt mục tiêu, +3 cho mỗi ngày có học. Cần BE tự chấm hay tiếp tục tin FE? | Bạn, ở giai đoạn 3 |
| Q5 | TTS chạy trên máy người dùng, không chạy trên server. Máy Windows của mọi người đã có giọng đọc tiếng Nhật chưa? Nếu chưa, cần làm sẵn file audio | Bạn, ở giai đoạn 4 |
| Q6 | Khi FE đọc từ vựng qua API, bản GitHub Pages không có BE nên trang từ vựng sẽ hỏng. Tắt workflow tự deploy Pages (chỉ chạy tay, hoặc xóa)? Đề xuất: tắt, server công ty là bản chính | Bạn, trước khi xong 1a |

## 8. Nguồn dữ liệu

- Danh sách từ N5–N3 dùng để tìm theo nghĩa trong màn soạn bài do chủ dự án soạn, để trong thư mục `dictionary/` (có trong git); xem [07-content-editor.md](07-content-editor.md), mục 7a+.
- Đổi romaji sang kana bằng thư viện wanakana (MIT).
