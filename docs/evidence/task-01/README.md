# TASK-01 · Lọc câu sai và bỏ trống

Ngày 29/12/2026 · Màn hình 04, 07 và 08 · Dữ liệu demo cục bộ. Trên trang kết quả, chọn **Câu sai và bỏ trống** để ôn phần cần xem lại, hoặc **Tất cả** để hiện lại toàn bộ. Nhãn **Sai** và **Bỏ trống** giúp phân biệt hai trường hợp mà không cần dựa vào màu sắc.

## Cách kiểm tra và kết quả

Playwright chạy Brave ở 320 × 844, 390 × 844 và 1440 × 1024. Từ trang tổng quan sinh viên, mở danh sách bộ đề và chọn bộ 2.

1. Chọn đúng câu 1 và 3, sai câu 2. Dùng đồng hồ thử nghiệm của Playwright để hết giờ trước câu 4 và 5. Hệ thống tự nộp, được 4/10. Nhấn Enter để lọc: hiện đúng **3/5** câu, giữ số **2, 4, 5** và nội dung giải thích tương ứng. Phím cách khôi phục cả 5 câu.
2. Tải lại trang, kiểm tra điểm và lọc lại. Số lượt làm và dữ liệu bài tập giữ nguyên. Làm lại và trả lời đúng cả 5 câu: điểm 10/10, bộ lọc trả về 0/5 kèm hướng dẫn xem tất cả.
3. Mở lượt 4/10 từ lịch sử, lọc rồi vào trang bài tập. Chỉ hai lần nộp mới tạo lượt làm, các bản ghi bài tập không đổi. Không thấy tràn ngang hoặc ngoại lệ JavaScript.

[Ảnh desktop](missed-1440.jpg) · [Ảnh điện thoại](missed-390.jpg) · [Lượt đúng hết](perfect-390.jpg)

## Cách hoạt động

`student-quiz.html` cung cấp hai nút trong một `template`. `bindResultView()` trong `js/quiz.js` gắn nút vào kết quả hiện tại, đọc `data-correct` của từng câu, đặt `hidden` rồi cập nhật `aria-pressed` và số câu hiển thị. Bộ lọc không gọi API chấm điểm. Mỗi lần mở một lượt làm, giao diện trở về **Tất cả**. CSS cho phép các nút và số câu xuống dòng trên màn hình hẹp.

Chạy lại: `python tools/test_browser.py --width 390` (đổi độ rộng khi cần, hỗ trợ `--browser`). AI hỗ trợ viết mã, tạo kịch bản `quiz_review`, chạy kiểm thử và ghi kết quả. Các ảnh là ảnh chụp ứng dụng chạy trên dữ liệu mẫu.
