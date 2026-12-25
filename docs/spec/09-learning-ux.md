# 09. Giao diện phần học và màu: rà soát, sửa lỗi, đề xuất

| | |
|---|---|
| Trạng thái | F2, F3, F4, F5, F7, F9: **đã code** (25/12/2026), **chưa chạy thử**. F6, F8: làm cùng R1. F1 và R1–R10: **chờ duyệt** |
| Cập nhật | 25/12/2026 (đối chiếu với code: F3, F6–F8, ghi chú R1, R2, R4, R5) |
| Phụ thuộc | [05](05-ui.md) (màu, bố cục, U3), [08](08-public-learning.md) (K5, K6) |

## 1. Đã xem gì

Xem trang thật `https://kotoba.entetsu.org` ngày 24/12/2026, chưa đăng nhập, Chrome trên máy tính (1626×910) và khung giả lập rộng 375px, cao 667, 800 và 880px. Đã làm thử: học chữ mới, điền phát âm, ghép cặp, học từ vựng.

**Chưa xem:** code, điện thoại thật (nhất là lúc bàn phím bật), màn kiểm tra từ vựng tới hết bài, trang Ngữ pháp (chưa lên production), `/admin`.

Cột "Nguyên nhân" bên dưới là **phỏng đoán từ bên ngoài**, trừ khi ghi "đã đo". Kiểm tra trong code trước khi sửa.

## 2. Vấn đề chính

Ở 375×667, header, nút quay lại, hàng thống kê, tab và menu dưới chiếm khoảng nửa màn hình **trong lúc làm bài**. Trắc nghiệm bị khuất đáp án 3, 4. Ghép cặp chỉ thấy khoảng 3/5 cặp. Trả lời xong thì nút "Tiếp tục" nằm ngoài màn hình. Người học phải cuộn ở gần như mỗi câu.

## 3. Nhóm F: sửa lỗi

| # | Hiện tượng | Lệch với | Nguyên nhân | Cách sửa |
|---|---|---|---|---|
| F1 | Máy tính, chưa đăng nhập: trang chủ không có đường vào Cài đặt | 05: Cài đặt mở cho mọi người | Đã đo: từ khoảng 770px, `nav.menu` là `display:none` (05, đổi 18/12) và K5 bỏ nút tài khoản | Thêm icon ⚙ có `aria-label="Cài đặt"` ở góc phải header khi chưa đăng nhập. **Không** đưa menu trở lại. Sửa K5 ("chỉ logo") nên **cần chủ dự án đồng ý** |
| F2 | Mẹo nhớ chữ vỡ dấu: "Dâ´u cộng", "Châ´m trên đâ`u". Bị cả ở ô "Dễ nhầm" | 04 đã ghi: font tiếng Nhật không dựng được dấu chồng | Đã đo: chữ đúng chuẩn NFC, nhưng đoạn văn dùng dãy font Nhật (`Hiragino…, Yu Gothic UI, Meiryo…`) | Câu tiếng Việt dùng `var(--sans)`; chỉ bọc riêng kana bằng font Nhật. Tìm mọi chỗ khác có tiếng Việt nằm trong font Nhật |
| F3 | Chữ đúng/sai/vàng ở chế độ sáng chưa đạt 4.5:1 | 05 mục 1 | Đã đo, xem mục 5 | Đổi 3 biến theo mục 5 |
| F4 | Nhiều chữ 12px, 13px (ô bài học, mẹo nhớ, mô tả nhóm) | 05 mục 4: chữ phụ ≥ 14px | Đã đo | Nâng lên 14px |
| F5 | Máy tính, đang làm bài: hàng tab bảng chữ bị cắt, có thanh cuộn ngang | 05 mục 5.3: không có thanh cuộn ngang | Cột phải hẹp | Cho tab xuống dòng, hoặc ẩn tab khi bảng đang bị che |
| F6 | Điện thoại: trả lời xong, "Tiếp tục" nằm ngoài màn hình (375×667: đáy nút ở 847px) | 05 mục 4: nút chính ở vị trí cố định, ngay trên thanh menu | Đã đo | Ghim nút chính của màn làm bài ở đáy (`position: sticky/fixed`), tính cả `env(safe-area-inset-bottom)` |
| F7 | Vào "học chữ mới" thì trang tự cuộn: điện thoại mất nửa trên あ い, máy tính mất tiêu đề và nút "Dừng". Phần giới thiệu từ vựng cũng bị trên máy tính | | Không phải do focus: `plugins/autofocus.ts` đã có `preventScroll`. Theo code, nhiều khả năng do `scrollToPlay()` (`useKanaGame.ts`, `useVocabGame.ts`) cuộn khung lên sát mép trên nên header dính che mất. Chưa chạy thử để xác nhận | Thêm `scroll-margin-top` cho `#play`, `#vplay` bằng chiều cao header; điện thoại cộng thêm hàng tab dính |
| F8 | Điện thoại, học từ vựng: thanh tiến độ co lại thành một chấm hoặc mất hẳn | | Tên bài và nút "Dừng" chiếm hết hàng | Thanh tiến độ nằm hàng riêng, rộng 100%. Nếu làm R1 thì gộp vào R1 |
| F9 | Chữ có dấu đậm nhạt không đều ở "Bắt đầu học", "Kiểm tra cả bài", ô chọn bài | | `font-weight: 800` với font hệ thống; có thể nét 800 thiếu ký tự có dấu | Hạ xuống 700. **Không** tải web font (05 mục 5.1) |

## 4. Nhóm R: đề xuất cần duyệt

| # | Câu hỏi | Đề xuất |
|---|---|---|
| R1 | Mở lại U3 và làm layout `focus` cho mọi màn đang làm bài? | Có. Điện thoại chỉ còn: hàng trên `✕ · thanh tiến độ · 2/29`, câu hỏi, đáp án, nút chính ghim đáy. Ẩn header, thống kê, tab, menu dưới. Máy tính: giữ cột phải như hiện tại, ẩn footer. ✕ hỏi lại nếu đã trả lời ít nhất 1 câu |
| R2 | "Điền phát âm": bấm "Chấm điểm" khi còn ô trống thì hỏi lại? | Có: "Còn 18 ô trống. Vẫn chấm?". Không dùng `confirm()` của trình duyệt |
| R3 | Lời khen theo tỉ lệ đúng? Hiện đúng 1/20 vẫn ra "Kỷ lục mới!" và "Khá lắm!" (đổi quyết định 22/12 ở 05 mục 5.3) | Sai một phần mà đúng ≥ 50%: giữ "Khá lắm! Cố thêm chút nữa.". Dưới 50%: "Mới bắt đầu thôi, ôn lại nhé!". "Kỷ lục mới!" chỉ hiện khi đã có kỷ lục trước đó và đúng ≥ 50%; kỷ lục vẫn được lưu |
| R4 | Mốc trung gian trước "thuộc" (50 lần đúng)? | Có, chỉ đổi cách hiện, không đổi dữ liệu: 0 = Mới · 1–19 = Đang học · 20–49 = Đang nhớ · 50 = Thuộc. Ô thống kê thêm số "Đang nhớ" |
| R5 | Bậc 1–19 lần đúng đang tô đỏ, trùng nghĩa với "sai". Đổi? | Có: một màu `--pri` đậm dần theo bậc, đủ 50 thì `--ok`. Đỏ chỉ dành cho sai |
| R6 | Phản hồi rõ hơn khi ghép và khi gõ sai? | Ghép đúng: nháy xanh khoảng 0,3 giây rồi mới mờ. Chữ gõ sai: ≥ 16px, bỏ gạch ngang, ghi "Bạn gõ: o" |
| R7 | Viền rõ hơn cho thứ bấm hoặc gõ được? | Có: biến mới `--edge` (mục 5), dùng cho ô đáp án, ô nhập, nút viền. Thẻ thông tin giữ `--line` |
| R8 | Bớt mảng đỏ ở màn kết quả? | Có: ô chữ sai nền `--card`, chỉ viền và đáp án màu `--bad`. Giữ khung kết quả 3 màu và samurai. Ô "Dễ nhầm" đổi từ đỏ sang `--gold`, vì là mẹo chứ không phải lỗi |
| R9 | Ẩn mục "Cửa chào mừng" trong Cài đặt khi chưa đăng nhập? (K6 đang ghi là hiện) | Có, vì người chưa đăng nhập không bao giờ thấy cửa |
| R10 | Gọn trang luyện chữ cái? | Có: "Bắt đầu học" lên trên phần giải thích; giải thích dài thu vào nút "?"; khi làm bài chỉ một nút "Tra bảng chữ", ghi rõ "trừ nửa điểm" |

### Ghi chú khi làm (25/12/2026, đối chiếu với code)

Bổ sung cho các đề xuất trên, **vẫn chờ duyệt** cùng với chúng:

- **R1:** ẩn header, tab, menu bằng class khi đang làm bài, **không** đổi layout của Nuxt giữa bài: đổi layout tạo lại trang, mà rời trang thì `leave()` xóa lượt đang làm. "Tra bảng chữ" trên điện thoại chuyển sang khung bảng chữ, nên khi ẩn tab phải có nút quay lại bài.
- **R2:** Enter ở ô cuối cũng chấm điểm nên cũng phải hỏi lại. Hết giờ thì chấm luôn, không hỏi.
- **R4, R5:** thanh màu hiện chia 1–19, 20–39, 40–49, đủ 50. Nếu duyệt thì dùng chung mức của R4 (1–19, 20–49, đủ 50) cho cả nhãn, thanh màu và chú thích.

### Bố cục R1 trên điện thoại

```
┌──────────────────────────────┐
│ ✕  ▬▬▬▬▬▬▬──────────   2/29 │  cao khoảng 52px
├──────────────────────────────┤
│ Chọn từ tiếng Nhật có nghĩa  │
│            tôi               │
│ ┌───────────┐ ┌───────────┐  │
│ │  あのかた  │ │   わたし   │  │
│ └───────────┘ └───────────┘  │
│ ┌───────────┐ ┌───────────┐  │
│ │   ～さん   │ │ わたしたち │  │
│ └───────────┘ └───────────┘  │
├──────────────────────────────┤
│ Chưa đúng: わたし · watashi   │  chỉ hiện sau khi trả lời
│ [          Tiếp tục         ]│  ghim đáy
└──────────────────────────────┘
```

Dùng `100dvh`, không dùng `100vh`, để thanh địa chỉ của trình duyệt điện thoại không che nút.

## 5. Màu

Nhìn chung bảng màu dễ chịu: tông xanh nhạt, chữ chính 15:1, chữ phụ ≥ 5.3:1. Ở chế độ tối không phải đổi ba màu dưới đây.

**F3, chế độ sáng.** "Thấp nhất" tính trên cả bốn nền `--bg`, `--soft`, `--card`, `--cell` và nền nhạt cùng màu:

| Biến | Hiện tại | Thấp nhất | Đổi thành | Thấp nhất |
|---|---|---|---|---|
| `--ok` | `#178a5d` | 3.86 | `#0f734b` | 5.21 |
| `--bad` | `#d33a3a` | 4.00 | `#b82a2a` | 5.22 |
| `--gold` | `#b07d06` | 3.24 | `#855c00` | 5.31 |

`--gold` cũng dùng trong hình minh họa (sao, bút chì). Nên tách biến riêng cho hình (`home/Art.vue`, `auth/Art.vue`) để hình không bị tối đi.

**R7, biến mới `--edge`** (viền cần ≥ 3:1 với nền, hiện `--line` chỉ 1.2–1.3 ở chế độ sáng):

| Chế độ | `--edge` | Thấp nhất trên bốn nền |
|---|---|---|
| Sáng | `#64879f` | 3.40 |
| Tối | `#5b7f9b` | 3.63 |

## 6. Giữ nguyên

Đã có quyết định hoặc đang tốt, **không sửa** khi làm spec này:

- Máy tính không có menu trên header; footer dính đáy (05).
- Danh sách từ cuộn trong khung riêng; ba trạng thái màu và samurai ở khung kết quả (05 mục 5.3).
- Font hệ thống, tông xanh, tên các ô trang chủ (05).
- Phím 1–4 và Enter, che danh sách khi làm bài, chấp nhận cả `si`/`shi`, giải thích chữ dễ nhầm.
- Nút phát âm: đã có ở `ideas.md` và giai đoạn 4, không làm trong spec này.
- Khóa localStorage `katakana-dojo-v3` và id của từ: không đổi cấu trúc.

## 7. Thứ tự làm

1. **9a**: F2, F3, F4, F5, F7, F9, và F1 nếu đã đồng ý.
2. **9b**: R1 cùng F6, F8, vì R1 làm lại đúng hai chỗ đó. Không duyệt R1 thì sửa F6, F8 riêng.
3. **9c**: R2–R10 đã duyệt.

Trang Ngữ pháp (7c-2, 7c-3) dùng chung khung làm bài thì áp dụng cùng quy tắc. Nên xong 9b rồi mới code 7c-3, để màn Ghép câu không phải làm lại.

## 8. Nghiệm thu

Thử ở chế độ sáng và tối, tại 375×667, 390×844, 768 và 1440px.

**Nhóm F**

- F1: mở trang chủ trên máy tính khi chưa đăng nhập, tới được `/settings` bằng một lần bấm.
- F2: "Dấu cộng", "Chấm trên đầu", "zíc zắc" hiện đúng dấu ở màn học chữ, bảng chữ và kết quả, trên Windows.
- F3: chữ `--ok`, `--bad`, `--gold` đạt ≥ 4.5:1 trên mọi nền ở mục 5.
- F4: không còn chữ nhỏ hơn 14px trong phần học (trừ số nhỏ ở góc ô).
- F5: không có thanh cuộn ngang ở bất kỳ kích thước nào ở trên.
- F6: 375×667, trả lời xong thấy ngay nút "Tiếp tục", không phải cuộn.
- F7: vào bài học chữ あ–お, thấy đủ chữ あ và nút "Dừng" mà không phải cuộn lên.
- F8: thanh tiến độ nhìn thấy rõ ở 375px.
- F9: "Bắt đầu học" đậm đều trên Chrome Windows.

**Nhóm R** (mục đã duyệt)

- R1: 375×667, thấy trọn câu hỏi với 4 đáp án, và trọn 5 cặp ở bài ghép, không phải cuộn. Khi bàn phím bật, ô "Gõ romaji" và nút "Trả lời" không bị che (thử máy thật).
- R2: điền 2/20 rồi bấm "Chấm điểm" thì hiện hỏi lại; chọn "Làm tiếp" thì chữ đã gõ còn nguyên.
- R3: đúng 1/20 không hiện "Kỷ lục mới!" hay "Khá lắm!".
- R4, R5: từ đúng 5 lần hiện "Đang học", thanh không có màu đỏ.
- R6–R8: ghép đúng thấy nháy xanh; sai 19/20 màn hình không ngập nền đỏ; ô đáp án tách rõ khỏi nền.
- Tiến độ đã có trong localStorage giữ nguyên trước và sau khi cập nhật.
