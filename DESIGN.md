---
name: Nihongo Dojo
description: Võ đường buổi sáng, nơi người Việt luyện kana và từ vựng tiếng Nhật mỗi ngày.
colors:
  primary: "#0369a1"
  primary-deep: "#075985"
  primary-soft: "#d4ecfb"
  on-primary: "#ffffff"
  background: "#f5fbff"
  surface-soft: "#e6f4fd"
  surface-card: "#ffffff"
  surface-cell: "#f3f9fe"
  ink: "#0f2537"
  ink-muted: "#4f6678"
  line: "#cfe4f3"
  line-fine: "#e0eef8"
  seal-vermilion: "#e8452c"
  success: "#0f734b"
  success-soft: "#e2f6ec"
  error: "#b82a2a"
  error-soft: "#fde7e7"
  gold: "#855c00"
  gold-soft: "#fff3d3"
typography:
  display:
    fontFamily: "Hiragino Maru Gothic ProN, Hiragino Sans, Yu Gothic UI, Yu Gothic, Meiryo, Noto Sans JP, Noto Sans CJK JP, sans-serif"
    fontSize: "clamp(100px, 22vw, 150px)"
    fontWeight: 500
    lineHeight: 1.1
  word:
    fontFamily: "Hiragino Maru Gothic ProN, Hiragino Sans, Yu Gothic UI, Yu Gothic, Meiryo, Noto Sans JP, Noto Sans CJK JP, sans-serif"
    fontSize: "clamp(40px, 9vw, 60px)"
    fontWeight: 700
    lineHeight: 1.6
  headline:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.55
rounded:
  input: "10px"
  control: "12px"
  button: "14px"
  answer: "16px"
  card: "18px"
  tile: "22px"
  dialog: "24px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "10px"
  lg: "14px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "52px"
  button-ghost:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "52px"
  button-outline:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  answer-option:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.answer}"
    height: "70px"
  answer-option-correct:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.answer}"
  answer-option-wrong:
    backgroundColor: "{colors.error-soft}"
    textColor: "{colors.error}"
    rounded: "{rounded.answer}"
  chip:
    backgroundColor: "{colors.surface-cell}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 14px"
    height: "50px"
---

# Design System: Nihongo Dojo

## Overview

**Creative North Star: "Võ đường buổi sáng"**

Sàn tập sáng và thoáng, mỗi ngày vào luyện vài đòn ngắn rồi về. Nền xanh nước nhạt là không gian yên tĩnh; chữ tiếng Nhật đứng giữa sàn, to và rõ; nút bấm chắc tay như dụng cụ tập.

Cảm giác chung là rõ ràng, ấm áp, cổ vũ. Trong lúc làm bài, giao diện nhường chỗ cho câu hỏi. Con dấu và nhân vật samurai chỉ bước ra ở màn kết quả, để nhận xét và động viên.

Dễ thao tác luôn đứng trước bắt mắt. Mỗi màn hình có một việc chính và một nút chính.

**Key Characteristics:**

- Tông xanh nước nhạt, hai chế độ sáng và tối.
- Chữ Nhật rất to, chữ Việt gọn bên cạnh.
- Thứ để bấm thì nổi, thứ để đọc thì phẳng.
- Xanh lá, vàng, đỏ dành cho kết quả học.
- Font hệ thống, không tải web font.

## Colors

Bảng màu xanh nước mát, điểm một chút son đỏ của con dấu. Giá trị trong frontmatter là chế độ sáng; mọi màu khai báo bằng `light-dark()` ở đầu `FE/app/assets/css/main.css`.

### Primary

- **Xanh nước sâu** (`--pri`): nút chính, liên kết, viền của thứ đang chọn, viền focus.
- **Xanh đáy** (`--pri2`): cạnh dưới của nút chính.
- **Xanh sương** (`--prisoft`): nền của mục đang chọn, quầng sáng quanh ô nhập đang gõ.

### Secondary

- **Son con dấu** (`--ver`): con dấu và vài điểm nhấn trong hình minh họa. Không dùng cho nút hay báo lỗi.

### Tertiary

- **Xanh đúng** (`--ok`, nền `--okbg`): câu đúng, bài đã xong, đủ 50 lần đúng.
- **Đỏ sai** (`--bad`, nền `--badbg`): câu sai, chữ hay sai.
- **Vàng nhắc** (`--gold`, nền `--goldbg`): sai một phần, mẹo nhớ, gợi ý.

### Neutral

- **Nền trời sớm** (`--bg`), **Nền ô** (`--soft`), **Thẻ** (`--card`), **Ô trong thẻ** (`--cell`).
- **Mực** (`--ink`) cho chữ chính, **Mực loãng** (`--muted`) cho chữ phụ.
- **Viền** (`--line`) cho khối và nút, **Viền mảnh** (`--line2`) cho dòng trong thẻ.

### Dark mode

| Biến | Tối | Biến | Tối |
|---|---|---|---|
| `--bg` | `#0b1622` | `--pri` | `#7cc8f5` |
| `--soft` | `#13263a` | `--pri2` | `#3d8fc4` |
| `--card` | `#10202f` | `--prisoft` | `#1b3a55` |
| `--cell` | `#0c1926` | `--onpri` | `#0b1622` |
| `--ink` | `#e8f3fb` | `--ok` / `--okbg` | `#3ccf91` / `#11372a` |
| `--muted` | `#9fb6c8` | `--bad` / `--badbg` | `#ff8a8a` / `#3c1818` |
| `--line` | `#24405a` | `--gold` / `--goldbg` | `#f5c04a` / `#33280f` |
| `--edge` (sáng `#64879f`) | `#5b7f9b` | | |
| `--line2` | `#1b3148` | `--ver` | `#ff6a4d` |

### Named Rules

**The Variable Only Rule.** Component không viết mã màu trực tiếp; chỉ dùng biến ở đầu `main.css`, để sáng, tối và màu nhấn sau này đổi ở một chỗ.

**The Result Colour Rule.** Xanh lá, vàng, đỏ nói về kết quả học, không dùng để trang trí.

**Màu của hình minh họa:** hình SVG dùng `--goldart` (`#b07d06`, tối `#f5c04a`) thay cho `--gold`, vì `--gold` đã làm đậm để chữ đạt 4.5:1.

## Typography

**Display Font:** Hiragino Maru Gothic ProN (dự phòng Yu Gothic UI, Meiryo, Noto Sans JP), qua class `.kana`
**Body Font:** font hệ thống (`--sans`)

Hai vai tách bạch: font Nhật cho chữ Nhật, font hệ thống cho tiếng Việt và romaji.

### Hierarchy

- **Display** (500, `clamp(100px, 22vw, 150px)`, 1.1): một chữ kana đang được hỏi.
- **Word** (700, `clamp(40px, 9vw, 60px)`, 1.6): từ vựng đang được hỏi.
- **Headline** (700, 26px, 1.25): tiêu đề trang và tiêu đề kết quả.
- **Title** (700, 20px, 1.3): tiêu đề khối.
- **Body** (400, 16px, 1.55): nội dung.
- **Label** (700, 14px): nhãn, chú thích, chip.

Đáp án là chữ Nhật dùng 28px, romaji 22px, nghĩa tiếng Việt 16px.

### Named Rules

**The Two Voices Rule.** Câu tiếng Việt không bao giờ nằm trong `.kana`; font Nhật làm vỡ dấu chồng. Câu có lẫn kana thì dùng `<JpMixed>`, nó chỉ bọc riêng phần kana.

**The Fourteen Rule.** Chữ phụ không nhỏ hơn 14px. Ngoại lệ duy nhất là số nhỏ ở góc ô (số phím 1–4, số lần sai).

**The Seven Hundred Rule.** Nét đậm nhất là 700; nét 800 của font hệ thống làm chữ có dấu đậm nhạt không đều.

## Layout

Khung nội dung rộng tối đa 1200px, trang chủ và trang con 1100px, đang làm bài 1320px. Từ 960px trở lên có hai cột: khung học và bảng tra (1.15 : 1); khi làm bài khung học chiếm 2/3. Dưới 960px còn một cột, chuyển giữa hai khung bằng tab dính dưới header.

Header cao 64px, dính trên cùng. Dưới 768px, menu thành thanh cố định ở đáy (64px, cộng `env(safe-area-inset-bottom)`) và footer ẩn. Từ 768px, header không có menu; footer 46px dính đáy.

Khoảng cách phổ biến là 6, 8, 10, 12, 14px; padding khối 20px, khe giữa hai cột 20px. Vùng bấm cao từ 44px, chip lọc 36px.

## Elevation & Depth

Nội dung học không dùng bóng mờ để xếp lớp. Chiều sâu đến từ cạnh dưới dày, đặc màu, giống phím bấm thật; thẻ thông tin nằm phẳng trên nền nhờ màu và viền.

### Shadow Vocabulary

- **Cạnh nút** (`box-shadow: 0 4px 0 var(--pri2)`): nút chính; nút phụ dùng `var(--line)`.
- **Nút đang bấm** (`box-shadow: 0 1px 0 var(--pri2)` kèm `translateY(3px)`): nút lún xuống.
- **Cạnh đáp án** (`border-bottom-width: 5px`): ô đáp án, ô ghép cặp.
- **Quầng nhấn** (`box-shadow: 0 0 0 4px var(--prisoft)`): ô nhập đang gõ; bản 3px cho bài tiếp theo.
- **Bóng nổi** (`0 18px 40px -20px`, `0 18px 40px -28px`, `0 10px 24px -14px`): chỉ có ở vài chỗ ngoài nội dung bài học, như menu nổi và ô trang chủ khi rê chuột; không nhân rộng.

### Named Rules

**The Press Rule.** Thứ để làm bài hoặc đi tiếp (nút chính, đáp án, ô ghép cặp) thì nổi; thứ để đọc (thẻ, danh sách, thống kê) thì phẳng, viền 1px. Chip, tab và nút viền là điều khiển phụ nên cũng phẳng.

## Shapes

Góc bo mềm, tăng theo kích thước khối: ô nhập nhỏ 10px, tab 12px, nút 14px, đáp án 16px, thẻ 18px, ô trang chủ 22px, hộp thoại 24px. Chip và thanh tiến độ bo tròn hẳn. Thứ bấm được viền 2px, thẻ viền 1px. Con dấu là hình tròn viền kép 5px, nghiêng -10 độ; đó là hình nghiêng duy nhất trong bộ component.

## Components

### Buttons

Chắc tay, bấm là thấy lún.

- **Primary (`.btn`):** cao 52px, nền `--pri`, chữ 17px, cạnh dưới 4px. Bản nhỏ `.sm` cao 44px. Bản rộng `.vgo` có số lượng ở bên phải ("5 từ ›").
- **Ghost (`.btn.ghost`):** nền `--bg`, chữ `--pri`, viền 2px, cạnh dưới `--line`.
- **Outline (`.btn2`):** phẳng, viền 1px, cho việc phụ trong thẻ. Hover đổi viền và chữ sang `--pri`.
- **States:** `:active` lún 3px; `:disabled` mờ 45%; focus viền 3px `--pri`, cách 2px.

### Chips

- **`.chipx`:** cao 44px (lọc: 36px), viền 1px. Đang chọn: viền `--pri`, nền `--prisoft`, có dấu ✓, kèm `aria-pressed`.

### Cards / Containers

- **`.card`, `.box`:** nền `--card`, viền 1px `--line`, bo 18px, padding 20px, không bóng. Dưới 600px, `.box` đổi thành padding 14px, bo 20px.
- **`.box.play`:** khung đang học, nền `--soft`, không viền.

### Inputs / Fields

- **`.fld input`, `.kinput`:** cao 50px, nền `--soft`, viền 2px, bo 14px. Focus: viền `--pri` và quầng 4px. Lỗi: viền `--bad`, chữ lỗi ngay dưới ô.
- **`.fi`:** ô điền phát âm, cao 44px, bo 10px, chữ đậm ở giữa.

### Navigation

- **Header:** logo bên trái; bên phải là tài khoản khi đã đăng nhập, hoặc icon Cài đặt khi chưa (từ 768px).
- **Thanh đáy (điện thoại):** 4 mục, icon trên chữ 14px; đang chọn nền `--prisoft`, chữ `--pri`.
- **Tab (`.pt`, `.tab`):** cao 44px, viền 2px, đang chọn như chip.

### Focus Layout

Đang làm bài: ẩn header, thống kê, tab, menu, footer; nền `--bg`. Hàng trên: nút ✕, thanh tiến độ (`--pri`), số câu; dưới 960px hàng này dính đỉnh, từ 960px trải trên cả hai cột. Đồng hồ là thanh mảnh màu `--edge`. Nút chính (`.pin`) ghim đáy, đi kèm khung đúng/sai. Đã trả lời ít nhất một câu thì thoát phải hỏi lại. Từ 960px, cả màn chọn bài, làm bài và kết quả cao đúng một màn hình, trang không cuộn: cột nào dài thì cuộn trong khung của cột đó.

### Home Trail

Khung `.hero` nền trời, bo 28px: bên trái là bài đang học và nút chính, bên phải (dưới 960px: ở dưới) là tranh núi, đường, cổng torii. Màu tranh ở biến `--scene-*`. Mỗi bài là một nút tròn có viền sáng; đã xong thì nền `--ok` và dấu ✓; đang học thì nút vàng cùng cỡ, samurai đứng trên. Chọn bài khác: samurai trượt theo con đường tới bài đó (0,5–1,1 giây), cách quá 3 bài thì tốc biến (0,36 giây), chữ bên trái trượt đổi theo (0,2 giây mỗi chiều). Bốn ô `.choice` có icon màu riêng (`--tile-*`), không dùng đỏ và xanh lá.

### Answer Options

Ô lớn nền `--card`, viền `--edge` (thứ bấm hoặc gõ được đều dùng viền này), lưới 2 cột, cao từ 70px, số phím 1–4 ở góc. Đúng: xanh lá. Sai: đỏ và rung 0,35 giây. Các ô còn lại mờ 50%.

### Match Pairs

Hai cột nút cao 62px. Đang chọn: `--prisoft`. Ghép đúng: xanh lá khoảng 0,3 giây rồi mờ 50%. Ghép sai: đỏ và rung.

### Goal Bar

Thanh 6px dưới mỗi chữ, có vạch ở 40% và 80%, đo số lần đúng tới mốc 50. Màu theo bậc: 1–19, 20–39, 40–49, đủ 50. Cách tô bậc đang có đề xuất đổi (R4, R5), chưa duyệt.

### Result Header

Samurai và con dấu cạnh nhau ở trên, kết quả và câu cổ vũ ở giữa bên dưới. Ba trạng thái: đúng hết (xanh lá), sai một phần (vàng), sai hết (đỏ); khung, con dấu và câu cổ vũ cùng màu.

## Do's and Don'ts

### Do:

- **Do** dùng biến màu ở đầu `main.css` và kiểm tra cả chế độ sáng lẫn tối, chữ đạt từ 4.5:1.
- **Do** giữ một nút chính cho mỗi màn hình, vùng bấm từ 44px.
- **Do** thử ở 375px và 1440px; app phải dùng tốt trên cả điện thoại và máy tính.
- **Do** để chip tự xuống dòng khi hết chỗ.
- **Do** tắt chuyển động khi người dùng chọn giảm chuyển động.
- **Do** hiện kana cỡ lớn kèm romaji nhỏ khi giới thiệu từ.

### Don't:

- **Don't** tải web font.
- **Don't** đặt câu tiếng Việt trong class `.kana`.
- **Don't** đưa menu trở lại header trên máy tính.
- **Don't** đổi tông xanh sang đỏ son hay bảng màu khác khi chưa được duyệt.
- **Don't** để trang có thanh cuộn ngang.
- **Don't** đưa samurai hay con dấu kết quả vào giữa lúc đang làm bài.
- **Don't** lấy hình minh họa từ app khác; hình là SVG tự vẽ hoặc ảnh của chủ dự án.
