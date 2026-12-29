# Khai báo BTL cá nhân — phân công, hướng dẫn quay video và nộp

> **Mốc thời gian:** chốt mọi kết quả BTL lúc **23:59 ngày 03/01/2027**; lịch thi dự kiến **05, 07 và 15/01/2027**.
> **Trang demo đã nộp trên VietCodeDi:** <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/> (GitHub Pages dựng từ `main`, đã gồm TASK-04/01/07; các mốc dòng mã trong tài liệu tính tại commit `5d878db`).
> **Nơi khai báo:** <https://vietcodedi.id.vn/student/projects/46> → mục **“Hoàn thành & khai báo BTL”**.
> **Tình trạng 29/12/2026:** cả ba thành viên đang ở trạng thái **“Chưa khai báo”**; chưa có video nào và chưa gửi khai báo. Không điền liên kết khi chưa có video thật.

## 1. Phân công khai báo (mỗi người 01 trang, không tính trang dùng chung)

Yêu cầu của VietCodeDi: **mỗi cá nhân chọn 01 trang được phân công (không tính trang chung)**, quay **01 video** phân tích – xây dựng hoàn chỉnh trang đó từ đầu đến cuối, giải thích từng dòng code, có mặt và lời giới thiệu họ tên, mã sinh viên, nhóm, trang phụ trách.

| Thành viên | Trang được phân công khai báo | Tệp / khối mã cần giải thích | Quy mô chính (tại `5d878db`) | Rà soát chéo |
| --- | --- | --- | --- | --- |
| **Hà Quốc Khánh**<br>SV1 · 2551271166 · nhóm trưởng | **Trang Sơ đồ hệ thống pháp luật Việt Nam** — `visitor-law-overview.html` | `visitor-law-overview.html` (30 dòng) + toàn bộ `js/law-overview.js` (171 dòng) + CSS `.law-*` (khoảng 63 dòng trong `css/components.css` và `css/responsive.css`) | **171 dòng JS**; công khai, không cần đăng nhập; không có biểu mẫu/ghi dữ liệu | Lê Đình Tuyển |
| **Lê Đình Tuyển**<br>SV2 · 2551271235 | **Trang Tổng quan lớp học của giảng viên** — `teacher-dashboard.html` | `teacher-dashboard.html` (49 dòng) + `js/teacher.js`: phần đầu tệp (dòng 1–7), helper `barChart` (47–53), khối `teacher-dashboard` (65–162) | **~112 dòng JS** (98 dòng khối trang + 7 dòng helper + phần đầu tệp); cần đăng nhập giảng viên; chỉ đọc dữ liệu, không ghi | Tô Thế Lộc |
| **Tô Thế Lộc**<br>SV3 · 2551271175 | **Trang Tổng quan hệ thống quản trị** — `admin-dashboard.html` | `admin-dashboard.html` (49 dòng) + `js/admin.js`: phần đầu tệp (dòng 1–7), khối `admin-dashboard` (58–198) | **~148 dòng JS** (141 dòng khối trang + phần đầu tệp); cần đăng nhập quản trị; có 2 thao tác ghi (phê duyệt / từ chối tài khoản) | Hà Quốc Khánh |

**Liên kết trang đã triển khai (dùng cho ô “Link tới trang đó trong bản BTL đã triển khai”):**

- Khánh: <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/visitor-law-overview.html> — mở trực tiếp, không cần đăng nhập.
- Tuyển: <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/teacher-dashboard.html> — trang yêu cầu đăng nhập giảng viên; bấm thẻ **GIẢNG VIÊN** trong mục “Tài khoản minh họa” ở `login.html` (tài khoản demo hiển thị công khai ngay trên trang, không dùng tài khoản thật).
- Lộc: <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/admin-dashboard.html> — trang yêu cầu đăng nhập quản trị; bấm thẻ **QUẢN TRỊ VIÊN** trong mục “Tài khoản minh họa” ở `login.html`.

### Vì sao cách chia này công bằng

- **Mỗi người đúng 01 trang bắt buộc, thuộc đúng vai trò/nhóm màn hình mình đã phụ trách** trong `docs/team-assignment.md`, cùng là dạng trang tổng quan/bản đồ (không ai bị dồn trang CRUD lớn).
- **Không chọn trang dùng chung**: không chọn `index.html` (trang chủ chung), `login.html` / `register.html` / `forgot-password.html`, `profile.html` / `settings.html` / `notifications.html`, `403.html` / `404.html`, cũng không chọn tệp dùng chung `js/api.js`, `js/ui.js`, `js/theme.js`, `js/app.js`, `js/seed-fallback.js`, `db.json`, CSS dùng chung.
- **Khối lượng code tương đương, không ai nhận phần quá nhẹ hay quá nặng**:
  - Tuyển nhận trang **ít dòng nhất** trong ba trang (khoảng 112 dòng JS) và không có thao tác ghi dữ liệu.
  - Khánh nhận trang **công khai, không form/không ghi dữ liệu** (dễ quay và dễ cho giảng viên mở) nhưng lại **nhiều dòng JS nhất** trong ba trang (171 dòng, kèm khoảng 63 dòng CSS `.law-*`), nên không thể nói Khánh nhận phần nhẹ nhất. Đây cũng là trang gọn nhất trong 8 màn hình Khánh phụ trách (các trang còn lại 247–473 dòng JS hoặc là trang chung).
  - Lộc nhận trang **trung bình** (~148 dòng JS), có thêm 2 thao tác ghi dữ liệu nên nặng hơn `teacher-dashboard` một chút.
- **Không dùng các trang nặng nhất làm trang khai báo cá nhân**: `student-contract-case` (473 dòng), `student-quiz` (447 dòng), `teacher-exercise-build` (~597 dòng), `teacher-case-manage` (~486 dòng), `admin-config` (441 dòng)… Vai trò 8 màn hình/người ở mục 3 của `docs/team-assignment.md` giữ nguyên.
- **Rà soát chéo theo vòng**: Khánh soát video Lộc, Lộc soát video Tuyển, Tuyển soát video Khánh — đúng cột “Rà soát chéo” trong bảng phân công.

## 2. Hướng dẫn quay video theo từng trang

Yêu cầu chung của cả ba video:

1. **Mở đầu (nhìn rõ mặt, nói rõ):** họ tên – mã sinh viên – nhóm/lớp – trang phụ trách. Ví dụ: *“Em là Hà Quốc Khánh, mã sinh viên 2551271166, nhóm BTL-16 lớp 67ANM1, phụ trách trang Sơ đồ hệ thống pháp luật Việt Nam, tệp `visitor-law-overview.html`.”*
2. **Quay màn hình + camera mặt + micro**, mở tệp mã nguồn thật trong kho và trình duyệt thật. Giải thích **từng dòng** theo thứ tự: HTML (khung trang, thẻ ngữ nghĩa, thứ tự nạp script) → CSS (bố cục, biến màu, responsive) → JavaScript (từng hàm, từng sự kiện, luồng dữ liệu) → demo trên trình duyệt → nêu khó khăn/cách xử lý.
3. **Dựng lại trang từ đầu đến cuối** đúng theo trình tự mã nguồn đang chạy (gõ/cấu trúc lại từ tệp trống rồi lưu, tải lại trang để đối chiếu). Mã nguồn ban đầu nhóm phát triển **có hỗ trợ AI** (xem `docs/ai-usage-report.md`); không nhận mình là tác giả tự viết hoàn toàn, hãy nói rõ phần AI hỗ trợ và phần mình hiểu – giải thích – kiểm chứng. Ghi rõ điều này vào ô “Ghi chú” khi khai báo.
4. **Không lộ thông tin cá nhân**: dùng tài khoản minh họa của trang Đăng nhập; không quay tab riêng tư, email/mật khẩu cá nhân, thông báo điện thoại.
5. **Tải video** lên YouTube (không công khai/unlisted) hoặc Google Drive và mở quyền xem; tự mở lại bằng cửa sổ ẩn danh để chắc chắn người khác xem được trước khi dán link.

### 2.1. Khánh — `visitor-law-overview.html` (công khai)

- **Bản quay dùng được ngay:** <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/visitor-law-overview.html>. Không cần đăng nhập.
- **Tệp cần giải thích:** `visitor-law-overview.html` (30 dòng) và **toàn bộ** `js/law-overview.js` (171 dòng); CSS `.law-*` tại `css/components.css` dòng 533–583 và các nhóm `.law-*` trong `css/responsive.css`.
- **Gợi ý thứ tự trình bày:**
  - **HTML:** `<!DOCTYPE html>`, `<meta viewport/description/theme-color>`, `<title>`, favicon, 3 tệp CSS; `<body data-auth="public" data-page="visitor-law-overview" data-nav="visitor-tree">`; `<header id="siteHeader">`, `<main id="pageRoot">`, `<noscript>`; thứ tự nạp `js/theme.js` (chống nháy giao diện tối) → `seed-fallback.js` → `api.js` → `ui.js` → `law-overview.js` → `app.js`.
  - **JS:** IIFE + `'use strict'` + namespace `CL` (dòng 1–8); `KIND_LABEL`; `layout()` (9–30) tính toạ độ nút từ `lawBranches`; `curve()` (32–35) vẽ đường cong Bezier; `renderSVG()` (37–68) tạo `<path>`/`<g tabindex="0" role="button" aria-pressed>`/`<rect>`/`<text>`, dùng `ui.esc` chống chèn HTML; `detailHTML()` (70–90) chọn nút liên quan, con trực thuộc, màu theo Luật công/Luật tư; `CL.registerPage('visitor-law-overview', …)` (92 trở đi): gọi `ctx.api.lawBranches.list()`, lọc `status !== 'inactive'`, xử lý rỗng bằng `ui.emptyState`; lấy `?node=` bằng `ui.param('node')`, không hợp lệ thì về `root`; render bố cục, chip chọn nhanh; `centerSelection()` + `ResizeObserver` (135–144) tự cuộn ngang tới nút đang chọn; `select(id, focusNode)` (145–159) cập nhật SVG, chi tiết, chip, `history.replaceState` URL `?node=…` và trả focus bàn phím; ủy quyền sự kiện `click` (160–165) và `keydown` Enter/Space (166–169).
  - **CSS:** `.law-layout` 2 cột, `.law-board`/`.law-svg-wrap` cuộn ngang, `.law-node` + `.is-selected`, chip `.law-branch-chips`, `.law-detail-card`, các breakpoint ở `responsive.css`.
  - **Demo:** mở trang → chọn một ngành luật (ví dụ Luật Dân sự) → chỉ URL đổi `?node=…` → tải lại trang để thấy lựa chọn được giữ → dùng `Tab` tới một nút SVG rồi `Enter`/`Space` → thu hẹp cửa sổ 390 px để thấy sơ đồ cuộn ngang và tự căn giữa nút đang chọn.
- **Lưu ý trung thực:** nêu rõ TASK-04 đã sửa lỗi focus menu mobile (nếu nhắc lịch sử), còn trang này là phần chính Khánh giải thích; không cần đọc lại các tệp dùng chung `api.js`/`ui.js` nhưng phải nói được luồng dữ liệu: `lawBranches.list()` đọc từ LocalStorage/dữ liệu mẫu.

### 2.2. Tuyển — `teacher-dashboard.html` (cần đăng nhập giảng viên)

- **Bản quay dùng được:** <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/teacher-dashboard.html>. Đăng nhập bằng tài khoản minh họa **GIẢNG VIÊN** (bấm thẻ trên `login.html`; không đọc mật khẩu thật).
- **Tệp cần giải thích:** `teacher-dashboard.html` (49 dòng) và trong `js/teacher.js`: dòng 1–7 (IIFE, namespace, alias `esc`, `ic`), helper `barChart()` dòng 47–53, khối `registerPage('teacher-dashboard', …)` dòng 65–162. **Không cần** giải thích các khối trang giảng viên khác trong cùng tệp.
- **Gợi ý thứ tự trình bày:**
  - **HTML:** khung trang với `data-page="teacher-dashboard"`, `data-auth="required"`; các script dùng chung và `js/teacher.js`; `<main id="pageRoot">` để module tự render.
  - **JS:** các hàm render phụ: `subStatusBadge` (68–70), `recentSubsHTML` (72–83) hiển thị bài nộp gần đây kèm nút “Chấm bài/Xem bài”, `topicBarsHTML` (85–95), `shortcutsHTML` (97–105), `activityHTML` (107–110), `attentionHTML` (112–116) lọc sinh viên có `pendingCount > 0` hoặc tiến độ dưới 45%; `render(data)` (118–148) dựng lời chào, thẻ thống kê, biểu đồ, danh sách; `init()` (150–161) hiện `ui.loadingState`, gọi song song `api.analytics.teacher()` và `api.activity.list(8)` bằng `Promise.all`, bắt lỗi bằng `ui.errorState` và gắn nút thử lại `#tDashRetry`.
  - **CSS:** `.grid.grid-4`, `.stat-card`, `.dash-grid`, `.chart-card`, `.mini-sub-row`, `.hbars/.hbar-*`, `.timeline`; cách các thẻ tự xuống dòng ở màn hình nhỏ trong `responsive.css`.
  - **Demo:** đăng nhập giảng viên → xem banner “bài chờ chấm” và bấm nút chấm bài → xem danh sách bài nộp gần đây, tiến độ chương, biểu đồ phân bố điểm → bấm “Phân tích lớp học” → thu hẹp 390 px.
- **Lưu ý trung thực:** nêu rõ dữ liệu là dữ liệu mẫu trong LocalStorage; trang này chỉ đọc thống kê, không ghi dữ liệu. Nếu mã do AI hỗ trợ, nói rõ như mục 2 bước 3.

### 2.3. Lộc — `admin-dashboard.html` (cần đăng nhập quản trị)

- **Bản quay dùng được:** <https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/admin-dashboard.html>. Đăng nhập bằng tài khoản minh họa **QUẢN TRỊ VIÊN** (bấm thẻ trên `login.html`).
- **Tệp cần giải thích:** `admin-dashboard.html` (49 dòng) và trong `js/admin.js`: dòng 1–7 (IIFE, namespace, alias), khối `registerPage('admin-dashboard', …)` dòng 58–198. **Không cần** giải thích `admin-user`/`admin-config` trong cùng tệp.
- **Gợi ý thứ tự trình bày:**
  - **HTML:** khung trang `data-page="admin-dashboard"`, `data-auth="required"`; nạp `js/admin.js`; vai trò được `app.js` kiểm tra, sai vai trò chuyển `403.html`.
  - **JS:** `contentIcon` (62–65), `pendingHTML` (66–72) danh sách chờ duyệt kèm nút phê duyệt/từ chối, `contentHTML` (73–83) tiến độ xuất bản nội dung, `activityHTML` (84–87), `donutCard` (88–92) gọi `ui.donutChart` + `ui.legendList`, `shortcutHTML` (93–95); `render()` (97–144) dựng 4 thẻ thống kê, khu phê duyệt, 2 biểu đồ vòng, danh sách nội dung, lối tắt, nhật ký và bảng thông tin dữ liệu; `refresh()` (146–150) gọi song song `api.analytics.admin()` + `api.system.info()`; `approveUser` (151–162) và `rejectUser` (163–180) gọi `api.users.setStatus(...)` (ghi vào LocalStorage + nhật ký + thông báo) rồi `refresh()`, có `ui.confirmDialog` khi từ chối; ủy quyền `click` tại `onRootClick` (181–187) qua `data-approve-user`, `data-reject-user`, `#adminDashRetry`; `init()` (188–195) trạng thái tải/lỗi.
  - **CSS:** `.pending-strip`, `.admin-shortcuts`, `.kv-grid`, `.stat-card`, `.dash-grid`, `.chart-card`; responsive và dark mode dùng biến CSS chung.
  - **Demo:** đăng nhập quản trị → xem tổng quan → phê duyệt hoặc từ chối một tài khoản đang chờ duyệt (dữ liệu mẫu có sẵn tài khoản chờ duyệt) → thấy số liệu/nhật ký cập nhật → bấm lối tắt sang `admin-user.html` / `admin-config.html` → thu hẹp 390 px.
- **Lưu ý trung thực:** nêu rõ thao tác chỉ thay đổi dữ liệu mẫu trong LocalStorage của trình duyệt; bổ sung phần giải thích `api.users.setStatus` ở mức luồng dữ liệu (không cần đọc cả `api.js`).

## 3. Quy trình nộp khai báo (làm đúng thứ tự)

1. **Quay video** theo hướng dẫn ở mục 2; kiểm tra lại video có mặt, có tiếng, rõ chữ code, không lộ thông tin cá nhân.
2. **Tải video** lên YouTube (unlisted) hoặc Google Drive, mở quyền xem; thử mở bằng cửa sổ ẩn danh.
3. **Vào VietCodeDi** <https://vietcodedi.id.vn/student/projects/46> → mục “Hoàn thành & khai báo BTL”, điền form của chính mình:
   - **Trang được phân công (không tính trang chung):** dòng tương ứng trong bảng dưới.
   - **Link tới trang đó trong bản BTL đã triển khai:** liên kết ở mục 1.
   - **Link video:** chỉ dán sau khi video thật đã tải lên và mở quyền xem.
   - **Ghi chú:** dòng gợi ý dưới đây (có thể chỉnh lại cho đúng thực tế).
   - **Tích xác nhận:** chỉ tích khi video thực sự đáp ứng đủ: xây dựng trang từ đầu đến cuối, giải thích từng dòng code, có mặt và lời giới thiệu.
   - Bấm **Gửi khai báo**; sau đó tải lại trang để thấy trạng thái đổi từ “Chưa khai báo” sang đã khai báo.
4. **Cập nhật theo dõi:** chỉ chuyển thẻ Trello/VietCodeDi sang hoàn thành sau khi đã gửi khai báo thật và có liên kết video; ghi lại ngày quay, thời lượng, người rà soát chéo.

| Thành viên | Giá trị ô “Trang được phân công” | Ghi chú gợi ý (tuỳ chọn) |
| --- | --- | --- |
| Hà Quốc Khánh | `Trang Sơ đồ hệ thống pháp luật Việt Nam (visitor-law-overview.html)` | `Trang công khai, không cần đăng nhập. Video dựng lại và giải thích từng dòng mã nguồn; mã ban đầu nhóm phát triển có hỗ trợ AI (docs/ai-usage-report.md).` |
| Lê Đình Tuyển | `Trang Tổng quan lớp học của giảng viên (teacher-dashboard.html)` | `Trang yêu cầu đăng nhập giảng viên; dùng tài khoản minh họa ở trang Đăng nhập. Video dựng lại và giải thích mã nguồn; có hỗ trợ AI (docs/ai-usage-report.md).` |
| Tô Thế Lộc | `Trang Tổng quan hệ thống quản trị (admin-dashboard.html)` | `Trang yêu cầu đăng nhập quản trị; dùng tài khoản minh họa ở trang Đăng nhập. Video dựng lại và giải thích mã nguồn; có hỗ trợ AI (docs/ai-usage-report.md).` |

## 4. Theo dõi trạng thái (cập nhật sau khi có kết quả thật)

| Thành viên | Trang | Video | Đã gửi khai báo | Người rà soát chéo | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| Hà Quốc Khánh | `visitor-law-overview.html` | Chưa có | Chưa | Lê Đình Tuyển | Chưa quay |
| Lê Đình Tuyển | `teacher-dashboard.html` | Chưa có | Chưa | Tô Thế Lộc | Chưa quay |
| Tô Thế Lộc | `admin-dashboard.html` | Chưa có | Chưa | Hà Quốc Khánh | Chưa quay |

> Không điền liên kết video giả, không đánh dấu đã khai báo/đã rà soát khi chưa có video thật. Sau khi cả ba nộp, chụp lại màn hình trạng thái “Đã khai báo” trên VietCodeDi để lưu minh chứng.
