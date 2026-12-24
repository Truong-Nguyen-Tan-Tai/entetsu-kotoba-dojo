# Ý tưởng

Các ý tưởng chưa lên lịch, ghi lại ngày 18/12/2026 sau khi rà soát dự án. Khi chọn làm ý nào thì viết spec trong `spec/` và chuyển việc sang `todo.md`.

Đề xuất cho tuần tới (ngoài 7c): **sao lưu tự động**, **"Ôn hôm nay"**, **nút phát âm**.

## 1. Cho người học

- [ ] **"Ôn hôm nay"**: một nút gom các từ hay sai và các từ lâu chưa ôn, lấy từ mọi bài, theo kiểu lặp lại ngắt quãng. App đã có điểm yếu `s` của từng từ (`useProgress`); còn thiếu ngày ôn gần nhất và một hàng đợi theo ngày. Là tính năng giúp nhớ từ lâu nhất.
- [ ] **Nút 🔊 phát âm** cạnh mỗi từ, dùng giọng đọc có sẵn của trình duyệt (`speechSynthesis`, giọng `ja-JP`). Miễn phí, không vướng bản quyền như audio giáo trình (U4). Kiểm tra trước: máy Windows của công ty có giọng tiếng Nhật không.
- [ ] **Xuất / nhập tiến độ**: tiến độ chỉ nằm trong localStorage, đổi máy, đổi trình duyệt hay xóa dữ liệu là mất. Nút xuất ra một đoạn mã hoặc file, và nút nhập lại. Không cần đăng nhập.
- [ ] Chỗ đặt **"Ôn hôm nay"** ở trang chủ: ô "Thách đấu" đã dành cho "Ngữ pháp" (07-D2), nên cần chỗ khác, ví dụ card "Tiếp tục bài đang học".

## 2. Biết app được dùng thế nào

- [ ] **Bộ đếm ẩn danh**: số lượt vào mỗi ngày, số bài đã học hoặc kiểm tra, bài nào hay được chọn. Không đăng nhập, không lưu thông tin cá nhân. Có số liệu mới biết nên làm tiếp phần nào.

## 3. An toàn dữ liệu và vận hành

- [ ] **Sao lưu nội dung tự động**: nội dung nhập qua app chỉ nằm trong DB, mà DB dùng chung với staging. Đặt cron trên server chạy `npm run content:export -- <file>` mỗi ngày, lưu file ra ngoài repo, giữ vài bản gần nhất. Rủi ro lớn nhất hiện tại.
- [ ] **CI trên GitHub**: một GitHub Action chạy `npm test`, `npm run test:e2e`, `npm run lint` ở BE và `npx nuxi typecheck` ở FE mỗi lần push. Không đụng tới server.
- [ ] **Test cho FE**: chưa có test nào. Bắt đầu với các hàm thuần: `structureToKana`, `suggestCountingMeaning`, `romajiToKana`, cách tính điểm yếu.

## 4. Dọn dẹp

- [ ] **Bớt công tắc**: `PUBLIC_LEARNING`, `CONTENT_EDIT_OPEN`, và `REGISTER_OPEN` (spec chờ duyệt). Cái nào chắc không dùng nữa thì chốt bỏ.
- [ ] **`BE/seed/minna.json` trong repo public**: quyết giữ hay bỏ (bản quyền giáo trình).
- [ ] Dọn các mục cũ trong `todo.md` (ngày 17/12) đã xong hoặc không còn đúng.

## 5. Mục tiêu ban đầu chưa làm

- [ ] **Bản tiếng Việt cho người Nhật** (cho sếp): một trong hai mục tiêu ban đầu (CLAUDE.md), chưa có dòng code nào. Kiến trúc đã chừa sẵn chỗ (`courses`, đường dẫn `/vi/`). Nếu vẫn muốn làm thì đưa vào lộ trình.
