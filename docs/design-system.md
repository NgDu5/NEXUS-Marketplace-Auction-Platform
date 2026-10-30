---
name: NEXUS Midnight Auction
description: Sàn hiện vật độc bản giao diện tối, vàng sâm panh trên nền tím than gần đen, chữ serif cho tiêu đề.
colors:
  background: "#12121c"
  surface-container-lowest: "#0d0d17"
  surface-container-low: "#1b1b25"
  surface-container: "#1f1f29"
  surface-container-high: "#292934"
  surface-container-highest: "#34343f"
  surface-bright: "#393843"
  on-surface: "#e4e1ef"
  on-surface-variant: "#d0c5b5"
  outline: "#998f81"
  outline-variant: "#4d463a"
  primary: "#f3cf90"
  primary-container: "#d6b477"
  on-primary: "#412d00"
  secondary: "#cdbdff"
  secondary-container: "#4e3d86"
  on-secondary-container: "#bfadfe"
  tertiary: "#83e7bd"
  tertiary-container: "#67cba3"
  on-tertiary: "#003827"
  error: "#ffb4ab"
  error-container: "#93000a"
  on-error-container: "#ffdad6"
typography:
  display-lg:
    fontFamily: "Noto Serif, serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: "68px"
    letterSpacing: "-0.02em"
  display-lg-mobile:
    fontFamily: "Noto Serif, serif"
    fontSize: "36px"
    fontWeight: 600
    lineHeight: "44px"
    letterSpacing: "-0.01em"
  headline-xl:
    fontFamily: "Noto Serif, serif"
    fontSize: "40px"
    fontWeight: 500
    lineHeight: "50px"
    letterSpacing: "-0.015em"
  headline-xl-mobile:
    fontFamily: "Noto Serif, serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: "36px"
  headline-lg:
    fontFamily: "Noto Serif, serif"
    fontSize: "30px"
    fontWeight: 500
    lineHeight: "38px"
  headline-md:
    fontFamily: "Noto Serif, serif"
    fontSize: "24px"
    fontWeight: 500
    lineHeight: "32px"
  headline-sm:
    fontFamily: "Noto Serif, serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "28px"
  body-lg:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "26px"
  body-md:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "22px"
  body-sm:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
  label-lg:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
    letterSpacing: "0.02em"
  label-md:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
    letterSpacing: "0.04em"
  label-sm:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "10px"
    fontWeight: 600
    lineHeight: "14px"
    letterSpacing: "0.08em"
rounded:
  DEFAULT: "4px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  space-xs: "4px"
  space-sm: "8px"
  space-md: "12px"
  space-lg: "16px"
  space-xl: "24px"
  gutter-mobile: "16px"
  gutter: "24px"
  margin: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.DEFAULT}"
    height: "44px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-container}"
  button-secondary:
    backgroundColor: "{colors.surface-container-high}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.DEFAULT}"
    height: "44px"
    padding: "0 20px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-container-highest}"
  button-ghost:
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.DEFAULT}"
    height: "36px"
    padding: "0 12px"
  button-danger:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.error}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.DEFAULT}"
    height: "44px"
    padding: "0 20px"
  input:
    backgroundColor: "{colors.surface-container-low}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.DEFAULT}"
    padding: "10px 12px"
  card:
    backgroundColor: "{colors.surface-container-low}"
    rounded: "{rounded.xl}"
    padding: "20px"
  chip:
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
---

# Design System: NEXUS Midnight Auction

## Overview

**Creative North Star: "Phòng đấu giá ban đêm"**

Giao diện tối, tiết chế, như một phòng trưng bày đóng cửa về đêm: nền tím than gần đen, hiện vật và con số được rọi bằng một sắc vàng sâm panh duy nhất. Tiêu đề dùng chữ serif (Noto Serif) tạo giọng trang trọng của nhà đấu giá; nội dung và dữ liệu dùng sans (Be Vietnam Pro) cho tiếng Việt đủ dấu, dễ đọc ở cỡ nhỏ. Hệ thống được dẫn xuất từ các bản xuất Stitch và đã được dựng thành mã (theme Tailwind + một nhóm lớp `nx-*`).

Mật độ vừa phải đến dày: bảng, KPI, lưới 12 cột cho các màn quản trị/người bán; màn người mua thoáng hơn nhưng vẫn dùng cùng bề mặt tông. Chiều sâu chủ yếu đến từ các tầng bề mặt (tonal layering), không phải từ bóng đổ. Màu trạng thái luôn kèm nhãn tiếng Việt, không chỉ dựa vào màu.

**Key Characteristics:**
- Nền tối nhiều tầng (từ `#0d0d17` đến `#393843`), phân tầng bằng độ sáng bề mặt.
- Một điểm nhấn vàng (`primary`) cho hành động chính, giá cao nhất, focus ring.
- Tím (`secondary`) cho thông tin, xanh bạc hà (`tertiary`) cho thành công/trực tiếp, đỏ nhạt (`error`) cho lỗi.
- Tiêu đề serif, thân sans, số tiền dùng chữ số đều (`tabular-nums`).
- Góc bo nhỏ cho điều khiển (4px), lớn hơn cho thẻ (12px).

## Colors

Bảng màu tối ấm: nền tím than, chữ trắng ngà tím nhạt, điểm nhấn vàng sâm panh; ba màu ngữ nghĩa phụ (tím, bạc hà, đỏ) chỉ xuất hiện như trạng thái.

### Primary
- **Vàng sâm panh** (`primary`): nút chính, giá cao nhất hiện tại, liên kết hành động, viền focus (`#f3cf90`, 2px).
- **Vàng đồng dịu** (`primary-container`): trạng thái hover của nút chính.
- **Nâu vàng đậm** (`on-primary`): chữ trên nút vàng.

### Secondary
- **Tím oải hương** (`secondary`, `secondary-container`): thông báo thông tin (Notice info) và chip tông violet.

### Tertiary
- **Bạc hà** (`tertiary`): thành công, phiên đang trực tiếp, thông báo "Đã xử lý".

### Neutral
- **Nền đêm** (`background`/`surface`): nền trang, cũng đặt trên `html, body`.
- **Tầng bề mặt** (`surface-container-lowest` đến `surface-container-highest`, `surface-bright`): lowest cho vùng lõm (khối số liệu, hero), low cho thẻ và ô nhập, container/high/highest cho khối lồng trong thẻ, hover và chip trung tính.
- **Chữ chính** (`on-surface`) và **chữ phụ be** (`on-surface-variant`): nội dung và mô tả.
- **Viền ấm** (`outline-variant`, thường ở độ mờ 20-40%): đường phân cách, viền thẻ; `outline` cho placeholder và nhãn bảng.
- **Lỗi** (`error`, `error-container`, `on-error-container`): luôn dùng ở độ mờ (container /20-/60) kèm viền `error/40`.

### Named Rules
**The One Gold Rule.** Vàng là giọng nói duy nhất của hành động và giá; không thêm điểm nhấn thứ hai cho nút chính.
**The Tonal Layer Rule.** Hơn kém một bậc bề mặt là đủ để tách khối; chỉ thêm viền khi cần ranh giới chức năng (thẻ, ô nhập).
**The Tinted Status Rule.** Trạng thái dùng nền mờ của màu ngữ nghĩa + viền cùng màu ở 30-40% + nhãn chữ (xem `Badge`), không dùng khối màu đặc.

## Typography

**Display/Headline Font:** Noto Serif (với serif dự phòng)
**Body/Label Font:** Be Vietnam Pro (với system-ui, sans-serif)

**Character:** Cặp serif trang trọng cho tiêu đề và sans hiện đại cho dữ liệu; thang chữ cố định theo token Stitch, có biến thể mobile cho display và headline-xl.

### Hierarchy
- **Display** (600, 56px/68px, -0.02em; mobile 36px/44px): tiêu đề hero.
- **Headline XL/LG** (500, 40px/50px và 30px/38px; XL mobile 28px/36px): tiêu đề trang (h1), thường `headline-lg` trên mobile và `headline-xl` từ `md`.
- **Headline MD/SM** (500/600, 24px/32px và 20px/28px): tiêu đề khối, giá nổi bật (`headline-sm` + `text-primary`).
- **Body** (400, 16/14/12px, dòng 26/22/18px): nội dung; mô tả giới hạn khoảng `max-w-2xl`.
- **Label** (600/500/600, 14/12/10px, giãn chữ 0.02/0.04/0.08em): nút, nhãn trường, chip, tiêu đề cột bảng, số liệu phụ.

### Named Rules
**The Tabular Money Rule.** Mọi số tiền, đếm lượt, đếm ngược dùng `tabular-nums`.

## Layout

Khung nội dung rộng tối đa 1240px; lưới 12 cột từ `lg`/`xl` (thường 4/8 hoặc 5/7) và xếp một cột trên mobile. Khoảng cách theo thang Stitch: 4, 8, 12, 16, 24px, gutter 16px (mobile) và 24px, lề trang 48px. Khối trong thẻ thường dùng padding 16-20px, khoảng cách 12-20px. Thanh thao tác dính đáy riêng cho mobile (đặt giá, thanh toán) và bố cục mobile có thành phần riêng. Lưu ý: in ấn đổi sang nền trắng chữ đen.

## Elevation & Depth

Phân tầng bằng tông bề mặt là chính; bóng đổ chỉ dùng cho lớp nổi (hero, hộp thoại, thanh dính, menu) và đậm trong nền tối. Thanh dính/tiêu đề trong suốt dùng làm mờ nền (`backdrop-blur`).

### Shadow Vocabulary
- **Lớp nổi** (`shadow-md`/`shadow-xl`/`shadow-2xl`, hoặc `0 4px 24px rgba(0,0,0,0.45)`): menu, hộp thoại, hero.
- **Thanh dính đáy** (`0 -4px 20px rgba(0,0,0,0.6)`): thanh thao tác mobile.

### Named Rules
**The Flat Card Rule.** Thẻ nghỉ không bóng; chỉ lớp nổi thật sự mới có bóng.

## Shapes

Góc bo theo hai bậc: điều khiển (nút, ô nhập) 4px; khối con, thông báo, ảnh 8px (`lg`); thẻ và vùng chứa 12px (`xl`); chip và chỉ báo tròn `full`. Viền 1px `outline-variant` ở độ mờ 20-40%. Biểu tượng là Material Symbols Outlined, mặc định không tô (FILL 0), tô khi đang chọn (`icon-fill`).

## Components

### Buttons
- **Shape:** góc 4px, cao 44px (ghost 36px), padding ngang 20px (ghost 12px), khoảng cách icon 8px.
- **Primary:** nền vàng, chữ nâu vàng đậm, label-lg; hover chuyển sang `primary-container`.
- **Secondary:** nền `surface-container-high`, chữ `on-surface`, viền `outline-variant`; hover lên `highest`.
- **Ghost:** chữ vàng, hover nền `surface-container-high`.
- **Danger:** nền `error-container/40`, chữ và viền `error`.
- **Disabled / Focus:** mờ 50%, con trỏ không được phép; vòng focus-visible toàn cục 2px vàng, offset 2px.

### Chips
- Hình viên thuốc, label-sm, padding 8x2px. Tông gold/mint/violet/error/muted: nền mờ, chữ cùng màu, viền 30-40%. `Badge` ánh xạ mã trạng thái sang nhãn tiếng Việt.

### Cards / Containers
- **Corner Style:** 12px (`nx-card`: `surface-container-low`, viền `outline-variant/40`); nhiều thẻ trang đấu giá dùng nền thẻ không viền, padding 20px.
- **Nested:** khối con `lg` 8px trên `surface-container` hoặc `surface-container-lowest`.

### Inputs / Fields
- Nền `surface-container-low`, viền `outline-variant`, góc 4px, padding 12x10px, placeholder `outline`; focus đổi viền sang vàng, bỏ outline mặc định. Nhãn: label-md, `on-surface-variant`, cách trường 6px.

### Navigation
- Breadcrumb ở đầu trang người bán/vận hành (label-sm, mục hiện tại tô vàng). Mobile có thanh thao tác dính đáy.

### Feedback
- `Notice` bốn tông (info/warn/error/ok) có icon; `ErrorMessage` có mã yêu cầu; `QueryState` hiển thị đang tải, lỗi, trống.

### Bảng
- Tiêu đề cột label-sm màu `outline`, ô body-md, đường kẻ `outline-variant/20-40`, padding 16x12px.

## Do's and Don'ts

### Do:
- **Do** dùng lớp `nx-btn`, `nx-btn-secondary`, `nx-btn-ghost`, `nx-btn-danger`, `nx-input`, `nx-card`, `nx-chip` trước khi tạo kiểu mới.
- **Do** lấy màu, cỡ chữ, bo góc từ token theme (`bg-surface-container-low`, `font-body-md text-body-md`), không viết hex tùy ý.
- **Do** giữ tiêu đề bằng serif, dữ liệu và nhãn bằng Be Vietnam Pro; số tiền dùng `tabular-nums`.
- **Do** ghi trạng thái bằng nhãn tiếng Việt cùng màu (Badge), kèm icon khi cần.
- **Do** giữ vòng focus-visible vàng 2px và tôn trọng `prefers-reduced-motion`.

### Don't:
- **Don't** đặt thêm điểm nhấn thứ hai cạnh vàng cho hành động chính.
- **Don't** dùng bóng đổ cho thẻ ở trạng thái nghỉ; chỉ lớp nổi.
- **Don't** dùng khối màu đặc cho trạng thái; dùng nền mờ + viền + nhãn.
- **Don't** tải phông hoặc icon từ CDN; phông và Material Symbols đã được đóng gói cục bộ.

### Không được chuẩn hóa (khiếm khuyết bản dựng đang mang)
- Lớp `nx-eyebrow` và hàng chữ HOA cỡ nhỏ làm kicker/eyebrow phía trên tiêu đề (AuctionWinsPage, RelatedProducts, v.v.) là lỗi sàn thủ công, không phải quy tắc cho màn mới.
- Một vài bóng lệch ngoại lệ (`0_1px_8px rgba(0,0,0,0.04)`) gần như vô hình trên nền tối.

<!-- Reference Guide for Nexus Design System - Updated for HCJJ0T-96 App Shell & Typography -->

