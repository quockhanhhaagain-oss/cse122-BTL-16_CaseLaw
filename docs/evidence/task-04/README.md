# TASK-04 · Khách học thử bằng bàn phím

Ngày 29/12/2026 · Nhánh `feature/task-04-visitor-flow` từ `dev` tại `50edef0`. Playwright chạy Brave ở 390 × 844, 1440 × 1024 và 320 × 844 với dữ liệu demo, không đăng nhập. AI hỗ trợ viết và chạy kịch bản, ghi kết quả và ghép ảnh đối chiếu.

| Bước thử | Kết quả quan sát được ở cả ba kích thước |
|---|---|
| Mở trang chủ, dùng Tab và Enter vào hai mục học thử. Trên điện thoại mở menu, nhấn Escape, mở lại. | Có 4 thẻ phương pháp. Khi menu mở, liên kết đầu nhận focus; khi đóng, focus trở về nút menu. |
| Mở cây mẫu, chọn sai, làm lại, chọn A rồi B. | Có phản hồi sai, lịch sử xóa sau khi làm lại. Nhánh đúng có 2 bước, hiện kết luận giao trễ và căn cứ pháp lý. [Ảnh desktop](tree-1440.jpg) |
| Về trang chủ, mở sơ đồ. Tab đến Luật Dân sự, Enter, tải lại rồi chọn nhanh Luật Thương mại. | 12 nút, 11 đường nối. Giữ đúng ngành khi tải lại. Đổi ngành cập nhật nội dung và có thể về trang chủ. [Ảnh điện thoại](law-390.jpg) |

Không phát hiện tràn ngang toàn trang hay ngoại lệ JavaScript trong các bước trên. Trên màn hình hẹp, sơ đồ cuộn ngang trong khung riêng.

## Lỗi đã tái hiện ở 390 px

Khi bật hiệu ứng mặc định, nhấn Tab đến nút menu rồi Enter. Menu mở nhưng liên kết đầu tiên chưa nhận được focus. `visibility` còn đang chuyển trạng thái khi `setOpen()` gọi `focus()`. Đã bỏ hiệu ứng cho `visibility`, giữ hiệu ứng độ mờ và di chuyển. Kịch bản kiểm tra cả lần mở đầu tiên và việc trả focus sau Escape.

## Đối chiếu thiết kế

Mỗi hàng lần lượt là màn 01, 02, 03. Trong từng cặp desktop và điện thoại, bên trái là ảnh tham chiếu đã nhúng vào [trang 03 của Figma](https://www.figma.com/design/NmFjbVRsrJYx1AzN3IwXj5/CaseLaw---BTL-16), bên phải là ảnh trình duyệt mới. Vị trí điều hướng, phần giới thiệu, cây, sơ đồ và bố cục một/hai cột khớp ở hai kích thước tham chiếu. Figma được dựng lại từ nguyên mẫu; đối chiếu này kiểm tra thay đổi giao diện qua các phiên bản.

![Ba màn hình khách trên desktop và điện thoại](figma-vs-browser.jpg)

Chạy lại từ gốc kho: `python tools/test_browser.py --width 390` và thay `390` bằng `1440` hoặc `320`. Có thể thêm `--browser` cùng đường dẫn Brave/Chrome. Phần `visitor_flow` chạy đầu tiên.
