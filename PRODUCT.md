# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Người dùng chính:** người Việt học tiếng Nhật trình độ N5–N4, dùng app hằng ngày. Nhóm nội bộ, khoảng 18 người.
- **Hoàn cảnh:** lượt học ngắn, trên cả điện thoại và máy tính. App phải **hoạt động tốt trên cả hai** (chủ dự án chốt 25/12/2026).
- **Việc cần làm:** nhận mặt chữ Hiragana, Katakana và thuộc từ vựng theo từng bài của giáo trình Minna no Nihongo.
- **Người dùng phụ:** admin soạn nội dung ở `/admin`.
- **Chưa làm:** bản tiếng Việt cho người Nhật, giao diện tiếng Nhật. Cơ chế học dùng chung, chỉ khác nội dung và chữ trên giao diện.

## Product Purpose

Giúp người học **nhớ lâu và nhớ đúng** kana và từ vựng. Đây là thước đo thành công: khi hai hướng thiết kế mâu thuẫn, chọn hướng giúp nhớ tốt hơn.

## Positioning

Học từ vựng đi theo từng bài Minna no Nihongo, kèm mẹo nhớ và giải thích chữ dễ nhầm viết bằng tiếng Việt. Chữ và từ hay sai được hỏi lại nhiều hơn ở các lượt sau.

## Operating Context

- Học tự do, không cần đăng nhập (`PUBLIC_LEARNING=1`). Chỉ admin đăng nhập, ở `/admin/login`.
- Tiến độ lưu trong trình duyệt (localStorage), mỗi máy một bản, mất khi đổi máy hoặc xóa dữ liệu.
- Dùng song song với giáo trình Minna no Nihongo.

## Capabilities and Constraints

**Đang có:** học chữ mới, điền phát âm, ghép cặp, kiểm tra; học từ vựng theo nhóm, ghép cặp, kiểm tra; mẫu câu của bài; chia động từ. Ghép câu đã duyệt, chưa code.

**Ràng buộc:**

- Ưu tiên của chủ dự án: **dễ thao tác trước, bắt mắt sau**.
- Quyết định đã duyệt trong `docs/spec/05-ui.md` là ràng buộc, gồm màu, font, bố cục và cỡ chữ. Phần "Giữ nguyên" trong `docs/spec/09-learning-ux.md` (mục 6) cũng vậy.
- Làm theo spec: chủ dự án duyệt rồi mới code.
- Nuxt 4, chạy phía trình duyệt (`ssr: false`). Quy ước code ở `FE/CLAUDE.md`.
- Không đổi khóa localStorage `katakana-dojo-v3`, cấu trúc của nó và id của từ, để tiến độ đã có không mất.
- Chữ Hán đang ẩn (`SHOW_KANJI = false`); dữ liệu vẫn giữ furigana.
- Không dùng audio của giáo trình, không chép nguyên văn giải thích hay câu ví dụ trong sách (bản quyền).

**Chưa quyết định, không tự làm:**

- R2–R5, R9 và phần còn lại của R10 trong `docs/spec/09-learning-ux.md`: **chờ duyệt**. F1–F9, R1, R6–R8 đã duyệt.
- Người học có đăng nhập lại hay không. Bảng xếp hạng và thách đấu tạm gác vì cần tài khoản người học.

## Brand Commitments

- Tên: Nihongo Dojo, viết kèm にほんご どうじょう. Chủ đề võ đường.
- Con dấu samurai và ba nhân vật samurai ở màn kết quả, do chủ dự án cung cấp.
- Giao diện viết bằng tiếng Việt.

## Evidence on Hand

- Nhân vật: `FE/public/mascot/` (`mascot-perfect.svg`, `mascot-some.svg`, `mascot-fail.svg`).
- Kana và mẹo nhớ: `FE/app/data/ja/kana.ts`. Từ vựng: API `/api/courses/ja-vi/lessons`.
- Danh sách từ, động từ và câu tự soạn: `dictionary/`.
- Rà soát giao diện ngày 24/12/2026: `docs/spec/09-learning-ux.md`.
- Không có số liệu sử dụng, lời nhận xét hay kết quả học tập. Không được bịa ra.

## Product Principles

1. **Nhớ đúng trước, vui sau.** Phản hồi phải nói rõ đúng hay sai và vì sao.
2. **Tốt trên cả điện thoại và máy tính.** Câu hỏi, đáp án và nút tiếp theo phải thấy và bấm được ngay trên cả hai.
3. **Mỗi việc một màn hình.** Người mới nhìn vào biết ngay phải bấm gì.
4. **Chỗ hay sai được ôn nhiều hơn**, và người học thấy được mình đang yếu ở đâu.
5. **Không làm mất tiến độ** của người học khi app thay đổi.

## Accessibility & Inclusion

- Chữ trên nền đạt tương phản tối thiểu 4.5:1, ở cả chế độ sáng và tối.
- Chữ phụ không nhỏ hơn 14px; vùng bấm từ 44px.
- Tôn trọng cài đặt giảm chuyển động.
- Dùng được bằng bàn phím trên máy tính (phím 1–4, Enter).
- Tiếng Việt phải hiện đúng dấu, không dùng font tiếng Nhật cho câu tiếng Việt.
