# 08. Học tự do không cần đăng nhập, soạn bài ở `/admin`

| | |
|---|---|
| Trạng thái | **Đã code**, đang bật trên production (duyệt 18/12/2026, K1–K7 theo đề xuất) |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [02](02-api.md), [03](03-flows.md), [07](07-content-editor.md) |

Đường dẫn `/admin` (K3, K4) là **cố định**, không phụ thuộc công tắc.

## Mục tiêu

Mọi người chỉ cần học tự do và không thích phải đăng nhập. Tạm thời:

- **Phần học mở cho mọi người, không cần tài khoản.** Tiến độ vẫn lưu trong trình duyệt (localStorage) như hiện nay.
- **Soạn bài chuyển sang `/admin`**, cần đăng nhập, và **chỉ tài khoản admin** đăng nhập được.
- **Không xóa code** đăng nhập, đăng ký, cửa chào, đai: chỉ ẩn bằng công tắc, bật lại được bất cứ lúc nào.

Tạm gác: quyết định D5 (bắt buộc đăng nhập), D6 (đăng ký theo danh sách nhân viên), spec 06 (bảng xếp hạng) và cờ đăng ký tự do (`REGISTER_OPEN`, 03-flows) vì đều cần tài khoản người học.

**Hệ quả với lộ trình:** cờ bật thì chỉ admin đăng nhập được (K2), nên giai đoạn 1c (tiến độ lên BE), 2 và 3 **chưa có người học nào dùng được**. Muốn làm các phần này thì phải chốt trước: mở lại đăng nhập cho người học, hay giữ học tự do và làm xuất/nhập tiến độ (`ideas.md`). Xem Q7 trong README.

## Quyết định (đã duyệt)

| # | Quyết định | Đã chốt |
|---|---|---|
| K1 | Công tắc `PUBLIC_LEARNING=1` trong `.env` của BE: bật thì học không cần đăng nhập. Tắt (xóa dòng) rồi restart thì quay về như cũ: bắt buộc đăng nhập | Có. Bật trên server ngay khi deploy |
| K2 | Khi bật: **chỉ admin đăng nhập được**. Người khác đăng nhập nhận lỗi như sai mật khẩu (`401 INVALID_CREDENTIALS`), đăng ký nhận `403 REGISTER_CLOSED`. Phiên đăng nhập cũ của người học vẫn dùng được tới khi họ đăng xuất (không hại gì) | Có |
| K3 | Đường dẫn mới: `/admin` (trang chủ soạn bài: 3 ô Nhập từ mới, Nhập số đếm, Nhập mẫu câu), `/admin/words` (Nhập từ mới, thay `/ja/edit/words`), `/admin/login` (đăng nhập). Chưa đăng nhập mà vào `/admin…` thì sang `/admin/login`; đăng nhập không phải admin thì về trang chủ | Có |
| K4 | Trang chủ của người học **bỏ hàng "Soạn bài"**. Không có link nào tới `/admin` trên giao diện người học: chủ dự án tự gõ địa chỉ | Có |
| K5 | Header khi **chưa đăng nhập**: logo, không có nút tài khoản; máy tính có thêm icon Cài đặt (F1 ở 09, duyệt 25/12/2026; trước đó là chỉ logo). Khi admin đã đăng nhập: nút tài khoản như hiện tại, menu có thêm **"Soạn bài"** (tới `/admin`) | Có |
| K6 | Cửa chào: chưa đăng nhập thì **không hiện** (cửa chào gọi tên từng người, chủ dự án sẽ chỉnh lại sau). Trang Cài đặt vẫn mở: giao diện sáng/tối, bật/tắt cửa; phần thông tin tài khoản chỉ hiện khi đăng nhập | Có |
| K7 | `/login`, `/register` khi bật: chuyển về trang chủ (trang vẫn còn trong code) | Có |

## Thay đổi kỹ thuật

**BE**

- `src/config/flags.ts`: thêm `publicLearning()`.
- API nội dung học (`GET /api/courses`, `GET /api/courses/:code/lessons`): xác thực **không bắt buộc** (`@Authenticate({ optional: true })`); một guard kiểm tra: cờ tắt mà chưa đăng nhập thì `401` như cũ.
- `GET /api/app-config` (public): `{ publicLearning: boolean }`, để FE biết chế độ ngay khi mở app.
- `login`: cờ bật và tài khoản không phải admin thì `401 INVALID_CREDENTIALS` (vẫn chạy kiểm tra mật khẩu, thời gian trả lời như cũ). `check-name`, `register`: cờ bật thì `403 REGISTER_CLOSED` (mã lỗi mới).
- API `/api/admin/…` không đổi (vẫn cần đăng nhập; cờ `CONTENT_EDIT_OPEN` không còn tác dụng thực tế vì chỉ admin đăng nhập được).

**FE**

- `useAuth` đọc `/api/app-config` cùng lúc với `/api/auth/me`.
- Middleware: cờ bật thì trang học không cần đăng nhập; `/admin…` cần `canEdit`; `/login`, `/register` về trang chủ.
- Trang `pages/admin/index.vue`, `pages/admin/words.vue` (chuyển từ `pages/ja/edit/words.vue`), `pages/admin/login.vue` (dùng lại form đăng nhập, bỏ link đăng ký, chữ "Đăng nhập quản trị").
- `useMinna` tải từ vựng cả khi chưa đăng nhập; lỗi 401 khi cờ tắt vẫn đưa về trang đăng nhập như cũ.

## Lưu ý: đường vào Cài đặt

K5 bỏ nút tài khoản khi chưa đăng nhập, mà 05 đã bỏ menu trên máy tính. Hai quyết định cộng lại từng làm người học dùng máy tính **không còn đường vào Cài đặt** từ trang chủ. Đã sửa bằng icon Cài đặt ở góc phải header, từ 768px (F1 ở [09](09-learning-ux.md), 25/12/2026). Điện thoại vẫn vào từ thanh menu dưới.

## Nghiệm thu

- Cờ bật, trình duyệt chưa đăng nhập: mở trang chủ thấy ngay 4 ô, học từ vựng và bảng chữ cái được; không có cửa chào, không có nút tài khoản, không có hàng "Soạn bài".
- Vào `/admin`: sang `/admin/login`. Đăng nhập bằng tài khoản admin: vào trang soạn bài, nhập từ được. Tài khoản khác: báo sai username hoặc mật khẩu.
- `/register`: về trang chủ; gọi API đăng ký nhận `403 REGISTER_CLOSED`.
- Tắt cờ, restart: app quay về bắt buộc đăng nhập như trước.
