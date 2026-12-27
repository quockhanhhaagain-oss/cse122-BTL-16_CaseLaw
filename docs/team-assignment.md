# Phân công đề xuất & kế hoạch Phase 2

> **Lưu ý trung thực:** đây là **phân công đề xuất** để nhóm thống nhất và ghi vào biên bản họp. Tài liệu không khẳng định commit hay sản phẩm cá nhân nào đã hoàn thành nếu nhóm chưa thực sự thực hiện. Mọi commit trên GitHub phải do đúng thành viên thực hiện bằng tài khoản của mình; không tạo minh chứng giả.

## 1. Thành viên

| Ký hiệu | Họ và tên | Mã sinh viên | Lớp |
| --- | --- | --- | --- |
| SV1 | Hà Quốc Khánh | 2551271166 | 67ANM1 |
| SV2 | Lê Đình Tuyển | 2551271235 | 67ANM1 |
| SV3 | Tô Thế Lộc | 2551271175 | 67ANM1 |

## 2. Trạng thái Phase 1

- Website 24 trang, dữ liệu mẫu, tài liệu và kiểm thử đã hoàn thiện trong đợt triển khai này và được đẩy lên kho `cse122-BTL-16_CaseLaw`.
- Nhóm cần tự rà soát lại toàn bộ mã nguồn, chạy thử trên máy từng thành viên và chịu trách nhiệm giải thích từng phần trước khi nộp.
- Lịch sử commit hiện có trên kho là minh chứng cho các đợt cập nhật; nhóm cần bổ sung **biên bản họp thật** (ngày, người tham dự, nội dung, việc đã làm) nếu giảng viên yêu cầu.

## 3. Phân công đề xuất theo màn hình

Nguyên tắc: mỗi màn hình có **01 người phụ trách chính** (chịu trách nhiệm giải thích code + quay video OBS) và **01 người rà soát chéo**. Nhóm có thể đổi người phụ trách nhưng phải cập nhật lại bảng này trước khi quay video.

| Màn hình | Người phụ trách đề xuất | Rà soát chéo | Nội dung cần nắm |
| --- | --- | --- | --- |
| `index.html`, `visitor-tree-preview.html` | SV1 | SV3 | Hero, 4 thẻ phương pháp, menu mobile, engine cây quyết định xem trước |
| `visitor-law-overview.html` | SV1 | SV2 | Cây pháp luật 12 nhánh, điều khiển bàn phím, tìm kiếm/lọc |
| `student-dashboard.html`, `student-exercise.html` | SV1 | SV2 | Tiến độ học, lesson, danh sách bài tập, nộp bài, trạng thái chấm |
| `student-decision-tree.html`, `student-contract-case.html` | SV1 | SV3 | Lưu lượt làm cây; chấm điểm phân tích điều khoản; khoá sau hoàn thành |
| `student-quiz.html` | SV2 | SV1 | Đồng hồ, giải thích tức thời, ngưỡng đạt, xem lại bài, tự nộp |
| `teacher-dashboard.html`, `teacher-analysis.html` | SV2 | SV3 | Thống kê lớp, biểu đồ HTML/SVG, focus student, xuất CSV BOM |
| `teacher-topic-manage.html` | SV2 | SV1 | CRUD chương, kiểm tra biểu mẫu, chặn xoá khi có tham chiếu |
| `teacher-case-manage.html` | SV2 | SV3 | CRUD tình huống, trình soạn điều khoản động, chuẩn hoá trách nhiệm gợi ý |
| `teacher-exercise-build.html` | SV2 | SV1 | CRUD bài tập, rubric, hai thẻ Bài tập/Chấm bài, modal chấm điểm |
| `admin-dashboard.html`, `admin-user.html` | SV3 | SV2 | Thống kê hệ thống, luồng duyệt/từ chối/khoá/mở, bảo vệ admin cuối |
| `admin-config.html` | SV3 | SV1 | Cấu hình chung, kho điều luật, chặn xoá điều luật đang dùng, sao lưu/khôi phục |
| `login.html`, `register.html`, `forgot-password.html` | SV3 | SV2 | Xác thực mô phỏng, `?next=` an toàn, duyệt tài khoản, bảo trì |
| `profile.html`, `settings.html`, `notifications.html` | SV1 | SV3 | Cập nhật hồ sơ, đổi mật khẩu, sáng/tối/cỡ chữ, đánh dấu đã đọc |
| `403.html`, `404.html` + CSS dùng chung | SV3 | SV1 | Điều hướng lỗi, hệ thống biến CSS, responsive, dark mode |
| `js/api.js`, `db.json`, `js/seed-fallback.js` | Cả nhóm | — | Mỗi thành viên phải giải thích được luồng dữ liệu của các màn hình mình phụ trách |

## 4. Phase 2 — Checklist nhóm tự thực hiện (chưa triển khai)

Các việc dưới đây **chưa được làm** trong đợt này. Nhóm thực hiện sau khi chốt sản phẩm và phân công.

### 4.1. Họp giao việc & biên bản

- [ ] Họp nhóm, chốt người phụ trách từng màn hình theo bảng trên (hoặc điều chỉnh).
- [ ] Ghi biên bản: thời gian, thành viên, nội dung, việc được giao, hạn hoàn thành; lưu vào kho (ví dụ `docs/meeting-minutes/`) nếu cần.
- [ ] Tạo bảng theo dõi tiến độ (Kanban/Excel/Notion) với ba cột: Chưa làm — Đang làm — Đã kiểm tra.

### 4.2. Mockup Canva/Figma & slide thuyết trình

- [ ] Tạo bản thiết kế trên Canva hoặc Figma cho các màn hình chính (không bắt buộc vẽ lại đủ 24 trang nếu đề chỉ yêu cầu minh hoạ).
- [ ] Dùng đúng bảng màu/typography của sản phẩm (xem `design/design-notes.md`) để mockup khớp với web.
- [ ] Cập nhật liên kết thật vào `design/figma-link.txt` và ảnh chụp vào `design/` — **chỉ điền sau khi thực sự tạo xong**; không bịa liên kết.
- [ ] Chuẩn bị slide thuyết trình (Canva/PowerPoint) theo gợi ý: giới thiệu nhóm & bài toán → 4 phương pháp → kiến trúc dữ liệu → demo theo vai trò → điểm nổi bật về giao diện/responsive → hạn chế & hướng phát triển → phân công & khai báo AI.
- [ ] Ghi rõ nguồn ảnh/icon (nếu dùng tài nguyên ngoài) và không dùng hình ảnh có bản quyền trái phép.

### 4.3. Quy tắc quay video OBS (bắt buộc)

- [ ] Mỗi màn hình được duyệt quay **01 video riêng** bằng OBS Studio (bản miễn phí tại https://obsproject.com).
- [ ] Bố cục OBS: **Display Capture** (quay mã nguồn/trình duyệt) + **camera mặt** + **micro** thu lời nói; kiểm tra âm thanh trước khi quay.
- [ ] Mở đầu 10–20 giây: nhìn rõ mặt, giới thiệu “Em là [Họ tên] – [Mã sinh viên], phụ trách màn hình [tên màn hình] của CaseLaw”.
- [ ] Giải thích **HTML**: tên các thẻ/thành phần, lý do dùng thẻ ngữ nghĩa thay vì `<div>`.
- [ ] Giải thích **CSS**: bố cục Flex/Grid, biến màu, cách làm responsive, dark mode (nếu có).
- [ ] Giải thích **JavaScript**: sự kiện, xử lý dữ liệu, kiểm tra biểu mẫu, gọi API mô phỏng, luồng trạng thái.
- [ ] Demo trên trình duyệt: thao tác thực tế khớp với phần giải thích.
- [ ] **Sửa trực tiếp một lỗi nhỏ hoặc thay đổi nội dung** (ví dụ đổi nhãn, màu, kiểm tra) rồi lưu, tải lại trang và thực hiện lại thao tác để chứng minh hiểu bài — không quay cảnh dàn dựng sai sự thật.
- [ ] Kết thúc: nêu khó khăn đã gặp và cách xử lý.
- [ ] Đặt tên tệp theo mẫu `SV1-01-index.mp4` (SV1/SV2/SV3 theo bảng phân công, số thứ tự màn hình, tên màn hình ngắn không dấu).
- [ ] Lưu video vào thư mục dùng chung của nhóm (Google Drive/OneDrive) và dán liên kết vào `docs/phase2-checklist.md` hoặc bảng theo dõi; **không** đăng video làm lộ thông tin cá nhân nếu chưa được phép.
- [ ] Kiểm tra lại video: có hình mặt, có tiếng, không lộ mật khẩu/tài khoản cá nhân khác, không quay tab riêng tư.

### 4.4. Commit & minh chứng cá nhân

- [ ] Mỗi thành viên tự commit phần sửa đổi của mình (ví dụ tài liệu, ghi chú, chỉnh sửa nhỏ) bằng tài khoản GitHub cá nhân; không đẩy hộ hay giả mạo tác giả.
- [ ] Trước khi đẩy: chạy `python tools/check_project.py`, `python tools/sync_seed.py --check` và mở thử các màn hình phụ trách.
- [ ] Ghi lại ngày/giờ quay, thời lượng video và người kiểm tra chéo.

### 4.5. Trước khi nộp

- [ ] Đối chiếu lại văn bản pháp luật được trích dẫn (BLDS 2015, Luật Thương mại 2005) nếu giảng viên yêu cầu độ chính xác tuyệt đối.
- [ ] Rà soát `docs/ai-usage-report.md`, bổ sung phần nhóm đã kiểm chứng/chỉnh sửa.
- [ ] Kiểm tra kho GitHub: đúng tên kho, quyền truy cập, README, không có khoá API/tệp tạm bị đẩy lên.
- [ ] Nộp đúng hạn và đúng biểu mẫu giảng viên yêu cầu.

## 5. Cảnh báo & cam kết

- Không điền liên kết Figma/Canva, video OBS hay commit minh chứng khi chưa có thật.
- Không sửa lịch sử git để nhận công việc của người khác.
- Mọi nội dung AI hỗ trợ đều phải được nhóm đọc hiểu, kiểm chứng và chịu trách nhiệm; xem `docs/ai-usage-report.md`.
- Dữ liệu pháp lý trong sản phẩm chỉ mang tính học tập, không thay thế tư vấn pháp lý.
