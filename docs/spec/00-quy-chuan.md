# 00. Quy chuẩn tài liệu và quy trình

| | |
|---|---|
| Trạng thái | Đề xuất ngày 24/12/2026, áp dụng cho bộ tài liệu này |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | Không |

## 1. Mỗi loại thông tin nằm ở một chỗ

| Thông tin | Chỗ ghi | Không ghi ở |
|---|---|---|
| Mục tiêu, quyết định chung, lộ trình | `spec/README.md` | |
| Thiết kế của một phần | `spec/NN-ten.md` | `todo.md` |
| Việc đang làm, đã làm | `todo.md` | spec |
| Ý tưởng chưa duyệt, chưa lên lịch | `ideas.md` | spec |
| Quy tắc viết code | `CLAUDE.md`, skill của repo | spec |

File khác cần nhắc lại thì **dẫn link**, không chép. Hai chỗ mâu thuẫn thì theo thứ tự: quyết định của chủ dự án có ngày mới hơn → spec của phần đó → README. Sửa luôn chỗ cũ.

## 2. Khung của một file spec

1. Tiêu đề `# NN. Tên`
2. Bảng đầu file: **Trạng thái · Cập nhật · Phụ thuộc**
3. Mục tiêu hoặc vấn đề
4. Thiết kế (màn hình, dữ liệu, API; bỏ mục không dùng)
5. Câu hỏi hoặc quyết định, dạng bảng có cột **Đề xuất**
6. Nghiệm thu: các câu kiểm tra được, có dữ liệu cụ thể

File 01–08 viết trước quy chuẩn này nên giữ thứ tự mục cũ; file mới theo đúng khung.

## 3. Nhãn trạng thái

| Nhãn | Nghĩa | Được code? |
|---|---|---|
| Bản nháp | Đang viết, còn câu hỏi mở | Không |
| Chờ duyệt | Viết xong, chờ chủ dự án | Không |
| Đã duyệt | Chưa code | **Có** |
| Đã code | Code xong. Ghi thêm "chưa chạy thử" hoặc "chưa lên production" nếu đúng vậy | |
| Tạm gác | Còn giá trị, chưa làm. Ghi điều kiện để mở lại | Không |
| Bỏ | Không làm nữa. Giữ lại lý do | Không |

## 4. Mã quyết định và câu hỏi

| Mã | Ở file | Mã | Ở file |
|---|---|---|---|
| D1–D13, Q1–Q7 | README | H1–H4 | 03 |
| M1–M6 | 01 | U1–U4 | 05 |
| L1–L4 | 06 | C, E, G, P, **07-D1–D8** | 07 |
| K1–K7 | 08 | F1–F9, R1–R10 | 09 |

- `D1`–`D8` bị dùng hai lần (README và 07). Ở ngoài file 07, luôn viết `07-D2`.
- Mã đã dùng thì không đổi số, không dùng lại. File mới chọn chữ cái chưa có trong bảng.

## 5. Cách viết

- Ngày trong câu văn: `24/12/2026`. Dữ liệu và code: ISO `2026-12-24`.
- Đường dẫn, tên biến, tên bảng, lệnh: đặt trong dấu `` ` ``.
- Màu ghi bằng tên biến trước, mã màu sau: `--ok` (`#0f734b`).
- Chủ dự án đổi ý thì sửa nội dung và ghi "(đổi dd/mm/yyyy)" kèm lý do ngắn.

## 6. Quy trình

1. Viết spec, câu hỏi có đề xuất.
2. Chủ dự án duyệt. Chưa duyệt thì không code.
3. Code từng mục nhỏ, kiểm tra theo phần Nghiệm thu.
4. Cập nhật cùng lúc: trạng thái ở đầu spec, bảng trong README, `todo.md`.

Sửa lỗi để đúng với spec **đã duyệt** thì không cần duyệt lại.
