# Đã đổi gì khi chuẩn hóa (24/12/2026)

File bàn giao: đọc khi gộp vào repo, gộp xong thì xóa. Không đổi quyết định nào đã duyệt.

**File mới:** `spec/00-quy-chuan.md`, `spec/09-learning-ux.md`.

**Mọi file spec:** thêm bảng Trạng thái · Cập nhật · Phụ thuộc ở đầu; ngày trong câu văn thống nhất dd/mm/yyyy.

| File | Chỗ lệch | Đã sửa thành |
|---|---|---|
| README | Ghi "Chưa có code nào", việc tiếp theo là 1b, từ vựng chỉ bài 1–3, 7c-2 chờ duyệt | Hiện trạng 24/12; bảng trạng thái từng file; 1b ✅; thêm dòng 7 và 9 vào lộ trình |
| README | D5, D6 ghi như đang áp dụng, trong khi 08 đã tạm gác | Ghi rõ đang tạm gác |
| README | 1c, 2, 3 cần người học đăng nhập, nhưng 08 chỉ cho admin đăng nhập | Ghi là đang bị chặn; thêm câu hỏi **Q7** |
| 01 | Thiếu các bảng `patterns`, `drill_*` | Thêm vào danh sách bảng và ERD, dẫn sang 07 |
| 01 | Tiến độ Ngữ pháp, cài đặt mới chưa có chỗ lưu ở BE | Liệt kê khoảng trống **M1–M6**, chưa thiết kế |
| 02 | API học ghi luôn cần đăng nhập; response thiếu trường của 07; ví dụ `sec: "kana"` không hợp lệ | Ghi ngoại lệ theo cờ; bổ sung; đổi ví dụ thành `kata` |
| 03 | Không nói luồng nào đang tắt | Thêm ghi chú ở đầu; `REGISTER_OPEN` là tạm gác |
| 04 | Ghi chưa có công tắc trong Cài đặt | Đã có |
| 05 | Nghiệm thu ghi header "logo + menu"; ô thứ tư là "Thách đấu"; U1, U2 "chờ chốt" | Không menu; "Ngữ pháp"; đã chốt |
| 06 | "Chờ duyệt" | Tạm gác; nêu 2 điểm phải chốt khi mở lại |
| 07 | Nghiệm thu còn nhắc hàng "Soạn bài" ở trang chủ; mã D1–D8 trùng với README | Theo 08; quy ước `07-D…` |
| 08 | "Quyết định cần duyệt" dù đã duyệt; chưa nói hệ quả | Đã duyệt; thêm hệ quả với lộ trình và lỗi mất đường vào Cài đặt |
| README, 01 | Dấu `\|` trong markup furigana làm vỡ cột của bảng | Thêm `\\` trước dấu |
| todo, ideas | Việc trùng, việc đã xong chưa đánh dấu; "Ôn hôm nay" tranh chỗ với "Ngữ pháp" | Gộp, thêm phần 24/12; đổi chỗ đề xuất |

**Cần xác nhận với repo:** cổng BE thật (Q1); các mục 17/12 trong `todo.md` ghi "Xác nhận"; bài 1–5 và trạng thái production lấy từ trang thật ngày 24/12, không lấy từ code.
