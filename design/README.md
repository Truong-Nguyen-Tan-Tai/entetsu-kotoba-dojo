# Bàn giao thiết kế: giao diện mới (25/12/2026)

| | |
|---|---|
| Trạng thái | **Đã duyệt 25/12/2026**, có chỉnh: xem mục 4b ở `docs/spec/09-learning-ux.md`. Trang chủ có vài điểm làm khác mẫu, ghi ở đó |
| Cập nhật | 25/12/2026 |
| Phụ thuộc | `docs/spec/05-ui.md`, `docs/spec/09-learning-ux.md` (R1, R2, R7, R8) |

## 1. Có gì trong thư mục

- `html/`: nguồn chính. Mỗi file là một màn ở một trạng thái, style nằm inline. **Lấy số đo, màu, cỡ chữ từ đây.**
- `png/`: ảnh 2x của đúng các file đó, để so bằng mắt.

| File | Kích thước | Dùng cho |
|---|---|---|
| `01-home-desktop` | 1440×860 | Trang chủ |
| `02-home-mobile`, `03-home-mobile-dark` | 390 rộng | Trang chủ |
| `04-lesson-desktop` | 1280×720 | Đang làm bài |
| `05-lesson-mobile` | 375×667 | Chưa trả lời |
| `06-lesson-mobile-wrong`, `07-lesson-mobile-correct`, `08-lesson-mobile-dark-wrong` | 375×667 | Đã trả lời |
| `09-match-mobile`, `10-match-mobile-wrong` | 375×667 | Ghép cặp |
| `11-result-mobile`, `12-result-mobile-dark` | 390×844 | Kết quả |

## 2. HTML là bản mẫu, không phải code để dán

- Không chép inline style vào component. Đổi mã màu thành biến trong `main.css`.
- Dùng lại component, composable và logic đang có. Không viết lại logic học.
- Nội dung (2/5 nhóm, 17/19 câu, từ của ngày) là dữ liệu mẫu, phải lấy từ dữ liệu thật.
- **Hình samurai và logo là vẽ tạm.** Dùng `FE/public/mascot/*.svg` và logo thật. Hình núi, đường, cổng torii thì dùng được.
- Ảnh chụp trên Linux nên phông chữ hơi khác Windows. Giữ font hệ thống; câu tiếng Việt không dùng font Nhật (F2).

## 3. Màu

Biến đã có, giá trị sáng đổi: `--ok`, `--bad`, `--gold`. Giá trị tối của `--bad` đổi từ `#ff6b6b` sang `#ff8a8a` cho dễ đọc hơn.

| Biến | Sáng | Tối |
|---|---|---|
| `--bg` | `#f5fbff` | `#0b1622` |
| `--card` | `#ffffff` | `#10202f` |
| `--soft` | `#e6f4fd` | `#13263a` |
| `--ink` | `#0f2537` | `#e8f3fb` |
| `--muted` | `#4f6678` | `#9fb6c8` |
| `--line` | `#cfe4f3` | `#24405a` |
| `--pri` | `#0369a1` | `#7cc8f5` |
| `--onpri` | `#ffffff` | `#0b1622` |
| `--prisoft` | `#d4ecfb` | `#1b3a55` |
| `--ok` | `#0f734b` | `#3ccf91` |
| `--okbg` | `#e2f6ec` | `#11372a` |
| `--bad` | `#b82a2a` | `#ff8a8a` |
| `--badbg` | `#fde7e7` | `#3c1818` |
| `--gold` | `#855c00` | `#f5c04a` |
| `--goldbg` | `#fff3d3` | `#33280f` |

Biến mới:

| Biến | Sáng | Tối | Dùng cho |
|---|---|---|---|
| `--edge` | `#64879f` | `#5b7f9b` | Viền ô bấm được |
| `--pri-shadow` | `#064b74` | `#3d86b3` | Bóng cứng dưới nút chính (không đè lên `--pri2` đang có) |
| `--scene-sky` | `#cdeafb` | `#17324c` | Trời |
| `--scene-sky-text` | `#2f4a5e` | `#bcd3e4` | Chữ phụ trên nền trời |
| `--scene-sun` | `#ffffff` | `#fff3d3` | Mặt trời, mặt trăng |
| `--scene-mountain` | `#9fd0ec` | `#28506f` | Núi |
| `--scene-snow` | `#ffffff` | `#cfe4f3` | Tuyết |
| `--scene-hill-back` | `#5fa9d3` | `#1f4460` | Đồi sau |
| `--scene-hill` | `#0369a1` | `#0e2c45` | Đồi trước |
| `--scene-trail` | `#3d93c6` | `#2f6285` | Con đường |
| `--scene-node` | `#e6f4fd` | `#1b3a55` | Nút bài học |
| `--scene-node-text` | `#0369a1` | `#cfe9fb` | Số trong nút |
| `--scene-progress-off` | `#ffffff` | `#24405a` | Đoạn tiến độ chưa học |

## 4. Hành vi từng màn

**Trang chủ**
- "Học tiếp" dẫn tới đúng nhóm tiếp theo của bài đang học; hết nhóm thì thành "Kiểm tra cả bài".
- Mỗi nút trên con đường là một **link** tới bài đó, vùng bấm ≥ 44px, có `aria-label`. Trong mẫu chúng mới chỉ là hình.
- Bài đang học: samurai đứng trên bục vàng. Bài đã xong: nút nền `--ok`, dấu ✓ (chưa vẽ trong mẫu).
- Mỗi chặng 5 bài; có hơn 5 bài thì hiện chặng chứa bài đang học, kèm nút sang chặng khác. Chủ đề ("Số đếm") không nằm trên đường, vẫn chọn ở `/ja/vocab`.
- Máy tính, chưa đăng nhập: có nút Cài đặt ở góc phải (F1). Đã đăng nhập: giữ nút tài khoản.

**Đang làm bài (layout `focus`)**
- Điện thoại: ẩn header, thống kê, tab, menu dưới. Cao `100dvh`; phần dưới ghim đáy, cộng `env(safe-area-inset-bottom)`.
- ✕ hỏi lại nếu đã trả lời ít nhất 1 câu.
- Trước khi trả lời: "Không biết" (tính là sai). Sau khi trả lời: khung giải thích và "Tiếp tục". Vị trí đáp án **không được xê dịch** giữa hai trạng thái.
- Giữ phím 1–4 và Enter. Máy tính giữ cột danh sách từ đang che.
- Áp dụng cho cả "Gõ romaji" và "Điền phát âm" (chưa có mẫu): cùng khung, ô nhập nằm ở vùng đáp án, nút không bị bàn phím che.

**Ghép cặp**
- Ghép đúng: cả hai ô xanh khoảng 0,3 giây rồi mờ. Ghép sai: đỏ, rung nhẹ, tự trở lại.

**Kết quả**
- Giữ 3 trạng thái và câu chữ ở 05-ui mục 5.3; mẫu chỉ vẽ trạng thái sai một phần.
- Danh sách từ sai dùng nền thường, không tô đỏ cả ô.

Mọi chuyển động tắt khi `prefers-reduced-motion: reduce`.

## 5. Thứ tự làm

1. Biến màu (sáng, tối) trong `main.css`.
2. Layout `focus` và màn trắc nghiệm, rồi ghép cặp và các dạng gõ.
3. Màn kết quả.
4. Trang chủ.

## 6. Chờ chủ dự án chốt

Đã chốt 25/12/2026, kết quả ở mục 4b của spec 09.

| # | Câu hỏi | Đề xuất |
|---|---|---|
| V1 | Con đường bài học thay card "Tiếp tục bài đang học" ở trang chủ, mỗi chặng 5 bài? | Có |
| V2 | Bốn ô mỗi ô một màu (trái với "một màu nhấn" ở 05-ui)? | Có, chỉ ở icon |
| V3 | Mức độ nổi bật của trang chủ đã vừa? | Vừa |

## 7. Nghiệm thu

- Chụp ở đúng kích thước mục 1, đặt cạnh `png/`: bố cục, khoảng cách, màu khớp (không tính phông chữ, samurai, logo).
- 375×667: trắc nghiệm trước và sau khi trả lời, và 5 cặp ghép, đều không phải cuộn.
- 390px, 768px, 1440px: không có thanh cuộn ngang; sáng và tối đều đúng.
- Tiến độ trong localStorage giữ nguyên.
