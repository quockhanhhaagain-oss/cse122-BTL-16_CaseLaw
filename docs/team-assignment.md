# Phân công và kế hoạch Phase 2

> Cập nhật 02/01/2027: xem mục 4.5 và [hướng dẫn quay hai trang](khai-bao-btl.md). Chín task kỹ thuật giữ nguyên. Việc nhận thẻ không xác nhận tác giả của các màn hình đã triển khai trước đó. Xem [khai báo AI](ai-usage-report.md).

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

## 3. Phân công theo màn hình

Mỗi màn hình có **01 người phụ trách chính** chịu trách nhiệm giải thích mã và **01 người rà soát chéo**. Mỗi thành viên chọn hai màn hình trong phạm vi của mình để quay video cuối kỳ.

| Màn hình | Người phụ trách | Rà soát chéo | Nội dung cần nắm |
| --- | --- | --- | --- |
| `index.html`, `visitor-tree-preview.html` | SV1 | SV2 | Hero, 4 thẻ phương pháp, menu mobile, engine cây quyết định xem trước |
| `visitor-law-overview.html` | SV1 | SV2 | Sơ đồ SVG 12 nút, chọn nhanh bằng chuột hoặc bàn phím, giữ lựa chọn qua `?node=` |
| `student-dashboard.html`, `student-exercise.html` | SV1 | SV2 | Tiến độ học, lesson, danh sách bài tập, nộp bài, trạng thái chấm |
| `student-decision-tree.html`, `student-contract-case.html` | SV1 | SV2 | Lưu lượt làm cây; chấm điểm phân tích điều khoản; khoá sau hoàn thành |
| `student-quiz.html` | SV1 | SV2 | Đồng hồ, giải thích tức thời, ngưỡng đạt, xem lại bài, tự nộp |
| `teacher-dashboard.html`, `teacher-analysis.html` | SV2 | SV3 | Thống kê lớp, biểu đồ HTML/SVG, focus student, xuất CSV BOM |
| `teacher-topic-manage.html` | SV2 | SV3 | CRUD chương, kiểm tra biểu mẫu, chặn xoá khi có tham chiếu |
| `teacher-case-manage.html` | SV2 | SV3 | CRUD tình huống, trình soạn điều khoản động, chuẩn hoá trách nhiệm gợi ý |
| `teacher-exercise-build.html` | SV2 | SV3 | CRUD bài tập, rubric, hai thẻ Bài tập/Chấm bài, modal chấm điểm |
| `admin-dashboard.html`, `admin-user.html` | SV3 | SV1 | Thống kê hệ thống, luồng duyệt/từ chối/khoá/mở, bảo vệ admin cuối |
| `admin-config.html` | SV3 | SV1 | Cấu hình chung, kho điều luật, chặn xoá điều luật đang dùng, sao lưu/khôi phục |
| `login.html`, `register.html`, `forgot-password.html` | SV3 | SV1 | Xác thực mô phỏng, `?next=` an toàn, duyệt tài khoản, bảo trì |
| `profile.html`, `settings.html`, `notifications.html` | SV2 | SV3 | Cập nhật hồ sơ, đổi mật khẩu, sáng/tối/cỡ chữ, đánh dấu đã đọc |
| `403.html`, `404.html` + CSS dùng chung | SV3 | SV1 | Điều hướng lỗi, hệ thống biến CSS, responsive, dark mode |
| `js/api.js`, `db.json`, `js/seed-fallback.js` | Cả nhóm | — | Mỗi thành viên phải giải thích được luồng dữ liệu của các màn hình mình phụ trách |

## 4. Phase 2 — Checklist nhóm

Thẻ theo thứ tự kiểm tra ban đầu, cải tiến và tích hợp: SV1 nhận TASK-04/01/07; SV2 nhận TASK-05/02/08; SV3 nhận TASK-06/03/09. Mỗi người phụ trách 8 màn hình.

### 4.1. Họp giao việc & biên bản

- [ ] Họp nhóm, chốt người phụ trách từng màn hình theo bảng trên (hoặc điều chỉnh).
- [ ] Ghi biên bản: thời gian, thành viên, nội dung, việc được giao, hạn hoàn thành; lưu vào kho (ví dụ `docs/meeting-minutes/`) nếu cần.
- [x] Lập bảng Trello với năm danh sách theo đề và phân công trên VietCodeDi.

### 4.2. Mockup Canva/Figma & slide thuyết trình

- [x] Dựng lại thiết kế từ nguyên mẫu trên Figma, có ghi rõ phần AI hỗ trợ và ảnh tĩnh.
- [ ] Dùng đúng bảng màu/typography của sản phẩm (xem `design/design-notes.md`) để mockup khớp với web.
- [ ] Cập nhật liên kết thật vào `design/figma-link.txt` và ảnh chụp vào `design/` — **chỉ điền sau khi thực sự tạo xong**; không bịa liên kết.
- [ ] Chuẩn bị slide thuyết trình (Canva/PowerPoint) theo gợi ý: giới thiệu nhóm & bài toán → 4 phương pháp → kiến trúc dữ liệu → demo theo vai trò → điểm nổi bật về giao diện/responsive → hạn chế & hướng phát triển → phân công & khai báo AI.
- [ ] Ghi rõ nguồn ảnh/icon (nếu dùng tài nguyên ngoài) và không dùng hình ảnh có bản quyền trái phép.

### 4.3. Chuẩn bị video cá nhân

- [ ] Mỗi người chuẩn bị **01 video cho cả 02 trang lớn, tổng dưới 8 phút**. Có thể dùng [OBS Studio](https://obsproject.com).
- [ ] Bố cục OBS: **Display Capture** (quay mã nguồn/trình duyệt) + **camera mặt** + **micro** thu lời nói; kiểm tra âm thanh trước khi quay.
- [ ] Mở đầu: nhìn rõ mặt, giới thiệu họ tên, mã sinh viên, nhóm và hai trang phụ trách.
- [ ] Giải thích **HTML**: tên các thẻ/thành phần, lý do dùng thẻ ngữ nghĩa thay vì `<div>`.
- [ ] Giải thích **CSS**: bố cục Flex/Grid, biến màu, cách làm responsive, dark mode (nếu có).
- [ ] Giải thích **JavaScript**: sự kiện, xử lý dữ liệu, kiểm tra biểu mẫu, gọi API mô phỏng, luồng trạng thái.
- [ ] Demo trên trình duyệt: thao tác thực tế khớp với phần giải thích.
- [ ] Kết thúc: đối chiếu kết quả demo với mã, nêu phần đã kiểm chứng và hỗ trợ AI.
- [ ] Gợi ý đặt tên tệp: `BTL16-SV1-hoc-thu.mp4`, `BTL16-SV2-cham-bai.mp4`, `BTL16-SV3-nguoi-dung.mp4`.
- [ ] Lưu video trong thư mục nội bộ, kiểm tra quyền xem của giảng viên và giữ kín liên kết cá nhân trên các bảng công khai.
- [ ] Kiểm tra lại video: có hình mặt, có tiếng, không lộ mật khẩu/tài khoản cá nhân khác, không quay tab riêng tư.

### 4.4. Commit & minh chứng cá nhân

- [ ] Mỗi thành viên tự commit phần sửa đổi của mình (ví dụ tài liệu, ghi chú, chỉnh sửa nhỏ) bằng tài khoản GitHub cá nhân; không đẩy hộ hay giả mạo tác giả.
- [ ] Trước khi đẩy: chạy `python tools/check_project.py`, `python tools/sync_seed.py --check` và mở thử các màn hình phụ trách.
- [ ] Ghi lại ngày/giờ quay, thời lượng video và người kiểm tra chéo.

### 4.5. Video cuối kỳ

Theo lời nhắc của giảng viên, mỗi người trình bày cách xây dựng hai trang lớn trong **một video dưới 8 phút**. Hạn video: **12:00 trưa 04/01/2027**. [VietCodeDi](https://vietcodedi.id.vn/student/projects/46) vẫn hiển thị hạn **23:59 ngày 03/01/2027** và một ô URL trang. Chuẩn bị xong và làm rõ cách nộp trước mốc sớm hơn.

| Thành viên · Trello | Trang 1 | Trang 2 | Rà soát chéo |
| --- | --- | --- | --- |
| [Hà Quốc Khánh](https://trello.com/c/6HyNU3Qs) | `visitor-law-overview.html` · Sơ đồ pháp luật | `visitor-tree-preview.html` · Cây quyết định mẫu | Lê Đình Tuyển |
| [Lê Đình Tuyển](https://trello.com/c/pTBc4UCd) | `teacher-dashboard.html` · Tổng quan lớp | `teacher-exercise-build.html` · Thiết kế và chấm bài | Tô Thế Lộc |
| [Tô Thế Lộc](https://trello.com/c/0fTzmKsV) | `admin-dashboard.html` · Tổng quan hệ thống | `admin-user.html` · Quản lý người dùng | Hà Quốc Khánh |

Xem [đường dẫn, mã nguồn và kịch bản 7:15](khai-bao-btl.md). Mỗi người trình bày một luồng có dữ liệu, xử lý sự kiện và kết quả nhìn thấy được. Dùng [bảng theo dõi](phase2-checklist.md) để ghi nhận các lần quay, rà soát và nộp thực tế.

### 4.6. Trước khi nộp

- [ ] Đối chiếu lại văn bản pháp luật được trích dẫn (BLDS 2015, Luật Thương mại 2005) nếu giảng viên yêu cầu độ chính xác tuyệt đối.
- [ ] Rà soát `docs/ai-usage-report.md`, bổ sung phần nhóm đã kiểm chứng/chỉnh sửa.
- [ ] Kiểm tra kho GitHub: đúng tên kho, quyền truy cập, README, không có khoá API/tệp tạm bị đẩy lên.
- [ ] Nộp đúng hạn và đúng biểu mẫu giảng viên yêu cầu.

## 5. Cảnh báo & cam kết

- Không điền liên kết Figma/Canva, video OBS hay commit minh chứng khi chưa có thật.
- Không sửa lịch sử git để nhận công việc của người khác.
- Mọi nội dung AI hỗ trợ đều phải được nhóm đọc hiểu, kiểm chứng và chịu trách nhiệm; xem `docs/ai-usage-report.md`.
- Dữ liệu pháp lý trong sản phẩm chỉ mang tính học tập, không thay thế tư vấn pháp lý.
