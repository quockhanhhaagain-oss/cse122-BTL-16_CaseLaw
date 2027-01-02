## Thông tin sinh viên
* **Họ và tên:** Hà Quốc Khánh
* **Mã sinh viên:** 2551271166
* **Lớp:** 67ANM1
* **Họ và tên:** Lê Đình Tuyển
* **Mã sinh viên:** 2551271235
* **Lớp:** 67ANM1
* **Họ và tên:** Tô Thế Lộc
* **Mã sinh viên:** 2551271175
* **Lớp:** 67ANM1

---

# CaseLaw — Nền tảng học Luật tương tác

**BTL-16 · Học phần CSE122 — Thiết kế và lập trình web · Nhóm CaseLaw · Lớp 67ANM1**

CaseLaw là website hỗ trợ giảng dạy và học tập môn Luật theo hướng tương tác: thay vì chỉ đọc điều luật, sinh viên được đặt vào các tình huống hợp đồng cụ thể, tự lập luận qua **cây quyết định**, **phân tích hợp đồng theo từng điều khoản**, **trắc nghiệm có giải thích tức thời** và **sơ đồ hệ thống pháp luật**. Giảng viên soạn nội dung, giao bài, chấm điểm và theo dõi tiến độ; quản trị viên quản lý người dùng, cấu hình hệ thống và kho điều luật.

## 1. Tính năng theo vai trò

| Vai trò | Chức năng chính |
| --- | --- |
| **Khách** | Xem trang chủ giới thiệu 4 phương pháp học, trải nghiệm thử cây quyết định mẫu, khám phá sơ đồ hệ thống pháp luật 12 nhánh bằng bàn phím; đăng ký, đăng nhập, quên mật khẩu. |
| **Sinh viên** | Bảng điều khiển tiến độ; học lý thuyết theo chương; làm cây quyết định và lưu kết quả; phân tích hợp đồng theo điều khoản (lưu nháp, hoàn thành, chấm điểm, xem đáp án mẫu); làm bài tập tự luận và nộp bài; làm trắc nghiệm có đồng hồ và xem lại bài; thông báo, hồ sơ, cài đặt. |
| **Giảng viên** | Bảng điều khiển lớp; quản lý chương lý thuyết (CRUD, xuất bản/lưu nháp, liên kết điều luật); quản lý tình huống hợp đồng (CRUD, trình soạn điều khoản); xây dựng bài tập (yêu cầu, rubric, xuất bản/đóng); chấm bài và trả bài; phân tích lớp học (tìm kiếm, lọc, biểu đồ, CSV). |
| **Quản trị viên** | Bảng điều khiển hệ thống; duyệt/từ chối/khoá/mở khoá tài khoản, đổi vai trò, thêm người dùng; quản lý kho điều luật dùng chung; cấu hình chung (tên hệ thống, khẩu hiệu, tên học phần, mã lớp, học kỳ, điểm đạt, đăng ký/duyệt, bảo trì); sao lưu JSON và khôi phục dữ liệu mẫu. |

## 2. Bốn phương pháp giảng dạy trực quan

1. **Cây quyết định tương tác** (`visitor-tree-preview.html`, `student-decision-tree.html`) — dẫn dắt từng bước lập luận, có nhánh đúng/sai, kết luận kèm căn cứ pháp lý.
2. **Phân tích hợp đồng theo điều khoản** (`student-contract-case.html`) — chọn điều khoản, xác định có vi phạm, bên chịu trách nhiệm, loại trách nhiệm pháp lý và ghi chú lập luận; lưu nháp và chấm điểm từng điều khoản.
3. **Trắc nghiệm tình huống có giải thích tức thời** (`student-quiz.html`) — chọn đáp án nhận giải thích + căn cứ ngay lập tức, đồng hồ đếm ngược, xem lại bài, ngưỡng điểm đạt lấy từ cấu hình.
4. **Sơ đồ hệ thống pháp luật** (`visitor-law-overview.html`) — cây 12 nhánh ngành luật, thao tác bằng chuột/bàn phím, xem điều luật tiêu biểu của từng ngành.

## 3. Tài khoản demo

Mật khẩu được ghi rõ cho mục đích trình diễn học tập (dữ liệu mô phỏng trong trình duyệt):

| Vai trò | Email | Mật khẩu | Ghi chú |
| --- | --- | --- | --- |
| Quản trị viên | `admin@caselaw.edu.vn` | `Admin@123` | Không thể tự xóa/hạ quyền tài khoản quản trị cuối cùng |
| Giảng viên | `giangvien@caselaw.edu.vn` | `Teacher@123` | TS. Nguyễn Minh Anh |
| Sinh viên | `khanh@caselaw.edu.vn` | `Student@123` | Hà Quốc Khánh — 2551271166 |
| Sinh viên | `tuyen@caselaw.edu.vn` | `Student@123` | Lê Đình Tuyển — 2551271235 |
| Sinh viên | `loc@caselaw.edu.vn` | `Student@123` | Tô Thế Lộc — 2551271175 |
| Sinh viên (chờ duyệt) | `bao@caselaw.edu.vn` | `Student@123` | Tài khoản `pending` để thử luồng duyệt |
| Sinh viên (bị khoá) | `quan@caselaw.edu.vn` | `Student@123` | Tài khoản `locked` để thử luồng mở khoá |

## 4. Danh sách trang (24 trang HTML)

**16 trang chính (bắt buộc):**

| Nhóm | Trang |
| --- | --- |
| Công khai | `index.html`, `visitor-tree-preview.html`, `visitor-law-overview.html` |
| Sinh viên | `student-dashboard.html`, `student-decision-tree.html`, `student-contract-case.html`, `student-quiz.html`, `student-exercise.html` |
| Giảng viên | `teacher-dashboard.html`, `teacher-case-manage.html`, `teacher-topic-manage.html`, `teacher-exercise-build.html`, `teacher-analysis.html` |
| Quản trị | `admin-dashboard.html`, `admin-user.html`, `admin-config.html` |

**8 trang dùng chung:** `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`.

Chi tiết từng màn hình, trạng thái và quyền truy cập: [`docs/screen-list.md`](docs/screen-list.md).

## 5. Cách chạy

Website là **ứng dụng tĩnh thuần HTML/CSS/JavaScript**, không cần backend hay bước build.

- **Cách nhanh:** mở trực tiếp `index.html` bằng trình duyệt. Khi mở bằng `file://`, trang tự dùng dữ liệu dự phòng `js/seed-fallback.js` (cùng nội dung với `db.json`).
- **Cách khuyến nghị (có tải `db.json` qua HTTP):** tại thư mục dự án, chạy:

  ```bash
  python -m http.server 8080
  ```

  rồi mở `http://localhost:8080/index.html`.

- Dữ liệu được lưu trong `LocalStorage` của trình duyệt (khoá `caselaw.db.v1`, phiên đăng nhập `caselaw.session.v1`, tuỳ chọn giao diện `caselaw.prefs.v1`). Muốn trở về dữ liệu gốc: đăng nhập quản trị → **Cấu hình** → thẻ **Cấu hình chung** → khối **Dữ liệu & sao lưu** → **Khôi phục mẫu**, hoặc xóa dữ liệu trang web trong trình duyệt.
- Dùng thanh địa chỉ hoặc thanh điều hướng; các trang được bảo vệ sẽ tự chuyển về `login.html`, `403.html`, `404.html` khi cần.

## 6. Kiến trúc & dữ liệu

- **Frontend tĩnh:** mỗi trang HTML chỉ chứa khung `#pageRoot` + metadata vai trò; logic được tổ chức theo mô-đun trong `js/`.
- **Mô phỏng API:** `js/api.js` đọc `db.json` (hoặc `window.CASELAW_SEED` khi `file://`), lưu trạng thái vào `LocalStorage`, thực hiện kiểm tra dữ liệu, phân quyền, ràng buộc xoá/ngăn xoá (chương, tình huống, bài tập, điều luật đang được tham chiếu) và ghi nhật ký hoạt động.
- **Giao diện dùng chung:** `js/ui.js` (khung ứng dụng, sidebar/topbar, modal, toast, hộp thoại xác nhận, badge, biểu đồ HTML/SVG), `js/theme.js` (sáng/tối, cỡ chữ), `js/app.js` (khởi động trang, phân quyền, điều hướng).
- **Mô-đun nghiệp vụ:** `public.js`, `law-overview.js`, `decision-tree.js`, `account.js`, `student.js`, `contract-case.js`, `quiz.js`, `teacher.js`, `admin.js`.
- **Dữ liệu mẫu (`db.json`):** 12 người dùng, 1 khoá học, 7 chương lý thuyết, 12 nhánh ngành luật, 24 điều luật, 4 tình huống hợp đồng, 4 cây quyết định, 4 bài tập tự luận, 3 bộ trắc nghiệm (15 câu), bài nộp, lượt trắc nghiệm, tiến độ học, phân tích hợp đồng, thông báo và nhật ký hoạt động.
- **Đồng bộ dữ liệu:** khi sửa `db.json`, chạy `python tools/sync_seed.py` để cập nhật `js/seed-fallback.js`; `python tools/sync_seed.py --check` để kiểm tra.

## 7. Cấu trúc thư mục

```text
cse122-BTL-16_CaseLaw/
├─ *.html                 # 24 trang (đặt ở thư mục gốc để điều hướng tương đối đơn giản)
├─ css/
│  ├─ style.css           # token màu, typography, layout, điều hướng
│  ├─ components.css      # thẻ, nút, bảng, modal, toast, biểu đồ, khối nghiệp vụ
│  └─ responsive.css      # breakpoint 1240 / 1100 / 1024 / 900 / 720 / 560 / 390px + print
├─ js/
│  ├─ api.js, ui.js, app.js, theme.js
│  ├─ public.js, law-overview.js, decision-tree.js
│  ├─ account.js, student.js, contract-case.js, quiz.js
│  ├─ teacher.js, admin.js
│  └─ seed-fallback.js    # bản dự phòng khi mở file://
├─ db.json                # dữ liệu mẫu
├─ favicon.svg
├─ tools/                 # kiểm tra cấu trúc, đồng bộ seed, smoke test Playwright
├─ docs/                  # đề cương, danh sách màn hình, phân công, báo cáo kiểm thử, AI, kế hoạch Phase 2
└─ design/                # ghi chú hệ thống thiết kế, mockup, liên kết Figma/Canva (nhóm cập nhật)
```

## 8. Kiểm thử

- `python tools/check_project.py` — kiểm tra 24 trang, tài nguyên, `data-auth`, ID, liên kết nội bộ, dữ liệu mảng và tham chiếu.
- `python tools/sync_seed.py --check` — kiểm tra `db.json` khớp `js/seed-fallback.js`.
- `python tools/test_browser.py` — smoke test Playwright trên trình duyệt (cần cài Playwright; xem hướng dẫn trong tệp).
- Bộ kiểm thử mở rộng trong quá trình phát triển gồm 381 kịch bản Playwright (công khai, tài khoản, sinh viên, giảng viên, quản trị), 31 lượt smoke kiểm tra trang theo vai trò, 185 kiểm tra bố cục desktop/mobile, dark mode, `file://` và hộp thoại, cùng 17 kiểm tra end-to-end trong `tools/test_browser.py`; kèm 4 kiểm tra tĩnh/đồng bộ, tổng cộng 618 kiểm tra đạt. Kết quả tóm tắt trong [`docs/testing-report.md`](docs/testing-report.md).

## 9. Tài liệu dự án

- [`docs/project-proposal.md`](docs/project-proposal.md) — đề cương dự án.
- [`docs/screen-list.md`](docs/screen-list.md) — danh sách 24 màn hình, trạng thái, quyền truy cập.
- [`docs/khai-bao-btl.md`](docs/khai-bao-btl.md) — video cuối kỳ: hai trang mỗi người, tổng dưới 8 phút, liên kết demo, kịch bản và lưu ý về hạn nộp.
- [`docs/team-assignment.md`](docs/team-assignment.md) — phân công màn hình, người rà soát và kế hoạch Phase 2.
- [`docs/ai-usage-report.md`](docs/ai-usage-report.md) — khai báo sử dụng AI.
- [`docs/testing-report.md`](docs/testing-report.md) — báo cáo kiểm thử.
- [`docs/phase2-checklist.md`](docs/phase2-checklist.md) — checklist công việc nhóm cần tự thực hiện ở Phase 2.
- [`design/design-notes.md`](design/design-notes.md) — hệ thống thiết kế; [`design/figma-link.txt`](design/figma-link.txt) — nơi cập nhật liên kết thiết kế thật.

## 10. Lưu ý học thuật

- Dữ liệu pháp lý trong `db.json` được biên soạn phục vụ **học tập, minh hoạ tình huống**; không phải tư vấn pháp lý. Trước khi dùng để giảng dạy chính thức, nhóm cần đối chiếu lại văn bản pháp luật hiện hành (đặc biệt BLDS 2015, Luật Thương mại 2005).
- Đây là sản phẩm học tập mô phỏng phía trình duyệt; không có máy chủ thật, không thu thập dữ liệu người dùng thật.
- Nhóm công khai việc sử dụng AI theo quy định của môn học; xem `docs/ai-usage-report.md`. Không tạo liên kết Figma, commit hay minh chứng không có thật.
