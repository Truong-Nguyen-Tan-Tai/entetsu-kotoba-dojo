# 06. Bảng xếp hạng

| | |
|---|---|
| Trạng thái | **Tạm gác** (18/12/2026): cần tài khoản người học, mà app đang học tự do. Bản nháp 17/12/2026, L1–L4 chưa duyệt |
| Cập nhật | 24/12/2026 |
| Phụ thuộc | [08](08-public-learning.md) (phải tắt cờ hoặc có cách nhận diện người học), 1c-a |

Chủ dự án muốn có bảng xếp hạng ở trang chủ và ngay trong lúc làm bài, cập nhật gần như trực tiếp.

## Điều kiện: dữ liệu phải có ở BE trước

Hiện tại kết quả học chỉ nằm trong localStorage của từng máy, BE không biết ai đã trả lời câu nào. Bảng xếp hạng cần một phần của giai đoạn 1c, nên lộ trình đổi thành:

| Bước | Nội dung | Ghi chú |
|---|---|---|
| **1c-a** | FE gửi mỗi lượt học lên BE: `POST /api/study-sessions` → ghi `study_sessions`, `answer_logs` (đã thiết kế ở 01-data-model, 02-api) | Chỉ ghi, chưa đọc tiến độ từ BE. Tiến độ hiển thị vẫn lấy từ localStorage như hiện tại |
| **3 (làm sớm)** | Bảng xếp hạng: API + giao diện ở trang chủ và trong màn học | Spec này |
| **1c-b** | Tiến độ đọc từ BE (`GET /api/me/progress`), chuyển dữ liệu localStorage cũ, cài đặt lên BE | Như kế hoạch cũ, làm sau |

Ai cũng bắt đầu từ 0 điểm khi 1c-a lên production; dữ liệu localStorage cũ không được tính điểm (01-data-model, đã chốt).

## Cách tính điểm (chốt Q4)

Đề xuất, đơn giản để ai cũng hiểu:

| Hành động | Điểm |
|---|---|
| Mỗi câu trả lời **đúng** (kana hoặc từ vựng, mọi chế độ trừ phần "học bài mới") | +1 |
| Một chữ/từ **lần đầu đạt mục tiêu** (kana: 50 lần đúng; từ vựng: theo mục tiêu hiện có) | +5 |
| Mỗi **ngày có học** (ít nhất 1 lượt, giờ Việt Nam) | +3 |

- Câu sai không trừ điểm, để không ai ngại thử.
- Giai đoạn đầu BE vẫn **tin cờ đúng/sai FE gửi** (D11). App nội bộ, chấp nhận rủi ro gian lận; log có lưu đáp án nên sau này chấm lại được.
- Chống "cày" vô hạn: một lượt tối đa 500 câu (đã có trong 02-api). Có thể thêm trần điểm mỗi ngày sau, nếu thấy cần.

## Kỳ xếp hạng

- **Tuần** (mặc định, thứ Hai 0h đến Chủ nhật, giờ Việt Nam: D13), **Tháng**, **Tổng**.
- Tuần mới thì ai cũng về 0 trên bảng tuần: người mới vẫn có cơ hội đứng đầu.

## Tên hiển thị

Theo `users.leaderboard_name`: họ tên đầy đủ (mặc định), biệt danh, hoặc "Ẩn danh". Chỗ đổi tên hiển thị: mục Tài khoản trong Cài đặt (`PATCH /api/me/profile`, đã có trong 02-api).

## API

### `GET /api/leaderboard?period=week|month|all&limit=10`

```json
{
  "period": "week",
  "from": "2026-12-14T17:00:00.000Z",
  "rows": [
    { "rank": 1, "name": "Nguyễn Tấn Tài", "points": 182, "isMe": false },
    { "rank": 2, "name": "Lan", "points": 150, "isMe": true }
  ],
  "me": { "rank": 2, "points": 150 }
}
```

- `rows`: top `limit` (mặc định 10, tối đa 50). Bằng điểm thì cùng hạng, xếp theo ai đạt số điểm đó trước.
- `me`: hạng của người đang xem, kể cả khi không nằm trong top.
- Chỉ người có ít nhất 1 điểm trong kỳ mới có tên trên bảng.
- Tính trực tiếp bằng SQL từ `answer_logs` và `item_stats.mastered_at` (khoảng 18 người, vài nghìn dòng/tuần: không cần bảng tổng hợp, README mục 6).

`POST /api/study-sessions` trả thêm `"points": { "earned": 23, "week": 150 }` để FE cập nhật điểm của chính mình ngay.

## Giao diện

### Trang chủ

- **Máy tính:** cột bên phải 4 ô, rộng khoảng 320px: tiêu đề "Bảng xếp hạng", 3 nút Tuần · Tháng · Tổng, top 10, dòng của mình được tô nổi bật (nếu ngoài top 10 thì thêm một dòng riêng ở cuối: "… 14. Bạn — 35 điểm"). Top 3 có huy hiệu vàng/bạc/đồng.
- **Điện thoại:** nằm dưới 4 ô, mặc định chỉ hiện top 5 + dòng của mình, có nút "Xem tất cả".

### Trong lúc làm bài

Khi đang làm bài, cột bên phải (danh sách từ / bảng chữ cái) vốn đang bị che. Thay phần bị che đó bằng **bảng xếp hạng thu gọn**: top 3 tuần này + dòng của mình. Không thêm cột thứ ba, nên khung học vẫn rộng.

- Điểm của mình tăng **ngay** khi trả lời đúng (cộng tạm ở FE, +1 mỗi câu đúng, có hiệu ứng nhỏ), và được thay bằng số chính thức của BE khi lượt kết thúc.
- Điểm của người khác: FE hỏi lại `GET /api/leaderboard` mỗi **30 giây** khi tab đang mở (dừng khi tab ẩn). Vượt hạng ai thì hiện một dòng ngắn "Bạn vừa vượt anh Tài! 🎉".
- Điện thoại: chỉ một dòng nhỏ dưới thanh tiến độ: "Hạng 2 tuần này · 150 điểm".

"Trực tiếp" theo nghĩa vài chục giây một lần. Cập nhật tức thì (WebSocket/SSE) không cần cho 18 người, để sau nếu muốn.

## Câu hỏi cần chốt

Mở lại spec này thì chốt thêm hai điểm đang lệch với tài liệu khác:

- **Ai chấm đúng/sai:** README (D11, giai đoạn 3) ghi BE tự chấm; mục "Cách tính điểm" ở trên ghi vẫn tin cờ FE gửi.
- **Chỗ đặt bảng khi làm bài:** nếu duyệt layout `focus` (R1 ở [09](09-learning-ux.md)) thì điện thoại chỉ còn một hàng trên cùng, dòng "Hạng 2 tuần này" phải tìm chỗ khác.

| # | Câu hỏi | Đề xuất |
|---|---|---|
| L1 | Cách tính điểm như bảng trên? | Đồng ý bảng trên |
| L2 | Kỳ mặc định là Tuần? | Tuần |
| L3 | Trong màn học: thay phần bị che ở cột phải bằng bảng thu gọn (không thêm cột thứ ba)? | Có |
| L4 | Làm theo thứ tự 1c-a → bảng xếp hạng → 1c-b? | Có |

## Nghiệm thu

- Hai người cùng học: người A trả lời đúng thì trong vòng 30 giây màn của người B thấy điểm A tăng.
- Điểm của chính mình tăng ngay khi trả lời đúng.
- Sang thứ Hai, bảng tuần về 0, bảng tháng và tổng giữ nguyên.
- Người chọn "Ẩn danh" hiện là "Ẩn danh", không lộ tên.
