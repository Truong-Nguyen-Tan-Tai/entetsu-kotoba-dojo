# 04. Animation "bước vào dojo"

| | |
|---|---|
| Trạng thái | **Đã code** (16/12/2026): `components/DojoDoor.vue`, `composables/layout/useDojoDoor.ts`. Công tắc bật/tắt và nút "Xem thử" đã có trong Cài đặt |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [05](05-ui.md) (Cài đặt, đai), [08](08-public-learning.md) (chưa đăng nhập thì không hiện) |

Thêm `?door` vào địa chỉ để xem lại cửa bất cứ lúc nào.

> Khi `PUBLIC_LEARNING=1`, người học không thấy cửa (K6). Mục "Cửa chào mừng" trong Cài đặt vẫn hiện với họ nhưng chỉ có "Xem thử" là có tác dụng: xem R9 ở [09](09-learning-ux.md).

## Mục tiêu

Khi người dùng vào app, hai cánh cửa shoji (cửa giấy kiểu Nhật) che màn hình rồi trượt sang hai bên, như bước vào võ đường. Tạo cảm giác thân thiện và "nghi thức" mỗi ngày đến học.

## Phương án đã chọn

| Phương án | Chọn? | Ghi chú |
|---|---|---|
| **A. Cửa shoji trượt**, chỉ dùng CSS | **Có** | Nhẹ, không cần thư viện, khoảng nửa ngày công |
| B. Phóng to qua cổng torii (SVG) | Để sau | Có thể thêm sau, làm nền phía sau cánh cửa |
| C. Animation thiết kế sẵn (Lottie) | Không | Thêm thư viện khoảng 250 KB, quá tay với dự án |

## Hành vi

**Khi nào hiện:**

| Tình huống | Hiện cửa? | Chữ trên cửa |
|---|---|---|
| Vừa đăng ký xong | Có | Lời chào riêng (`welcomeMessage` từ `POST /api/auth/register`); cửa mở ra thì có popup chào mừng (05-ui) |
| Lần mở app đầu tiên trong ngày (giờ Việt Nam) | Có | `ようこそ` và `Chào {greeting_name}` |
| Mở lại trong cùng ngày, chuyển trang | Không | |
| Người dùng đã tắt trong cài đặt | Không | |

- Từ 1b chỉ người đã đăng nhập mới thấy cửa. Mở app khi chưa đăng nhập thì không có cửa; đăng nhập xong mới hiện, nếu hôm nay chưa hiện. Dòng tiếng Việt dùng font hệ thống, vì font tiếng Nhật không dựng được dấu chồng (`ố`). Dưới lời chào có đai của người dùng (05-ui, "Đai theo trình độ").
- Từ giai đoạn 2: thêm streak lên cửa, ví dụ "Ngày thứ 5 liên tiếp 🔥".

**Diễn biến** (tổng tối đa khoảng 1,5 giây):

1. Cửa đóng kín màn hình, chữ chào hiện mờ dần (khoảng 0,5 giây).
2. Hai cánh trượt sang hai bên (khoảng 0,8 giây, `ease-in-out`).
3. Cửa biến mất khỏi DOM, trang bên dưới dùng được.

**Quy tắc:**

- Chạm hoặc bấm phím bất kỳ: bỏ qua, mở cửa ngay.
- Trong lúc cửa đang hiện, app vẫn tải dữ liệu (từ vựng, tiến độ). Cửa chỉ mở khi dữ liệu tải xong **hoặc** sau tối đa 1,5 giây, tùy cái nào xảy ra trước. Nếu dữ liệu chưa xong thì trang bên dưới tự hiện trạng thái đang tải.
- Máy bật "giảm chuyển động" (`prefers-reduced-motion: reduce`): không trượt, chỉ mờ dần trong 0,3 giây.
- Chữ trên cửa chỉ dùng kana và tiếng Việt (app đang ẩn chữ Hán).
- Chỉ dùng `transform` và `opacity` để chạy mượt trên điện thoại.

## Lưu trữ

Không cần bảng hay API mới.

| Dữ liệu | Lưu ở | Ghi chú |
|---|---|---|
| Ngày gần nhất đã hiện cửa | localStorage `kd-door-last` (dạng `2026-12-16`, giờ Việt Nam) | Theo từng máy, đủ dùng |
| Tắt animation | Trước giai đoạn 1c: localStorage `kd-door-off`. Từ 1c: chuyển vào `user_settings` (thêm cột `door_animation BOOLEAN DEFAULT 1`) | Màn hình cài đặt có công tắc |

## Vị trí trong code FE

- Component `components/DojoDoor.vue`, đặt trong `app.vue` phía trên `<NuxtLayout>`.
- Logic (khi nào hiện, bỏ qua, ghi ngày) trong composable `composables/layout/useDojoDoor.ts`, theo quy ước của skill `code-organization`.

## Nghiệm thu

- Mở app lần đầu trong ngày thấy cửa mở; tải lại trang thì không thấy nữa.
- Chạm vào cửa thì mở ngay.
- Bật "giảm chuyển động" trong Windows: chỉ thấy mờ dần.
- Tắt trong cài đặt: không thấy nữa.
- Thử trên Chrome máy tính và trên điện thoại: không giật.
