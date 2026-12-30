# Báo cáo khai báo sử dụng AI

**Dự án:** CaseLaw — BTL-16, học phần CSE122  
**Nhóm:** Hà Quốc Khánh (2551271166), Lê Đình Tuyển (2551271235), Tô Thế Lộc (2551271175) — lớp 67ANM1  
**Thời gian:** tháng 12/2026

## 1. Công cụ AI đã sử dụng

- **Trợ lý lập trình AI trong OpenCode** (mô hình ngôn ngữ lớn): hỗ trợ sinh mã nguồn HTML/CSS/JavaScript, soạn dữ liệu mẫu JSON, viết kịch bản kiểm thử Playwright, soạn thảo tài liệu và rà soát lỗi.
- **Trình duyệt tự động (Playwright + Brave)** do kịch bản kiểm thử điều khiển: dùng để chạy kiểm thử giao diện, không dùng để tạo nội dung.
- Trợ lý đã hỗ trợ dựng, nhập và chia sẻ [tệp Figma](https://www.figma.com/design/NmFjbVRsrJYx1AzN3IwXj5/CaseLaw---BTL-16) từ nguyên mẫu đã chạy. Chưa thực hiện video OBS trong đợt này.

## 2. Phạm vi sử dụng

| Hạng mục | AI hỗ trợ | Ghi chú |
| --- | --- | --- |
| Mã nguồn HTML (24 trang), CSS (3 tệp), JavaScript (13 tệp mã nguồn; thêm `js/seed-fallback.js` chứa dữ liệu dự phòng) | Có | Sinh mẫu, sửa lỗi theo yêu cầu; nhóm cần đọc hiểu và giải thích được |
| Dữ liệu mẫu `db.json`, `js/seed-fallback.js` | Có | Nội dung tình huống, câu hỏi, điều luật mẫu do AI soạn và được rà soát lại |
| Kịch bản kiểm thử Playwright | Có | Dùng trong quá trình phát triển; kết quả ghi trong `testing-report.md` |
| Tài liệu `README.md`, `docs/`, `design/` | Có | AI soạn thảo từ yêu cầu và kết quả thực tế của dự án |
| Ý tưởng giao diện, bảng màu, bố cục | Có | Nhóm chọn và điều chỉnh qua các vòng phản hồi |
| Nội dung pháp lý | Có, **cần kiểm chứng** | Chỉ phục vụ học tập, xem mục 5 |
| Figma | Có | Wireframe chỉnh sửa được, kèm ảnh tĩnh chụp hai kích thước. Tệp được dựng sau khi triển khai nguyên mẫu. |
| Video OBS, slide, biên bản họp | Không | Chưa thực hiện trong đợt này |

## 3. Cách nhóm sử dụng và kiểm soát

- Yêu cầu đầu vào do nhóm xác định: cấu trúc 16 màn hình bắt buộc, 4 phương pháp học trực quan, phân quyền, dữ liệu mẫu, quy tắc kiểm tra dữ liệu.
- Kết quả do AI tạo được kiểm tra tự động bằng các bộ kiểm thử (smoke, xác thực/tài khoản, sinh viên, giảng viên, quản trị, bố cục desktop/mobile/dark/`file://`) và được chỉnh sửa qua nhiều vòng.
- Các lỗi thực tế đã phát hiện và sửa trong quá trình kiểm thử, ví dụ:
  - Modal chấm bài của giảng viên ném lỗi `Cannot read properties of null (reading 'addEventListener')` — sửa cách ghép chuỗi mẫu HTML.
  - Trách nhiệm pháp lý gợi ý bị thiếu khi điều khoản bị sửa — chuẩn hoá và suy ra từ `clauses[].liabilities`.
  - Tràn ngang ở 320px/390px tại bảng điều khiển sinh viên và trang xây dựng bài tập — sửa CSS responsive.
  - Nút lưu cấu hình gọi `ui.updateBrand` nhưng hàm chưa tồn tại — bổ sung hàm và nối chuỗi khởi động.
  - Một số điểm bài tập chưa quy đổi về thang 10 khi phân tích — thêm `api.scoreOnTen`.
  - **Dẫn chiếu pháp lý sai** (xem mục 5).
- Không đưa khoá API, mật khẩu thật hay dữ liệu cá nhân thật vào mã nguồn. Cấu hình công cụ AI trong `.opencode/` không thuộc phạm vi kho bài nộp.

## 4. Trách nhiệm của nhóm

- Đọc, hiểu và có thể tự giải thích mọi dòng mã, dữ liệu, tài liệu trước khi bảo vệ.
- Tự kiểm tra lại trên máy từng thành viên; không nộp sản phẩm nếu chưa hiểu.
- Tự thực hiện video OBS có mặt và giọng nói, trình bày và làm lại thao tác được yêu cầu, ghi nhận phần việc cá nhân đúng thực tế.
- Chỉ rõ phần nào có hỗ trợ của AI khi giảng viên hỏi; báo cáo này là một phần của khai báo đó.

## 5. Lưu ý về nội dung pháp lý

- Nội dung điều luật là **tóm tắt minh hoạ** cho mục đích học tập, không phải văn bản pháp luật chính thức và không phải tư vấn pháp lý.
- Trong quá trình rà soát đã phát hiện và chỉnh một số dẫn chiếu AI soạn ban đầu chưa đúng:
  - Giao dịch vô hiệu do bị lừa dối, đe dọa, cưỡng ép: **Điều 127** BLDS 2015 (bản nháp ban đầu ghi Điều 124).
  - Dấu hiệu bất khả kháng: **khoản 1 Điều 156** BLDS 2015 (bản nháp ghi khoản 2 Điều 351).
  - Chậm thanh toán tiền hàng trong quan hệ thương mại: **Điều 306** Luật Thương mại 2005, không phải khoản 1 Điều 357 BLDS 2015.
  - Quan hệ phạt vi phạm và bồi thường thương mại: **Điều 307** Luật Thương mại 2005; miễn trách nhiệm: **Điều 294** Luật Thương mại 2005; thời hiệu: **Điều 132** BLDS 2015.
  - Khoản 4 Điều 418 BLDS 2015 đã được sửa thành khoản 3 Điều 418 cho thỏa thuận phạt vi phạm.
- Các dẫn chiếu còn lại (Điều 117, 122, 123, 125, 129, 131, 351, 357, 360, 419, 423, 425, 428, 468 BLDS 2015; Điều 300–302 Luật Thương mại 2005) nhóm vẫn cần đối chiếu văn bản gốc trước khi trình bày như kiến thức chuẩn.

## 6. Đợt công việc của SV1, ngày 29/12/2026

Yêu cầu chính: tiếp tục xử lý các thẻ của Hà Quốc Khánh theo mô tả trên Trello. Trợ lý lập trình trong OpenCode đọc mã nguồn, viết các thay đổi, chạy kiểm thử tự động trên dữ liệu mẫu, chụp ảnh, ghi tài liệu và thực hiện thao tác Git/GitHub trên tài khoản của trưởng nhóm. Tác giả ghi trong Git phản ánh tài khoản sử dụng. Mức độ tự làm và khả năng giải thích của từng người cần được xác nhận riêng khi rà soát và bảo vệ.

| Thẻ | Phần AI hỗ trợ và cách kiểm tra |
|---|---|
| TASK-04 | Tái hiện lỗi focus khi mở menu bằng Enter với hiệu ứng mặc định; sửa CSS và kiểm tra Tab, Enter, Escape, lựa chọn trên cây mẫu và sơ đồ. Đối chiếu 6 ảnh đầu trang với ảnh đã nhúng trong Figma. |
| TASK-01 | Thiết kế điều khiển HTML, CSS, xử lý ẩn/hiện câu theo kết quả và nhãn bỏ trống. Dùng đồng hồ Playwright để tạo lượt hết giờ; so sánh điểm, thứ tự, lời giải, lịch sử và bản ghi bài tập trước/sau khi lọc. |
| TASK-07 | Tái hiện lỗi tải lại mất kết luận, khôi phục lượt đã lưu và thêm liên kết xem lại. Đối chiếu kết luận, các căn cứ và năm lời giải mẫu trong `db.json`, kiểm tra số lượt và nhật ký khi tải lại. |

Kiểm tra con người còn lại: đọc diff, tự chạy và giải thích vì sao lọc câu không thay đổi điểm, vì sao mở lại một lượt không được ghi thêm kết quả. Các phép đối chiếu dữ liệu chỉ kiểm tra sự nhất quán với ví dụ học tập; phần pháp lý cần được kiểm chứng với nguồn chính thức.

## 7. Đợt công việc của SV2, ngày 30/12/2026

Yêu cầu chính: thực hiện và kiểm thử các thẻ được giao cho Lê Đình Tuyển trên Trello (`TASK-02`, `TASK-05`, `TASK-08`). Trợ lý lập trình AI hỗ trợ đọc mã, bổ sung bộ lọc hạn nộp bài, sửa hai lỗi CSS hiển thị phát hiện khi kiểm thử, chạy kiểm thử giao diện trên trình duyệt ở `1440px` và `390px`, bổ sung kịch bản kiểm thử vào `tools/test_browser.py` và lập tài liệu minh chứng trong `docs/evidence/task-02/`, `task-05/`, `task-08/`. Mức độ tự hiểu, tự giải thích, commit bằng tài khoản GitHub cá nhân và quay video khai báo `teacher-dashboard.html` là phần việc Lê Đình Tuyển tự thực hiện.

| Thẻ | Phần AI hỗ trợ và cách kiểm tra |
|---|---|
| TASK-02 | Thêm `<template id="subLateFilterTpl">` trong `teacher-exercise-build.html`, bổ sung lọc thuộc tính `late` trong `filteredSubs()` của `js/teacher.js`, thêm huy hiệu Đúng hạn/Nộp muộn và CSS cho di động. Tạo bài nộp muộn thật qua giao diện để kiểm thử kết hợp lọc, trạng thái rỗng, xóa lọc, chấm bài và phân tích lớp ở `1440px` và `390px`; sửa thêm lỗi `.sc-user > div > span` làm lệch chữ avatar thẻ bài nộp. |
| TASK-05 | Đối chiếu luồng `js/teacher.js` → `js/api.js`, kiểm thử bỏ trống trường bắt buộc, lưu nháp, xuất bản, sửa điều khoản, tải lại và chặn xóa chương đang được tham chiếu (`IN_USE`) trên `teacher-topic-manage.html` và `teacher-case-manage.html` ở `1440px` và `390px`. |
| TASK-08 | Kiểm thử đổi tên hiển thị (`profile.html`), đổi giao diện tối và cỡ chữ lớn (`settings.html`), đánh dấu đọc từng mục/tất cả và trạng thái rỗng (`notifications.html`) sau tải lại ở `1440px` và `390px` mà không sửa `js/account.js`. Phát hiện và sửa lỗi `.profile-card .avatar-lg` bị `.profile-cover` che nửa trên trong `css/components.css`. |

Kiểm tra con người còn lại: Lê Đình Tuyển cần tự đọc diff, tự chạy kiểm thử trên máy, đẩy các nhánh `feature/task-02-late-submissions`, `feature/task-05-teacher-content`, `feature/task-08-shared-pages` tạo PR vào `dev`, cập nhật link PR/commit trên Trello và tự quay video khai báo `teacher-dashboard.html` theo `docs/khai-bao-btl.md`.

## 8. Cam kết

Nhóm cam kết báo cáo trung thực phạm vi sử dụng AI, không che giấu và không phóng đại phần việc cá nhân; mọi sản phẩm nộp kèm là sản phẩm nhóm chịu trách nhiệm cuối cùng.
