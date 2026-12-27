# Hệ thống thiết kế CaseLaw

**Phiên bản:** 1.0 — tháng 12/2026  
**Áp dụng cho:** 24 trang HTML, `css/style.css`, `css/components.css`, `css/responsive.css`.

## 1. Định hướng thị giác

- **Từ khoá:** học thuật, tin cậy, pháp lý hiện đại, dễ đọc lâu.
- **Chất liệu tinh thần:** trang giấy luật màu kem, bìa hồ sơ navy, dấu niêm phong vàng đồng, nét gạch chân trang trọng.
- **Bố cục:** nhiều khoảng thở, đường viền mảnh `--line`, bóng đổ mềm, thẻ bo góc 14–20px; trang công khai có hero nền navy chuyển sắc; khu vực sau đăng nhập có sidebar navy đậm cố định.

## 2. Bảng màu (token CSS)

| Token | Sáng (`:root`) | Tối (`[data-theme="dark"]`) | Vai trò |
| --- | --- | --- | --- |
| `--bg` | `#f4f1ea` | `#0b1420` | Nền trang |
| `--bg-soft` | `#ede8dd` | `#0f1a29` | Nền phụ |
| `--surface` | `#ffffff` | `#111f30` | Mặt thẻ/modal |
| `--surface-2` | `#faf8f3` | `#15263a` | Mặt phụ |
| `--surface-3` | `#f3efe6` | `#1a2d44` | Vùng nhấn nhẹ |
| `--ink` | `#142033` | `#eef3f8` | Chữ chính |
| `--ink-2` | `#344256` | `#cbd7e5` | Chữ phụ đậm |
| `--muted` | `#56667b` | `#9aacbf` | Chữ mô tả (đã tăng tương phản) |
| `--line` | `#e7e0d3` | `#22364d` | Viền mảnh |
| `--brand` | `#16324f` | `#2c5f96` | Thương hiệu/nút chính |
| `--brand-deep` | `#0e2238` | `#0e2238` | Sidebar/hero |
| `--gold` | `#b8842a` | `#e0b25a` | Nhấn, đường kẻ trang trí |
| `--green` | `#1d7a52` | `#66d2a0` | Thành công/đạt |
| `--amber` | `#925707` | `#f0b65a` | Cảnh báo/chờ |
| `--red` | `#b23a3a` | `#f08b82` | Lỗi/nguy hiểm |
| `--blue` | `#2b5f9e` | `#85b8ef` | Thông tin |
| `--slate` | `#5f6f84` | `#a7b6c9` | Trung tính |

Mỗi màu trạng thái có cặp nền nhạt tương ứng (`--gold-soft`, `--green-soft`, `--blue-soft`, `--amber-soft`, `--red-soft`, `--slate-soft`). Dark mode đổi đồng bộ cả chữ, nền, viền, bóng và sidebar.

## 3. Typography

- **Sans (giao diện):** `Be Vietnam Pro`, dự phòng `Segoe UI`, `system-ui`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`.
- **Serif (tiêu đề trang trọng/hero):** `Lora`, dự phòng `Times New Roman`, `Georgia`, `serif`.
- Cỡ chữ gốc của `body` là `0.95rem`; người dùng có thể chọn cỡ nhỏ (`html[data-font="small"]` → `14.5px`) hoặc lớn (`html[data-font="large"]` → `17.5px`) trong Cài đặt.
- Thang tiêu đề trong `css/style.css`: `h1` `clamp(1.7rem, 2.4vw, 2.2rem)`, `h2` `clamp(1.3rem, 1.8vw, 1.65rem)`, `h3` `1.05rem`; chữ mô tả phổ biến `0.8–0.9rem`.
- Nhãn nhỏ dùng chữ in hoa giãn cách nhẹ (`.eyebrow`); mã điều luật, nhãn trạng thái dùng badge/tag.

## 4. Khoảng cách, bo góc, bóng đổ, chuyển động

- Bo góc: `--radius-sm 8px`, `--radius 14px`, `--radius-lg 20px`, `--radius-xl 28px`.
- Bóng: từ `--shadow-xs` đến `--shadow-lg`; dark mode tăng độ đậm bóng.
- Chuyển động: `--ease: cubic-bezier(.2, .7, .2, 1)`; hiệu ứng xuất hiện nhẹ, hover nâng thẻ, chuyển tab, toast trượt; tôn trọng `prefers-reduced-motion` (nếu trình duyệt/người dùng yêu cầu giảm chuyển động).
- Sidebar rộng `--sidebar-w: 272px`; topbar cao `--topbar-h: 68px`.

## 5. Breakpoint responsive

| Breakpoint | Thay đổi chính |
| --- | --- |
| ≤ 1240px | Lưới thẻ giảm cột, giảm khoảng đệm hero |
| ≤ 1100px | Một số lưới 2 cột chuyển 1 cột |
| ≤ 1024px | Sidebar thành ngăn kéo có lớp phủ; nút menu trên topbar; nội dung chính `inert` khi mở menu |
| ≤ 900px | Footer/hero xếp dọc, lưới biểu đồ co lại |
| ≤ 720px | Form nhiều cột về 1 cột; bảng cho phép cuộn ngang trong khung; hàng nút xuống dòng |
| ≤ 560px | Thẻ bài tập, hàng thống kê nhỏ lại; tab cuộn/wrap; ẩn bớt chữ trang trí |
| ≤ 390px | Tinh chỉnh khoảng đệm, cỡ chữ nút, badge; đảm bảo không tràn ngang ở 320px |
| `print` | Ẩn sidebar/topbar/nút hành động, nền trắng, in nội dung |

## 6. Thành phần giao diện chính

- **Khung ứng dụng:** sidebar (logo, nhóm điều hướng theo vai trò, thẻ người dùng, đăng xuất), topbar (nút menu mobile, breadcrumb, tìm kiếm nhanh nếu có, chuông thông báo kèm số chưa đọc, menu tài khoản), vùng nội dung `#pageRoot`.
- **Khung khách:** header trong suốt trên hero → nền đặc khi cuộn/menu mở; nav liên kết; CTA đăng nhập/đăng ký; footer 4 cột (thương hiệu, liên kết, phương pháp, nhóm thực hiện + lớp).
- **Nút:** `.btn-primary` (navy), `.btn-gold`, `.btn-ghost`, `.btn-outline`, `.btn-danger-soft`, `.btn-sm`, `.btn-icon`; trạng thái hover/focus-visible/disabled/loading.
- **Thẻ & thống kê:** `.card`, `.stat-card`, `.page-head`, `.quick-link`, `.manage-card`.
- **Badge/tag trạng thái:** xanh (đạt/hoạt động/xuất bản), vàng (chờ/nháp), đỏ (từ chối/lỗi/quá hạn), xám (lưu trữ/đóng), xanh dương (thông tin).
- **Biểu mẫu:** nhãn luôn gắn `for` với điều khiển; lỗi theo trường (`.field.has-error .field-error`), hộp lỗi tổng (`.form-error-box`), gợi ý (`.field-hint`); modal dài cuộn tới trường lỗi đầu tiên.
- **Hộp thoại:** modal thêm/sửa (`.modal-overlay > .modal`), hộp thoại xác nhận (nút `[data-confirm-ok]`/`[data-confirm-cancel]`), đóng bằng nút X/nút huỷ/Esc/click nền; giữ focus trong modal, trả focus về nút mở.
- **Toast:** góc phải trên/dưới, màu theo loại (thành công/lỗi/cảnh báo/thông tin), không chặn thao tác phía sau trừ nút đóng.
- **Biểu đồ:** cột HTML/SVG thuần (không dùng thư viện ngoài) cho phân tích lớp; vòng tiến độ SVG (dashboard sinh viên, kết quả phân tích); chú giải màu dùng biến CSS.
- **Cây quyết định:** thẻ câu hỏi, danh sách phương án radio/button, thanh tiến độ bước, phản hồi đúng/sai kèm giải thích, kết quả `success`/`warn`/`retry` kèm căn cứ pháp lý.
- **Phân tích hợp đồng:** danh sách điều khoản bên trái/kèm trạng thái, form chọn điều khoản, chip trách nhiệm pháp lý, thanh tiến độ, vòng điểm sau khi hoàn thành.
- **Trắc nghiệm:** thẻ câu hỏi, đồng hồ, lựa chọn tức thời, bảng kết quả + xem lại từng câu.

## 7. Biểu tượng & trợ năng

- Bộ biểu tượng **SVG nội tuyến** trong `js/ui.js` (không phụ thuộc mạng/CDN khi mở `file://`).
- Hình minh hoạ trang chủ/hero dựng bằng HTML/CSS/SVG.
- Trợ năng: HTML ngữ nghĩa, `aria-label` cho nút biểu tượng, `aria-expanded` cho menu, `aria-current` cho mục đang chọn, vùng thông báo `role="status"/"alert"`, liên kết bỏ qua nội dung (nếu có), điều khiển bàn phím cho sơ đồ pháp luật/cây/menu, tương phản màu đạt mức AA ở các cặp chính, cỡ chữ lớn có thể chọn trong Cài đặt.

## 8. Trạng thái giao diện bắt buộc

- **Tải:** khung chờ `ui.loadingState` với thông điệp theo ngữ cảnh.
- **Rỗng:** thẻ/thông báo không có dữ liệu kèm hành động gợi ý (tạo mới, bắt đầu làm).
- **Thành công:** toast, badge, thông báo trong ngữ cảnh.
- **Lỗi:** lỗi trường, hộp lỗi biểu mẫu, thông báo lỗi toàn cục khi tải thất bại.
- **Vô hiệu/khoá:** nút mờ + `disabled`, điều khoản bị khoá sau khi hoàn thành, tài khoản bị khoá hiển thị thông điệp rõ.
- **Chờ duyệt / bị từ chối / đã hoàn thành / đã đóng — lưu trữ:** badge và bộ lọc tương ứng ở quản trị, giảng viên, sinh viên.

## 9. Tệp tham chiếu

- CSS: `css/style.css` (token, base, layout, điều hướng), `css/components.css` (thành phần), `css/responsive.css` (breakpoint, dark/print nếu có).
- Ảnh chụp thực tế của sản phẩm (từ lần chạy kiểm thử bố cục) được lưu trong `design/screenshots/` để nhóm tham khảo khi làm slide/mockup.
- **Mockup Canva/Figma:** nhóm tự thực hiện ở Phase 2; liên kết thật cập nhật vào `design/figma-link.txt` (hiện chưa có, không tạo liên kết giả).
