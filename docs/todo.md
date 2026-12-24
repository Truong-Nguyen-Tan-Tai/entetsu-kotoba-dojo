# Việc cần làm

Ghi theo ngày, mới nhất ở trên. Đánh dấu `[x]` khi xong; việc chưa xong thì chép sang ngày sau hoặc để nguyên ở ngày cũ. Thiết kế chi tiết nằm trong `spec/`.

## Tuần sau (từ 21/12/2026)

Làm theo thứ tự:

1. [x] **Chạy thử 7c-1** (đã code, chưa thử): build BE và FE, restart BE (migration `Patterns`), vào `/admin/patterns`, thêm `N1 ha N2 desu` kèm 2 ví dụ ở bài 1; xem thẻ "Mẫu câu" ở màn Từ vựng bài 1. Ổn thì deploy (trên server: pull, build, restart; migration tự chạy).
2. [x] **Duyệt 7c-2, 7c-3** (`spec/07-content-editor.md`, mục "7c-2, 7c-3", D1–D8; 23/12/2026): chia động từ và ghép câu thành bài tập ở trang Ngữ pháp, nội dung từ `dictionary/verbs/Mau-cau-theo-the.md` và `dictionary/sentences/`, lệnh `drill:import`. Thay cho 7c+ (bỏ) và 7c-2 cũ. Duyệt xong thì code.
3. [ ] **Chạy thử 7c-2** (đã code 23/12): BE `npm run build`, restart (migration `Drills`), `npm run drill:import -- ../dictionary`; mở `/ja/grammar` từ ô "Ngữ pháp" ở trang chủ. Ổn thì deploy; trên server nhớ chạy `drill:import` sau khi pull và build.
4. [ ] **Code 7c-3** (Ghép câu).
5. [ ] Nhập nội dung bài 4 trở đi bằng màn soạn bài; ghi lại chỗ nào nhập còn bất tiện.

Để sau (ý tưởng lớn hơn ở [ideas.md](ideas.md): Ôn hôm nay, nút phát âm, sao lưu tự động, CI…):

- [ ] Sửa các dòng `vocab:import` còn bỏ qua (`ICカード`); thêm nghĩa trong ngoặc cho các ô "Trái nghĩa" chưa có (`小さい（ちいさい） (nhỏ)`) để tìm được bằng tiếng Việt.
- [ ] Chỉnh lại lời chào trên cửa (hiện chỉ hiện khi đăng nhập; học tự do thì không có cửa).
- [ ] Gợi ý gần/xa cho この/その/あの ở bài 2.
- [ ] Cân nhắc đưa `BE/seed/minna.json` ra khỏi repo public.
- [ ] Xoá dữ liệu test (nhân viên "Test Một", "Test Hai" và tài khoản của họ).
- Tạm gác (cần tài khoản người học, xem `spec/08-public-learning.md`): bảng xếp hạng (`spec/06`, L1–L4), thách đấu, cờ đăng ký tự do (`REGISTER_OPEN`, H1–H4).

## 18/12/2026

### Đã xong trong ngày

- [x] Tạo file mẫu danh sách nhân viên (để ngoài repo).
- [x] Đai theo trình độ: N5 trắng, N4 nâu, N3 đen, admin đai sư phụ. Hiện ở đăng ký bước 2, cửa chào và Cài đặt (`spec/05-ui.md`).
- [x] Bỏ kiểm tra định dạng ở form đăng ký (chỉ tối đa 50 ký tự), bỏ ô nhập lại mật khẩu, thêm popup chào mừng.
- [x] Header: bỏ menu trên máy tính, thêm nút tài khoản (Cài đặt, Đăng xuất).
- [x] Sửa lỗi `read ECONNRESET` khi kết nối MySQL để lâu.
- [x] Viết và duyệt `spec/07-content-editor.md` (soạn bài; mẫu câu là menu riêng).
- [x] 7a: Nhập từ mới, quyền admin, lệnh `user:set-role`, `content:export`. Footer dính dưới màn hình.
- [x] 7a+: tìm từ theo nghĩa tiếng Việt từ các file tự soạn trong `dictionary/`, lệnh `vocab:import`; bỏ JMdict. Lệnh import đọc được bảng nhiều cột (số đếm, kính trọng, thể ます, trái nghĩa, ô có `/`). Đã import N5 v2, N4, N3 (khoảng 1.040 từ).
- [x] Cờ `CONTENT_EDIT_OPEN` (mở soạn bài cho mọi người; hiện không dùng vì chỉ admin đăng nhập).
- [x] Spec 08: học tự do không cần đăng nhập (`PUBLIC_LEARNING=1`), soạn bài chuyển hẳn sang `/admin`, chỉ admin đăng nhập ở `/admin/login`.
- [x] 7b: Nhập số đếm (`/admin/counting`), chủ đề "Số đếm" ở phần học, nhãn ⚠ cách đọc đặc biệt.
- [x] Deploy lên server: 7a, 7a+, 7b, spec 08; đã chạy thử ổn.
- [x] 7c-1 (code xong, chưa chạy thử): Nhập mẫu câu (`/admin/patterns`), thẻ "Mẫu câu" ở bảng từ của bài.
- [x] Viết spec 7c+ (chờ duyệt).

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
