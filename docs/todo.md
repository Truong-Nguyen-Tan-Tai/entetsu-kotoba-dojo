# Việc cần làm

Ghi theo ngày, mới nhất ở trên. Đánh dấu `[x]` khi xong; việc chưa xong thì chép sang ngày sau hoặc để nguyên ở ngày cũ. Thiết kế chi tiết nằm trong `spec/`.

## 18/12/2026

### Đã xong trong ngày

- [x] Tạo file mẫu danh sách nhân viên (để ngoài repo).
- [x] Đai theo trình độ: N5 trắng, N4 nâu, N3 đen, admin đai sư phụ. Hiện ở đăng ký bước 2, cửa chào và Cài đặt (`spec/05-ui.md`).
- [x] Bỏ kiểm tra định dạng ở form đăng ký (chỉ tối đa 50 ký tự), bỏ ô nhập lại mật khẩu, thêm popup chào mừng.
- [x] Header: bỏ menu trên máy tính, thêm nút tài khoản (Cài đặt, Đăng xuất).
- [x] Sửa lỗi `read ECONNRESET` khi kết nối MySQL để lâu.
- [x] Chốt làm Soạn bài trước bảng xếp hạng; mẫu câu là menu riêng. Viết và duyệt `spec/07-content-editor.md`.
- [x] Soạn bài 7a: Nhập từ mới (BE + FE), quyền admin, lệnh `user:set-role` và `content:export`.
- [x] Soạn bài 7a+: tìm từ theo nghĩa tiếng Việt từ 3 file N5–N3 tự soạn (thư mục `dictionary/`, không vào git), lệnh `vocab:import`. Bỏ JMdict.

### Cần làm

- [ ] Chạy thử 7b (đã code): `/admin/counting` → "Tạo chủ đề Số đếm", nhập vài mục mỗi nhóm (đánh dấu ⚠ ついたち, しがつ…), Xuất bản; ở phần học chọn "Số đếm" trong danh sách bài.

- [ ] Học tự do (spec 08, đã code): thêm `PUBLIC_LEARNING=1` vào `BE/.env`, restart; mở app ở cửa sổ ẩn danh: học được không cần đăng nhập. Vào `/admin`: đăng nhập bằng tài khoản admin rồi nhập từ.

- [ ] Cờ mở soạn bài (`CONTENT_EDIT_OPEN=1` trong `BE/.env`, đã code): thử bằng tài khoản không phải admin: thấy hàng Soạn bài, thêm được từ, không thấy nút Bài mới, Xuất bản, Ẩn.
- [ ] Duyệt spec cờ đăng ký tự do (`REGISTER_OPEN`, `spec/03-flows.md`, H1–H4) rồi code.

- [ ] Chạy thử 7a+: khởi động lại BE (migration `RefWords`), `npm run build` rồi `npm run vocab:import -- ../dictionary`; ở màn Nhập từ mới gõ `cong ty` ở ô "Tìm theo nghĩa", bấm Dùng, lưu; gõ romaji `kaisha` xem dòng ✓.
- [ ] Sửa 14 dòng `vocab:import` bỏ qua (bảng kính ngữ N4, bảng hậu tố 〜さん, `ICカード`, `ブー / ヴォー`) nếu muốn có trong danh sách.
- [ ] Deploy: đưa thư mục `dictionary/` lên server (ngoài git) rồi chạy `vocab:import` ở đó.

- [ ] Chạy thử: đăng ký bằng tên trong danh sách, xem đai ở bước 2, ở cửa chào (`/?door`) và ở Cài đặt; thử cả chế độ sáng và tối.
- [ ] Chạy thử 7a: đặt quyền admin cho tài khoản của mình, tạo bài 4 (nháp), nhập vài từ, thử hỏi nhanh, sửa, ẩn, xuất bản.
- [ ] Soạn bài 7b (Nhập số đếm), 7c (Nhập mẫu câu).
- [ ] Các việc còn mở của ngày 17/12 bên dưới.

## 17/12/2026

### Đã xong trong ngày

- [x] Đăng ký và đăng nhập (phase 1b): BE và FE đã code xong, đã chạy test.
- [x] Chạy migration và seed trên DB thật (các bảng tài khoản và lời chào).
- [x] Sửa nghĩa bài 3 (ここ/そこ/あそこ/どこ, こちら/そちら/あちら/どちら) cho dễ phân biệt.
- [x] Khung bài học rộng ra khi đang làm bài; sửa lỗi số đè lên chữ.
- [x] Chuyển cổng FE dev sang 3080.
- [x] Viết nháp spec bảng xếp hạng (`spec/06-leaderboard.md`).

### Chạy thử và dữ liệu

- [ ] Khởi động lại FE, thử trọn luồng 1b với DB thật: đăng ký, đăng nhập, cánh cửa chào, đăng xuất.
- [ ] Xoá dữ liệu test (nhân viên "Test Một", "Test Hai" và tài khoản của họ).
- [ ] Tạo file danh sách nhân viên (để ngoài repo) rồi nạp vào DB.
- [ ] Đăng ký tài khoản của mình và đặt quyền `admin`.
- [ ] Deploy 1b: BE và FE lên cùng lúc; trên server nạp lời chào và danh sách nhân viên.

### Duyệt spec

- [ ] Bảng xếp hạng (`spec/06-leaderboard.md`): chốt L1 cách tính điểm, L2 mặc định theo tuần, L3 bảng nhỏ khi làm bài, L4 thứ tự làm.
- [ ] Soạn bài (`spec/07-content-editor.md`, sẽ viết): chỉ admin được nhập.
  - Nhập từ mới: gõ romaji, app tự đổi sang kana (chữ hoa ra katakana), có hỏi nhanh để học thuộc ngay khi nhập.
  - Nhập số đếm: thứ, ngày, tháng, có ghi chú cách đọc đặc biệt (ついたち, はつか, しがつ…).
  - Nhập mẫu câu: cấu trúc câu và chia động từ, nhập từ bài 1.
  - Từ đã xuất bản chỉ ẩn, không xoá; id không dùng lại.
  - Còn hỏi: mẫu câu là menu riêng hay gộp vào "Nhập từ mới".
- [ ] Chốt thứ tự làm: bảng xếp hạng trước hay soạn bài trước.

### Để sau

- [ ] Cân nhắc đưa `BE/seed/minna.json` ra khỏi repo public.
- [ ] Thêm gợi ý gần/xa cho この/その/あの ở bài 2.
