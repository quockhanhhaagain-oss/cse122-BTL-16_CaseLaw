# TASK-02 · Lọc bài nộp đúng hạn và nộp muộn

Ngày 30/12/2026 · Màn hình 09, 12 và 13 (`teacher-dashboard.html`, `teacher-exercise-build.html`, `teacher-analysis.html`) · Nhánh dự kiến `feature/task-02-late-submissions` → PR vào `dev` · Dữ liệu demo cục bộ.

## Thay đổi

- `teacher-exercise-build.html`: bổ sung `<template id="subLateFilterTpl">` gồm nhãn `<label class="sub-filter-label" for="subLateFilter">Hạn nộp</label>` và hộp chọn `#subLateFilter` với ba giá trị `Tất cả`, `Đúng hạn`, `Nộp muộn`.
- `js/teacher.js`: thêm `late: 'all'` trong `state.subFilter`; lọc theo thuộc tính `late` trong `filteredSubs()` (`!s.late` cho **Đúng hạn**, `!!s.late` cho **Nộp muộn**); hiển thị rõ huy hiệu **Đúng hạn** / **Nộp muộn** trên từng thẻ bài nộp (`subCardHTML`); đặt lại `late: 'all'` khi bấm **Xóa bộ lọc** (`resetSubFilter()`) hoặc chuyển từ thẻ bài tập sang chấm bài (`[data-grade-ex]`).
- `css/components.css` và `css/responsive.css`: bố cục `.sub-late-filter` gọn gàng trên desktop, tự giãn 100% và khống chế `#subExerciseFilter` ở màn hình `<= 720px` để không tràn ngang ở `390px`; đồng thời sửa `.sc-user > div > span` để avatar viết tắt trên thẻ bài nộp hiển thị chữ trắng căn giữa đúng thiết kế.

## Cách kiểm tra và kết quả

Kiểm thử trình duyệt trực tiếp trên máy chủ HTTP tĩnh cục bộ tại `1440 × 900` và `390 × 844` (kèm kịch bản `teacher_late_filter()` bổ sung trong `tools/test_browser.py`):

1. Đăng nhập giảng viên (`giangvien@caselaw.edu.vn`), mở `teacher-dashboard.html` ở `1440px` và `390px`: thống kê và bài nộp gần đây tải đầy đủ, không tràn ngang, không lỗi JavaScript.
2. Tạo một bài nộp muộn thật bằng luồng ứng dụng: giảng viên bật **Cho phép nộp muộn** và đặt hạn quá khứ cho bài tập 2; sinh viên Lê Đình Tuyển (`tuyen@caselaw.edu.vn`) nộp bài (>= 160 ký tự) và nhận huy hiệu **Nộp muộn**.
3. Mở `teacher-exercise-build.html?tab=grading`: mặc định **Tất cả** hiện `13 / 13 bài nộp`; chọn **Nộp muộn** hiện đúng `1 / 13 bài nộp` (bài nộp muộn của Tuyển kèm huy hiệu **Nộp muộn**); chọn **Đúng hạn** hiện đúng `12 / 13 bài nộp` (đều mang huy hiệu **Đúng hạn**).
4. Kết hợp cùng lúc ô tìm kiếm (`Tuyển`), chọn bài tập 2, trạng thái **Chờ chấm** và **Nộp muộn**: ra đúng `1 / 13 bài nộp`. Đổi trạng thái sang **Đã chấm** trước khi chấm: hiện trạng thái rỗng `0 / 13 bài nộp` kèm nút **Xóa bộ lọc**. Bấm **Xóa bộ lọc**: toàn bộ 4 điều khiển (tìm kiếm, bài tập, trạng thái, hạn nộp) trở về mặc định và hiện đủ `13 / 13 bài nộp`.
5. Chấm bài nộp muộn (`8.5/10` kèm nhận xét chi tiết): thẻ cập nhật sang **Đã chấm** + **Nộp muộn** + **8,5/10 điểm** và hiển thị đúng khi lọc **Nộp muộn** + **Đã chấm**. Mở `teacher-analysis.html` ở `1440px` và `390px`: điểm trung bình lớp cập nhật, tìm kiếm theo `Tuyển` trả về `1/6`, không tràn ngang hay lỗi JavaScript.

[Ảnh desktop 1440px](grading-late-1440.png) · [Ảnh điện thoại 390px](grading-late-390.png)

Chạy lại kiểm thử tự động (khi máy có Python + Playwright): `python tools/test_browser.py --width 390` và `--width 1440` (hàm `teacher_late_filter`). AI hỗ trợ viết mã, sửa CSS, kiểm thử và ghi tài liệu; xem [báo cáo sử dụng AI](../../ai-usage-report.md).
