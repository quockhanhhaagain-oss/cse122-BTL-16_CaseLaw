# Checklist Phase 2 — Việc nhóm cần tự thực hiện

> **02/01/2027:** VietCodeDi ghi nhận 9/9 việc kỹ thuật hoàn thành và 0/3 cá nhân đã khai báo. Ba thẻ video trên [Trello](https://trello.com/b/XrxR975t) đang ở ĐANG LÀM. Xem [phân công và kịch bản](khai-bao-btl.md).

## A. Giao việc & theo dõi

- [ ] Họp nhóm, chốt phân công theo `docs/team-assignment.md`.
- [x] Lập bảng Trello và giao 9 việc trên VietCodeDi.
- [ ] Bổ sung biên bản họp thật nếu có.
- [x] Phân công sáu trang bắt buộc, mỗi người hai trang, trong [hướng dẫn quay](khai-bao-btl.md) và ba thẻ Trello.
- [ ] Làm rõ với giảng viên cách nộp hai trang khi VietCodeDi còn một ô URL và yêu cầu xác nhận giải thích từng dòng.
- [ ] Chốt lịch kiểm tra chéo giữa các thành viên (đề xuất vòng: Tuyển soát Khánh, Lộc soát Tuyển, Khánh soát Lộc).

## B. Canva / Figma / PowerPoint

- [x] [Figma](https://www.figma.com/design/NmFjbVRsrJYx1AzN3IwXj5/CaseLaw---BTL-16) có sơ đồ, 24 wireframe và ảnh tham chiếu hai kích thước. Xem [phạm vi hỗ trợ AI](ai-usage-report.md).
- [ ] Dùng đúng hệ thống thiết kế trong `design/design-notes.md` (màu, chữ, bo góc).
- [ ] Xuất ảnh PNG vào `design/` nếu cần minh chứng; dán liên kết thật vào `design/figma-link.txt`.
- [ ] Làm slide thuyết trình (PowerPoint hoặc Canva) theo cấu trúc gợi ý ở mục D.
- [ ] Ghi nguồn tài nguyên (ảnh, icon, font) và không dùng tài nguyên trái phép.

## C. Video cuối kỳ: 1 video mỗi người, 2 trang lớn, tổng dưới 8 phút

> **Hạn giảng viên nhắc: 12:00 trưa 04/01/2027.** [VietCodeDi](https://vietcodedi.id.vn/student/projects/46) còn ghi chốt lúc **23:59 ngày 03/01/2027**. Chuẩn bị và kiểm tra cách nộp trước mốc sớm hơn. Giờ Việt Nam.

### C.1. Chuẩn bị

- [ ] Cài OBS Studio (https://obsproject.com), tạo Scene gồm: Display Capture + Video Capture Device (camera mặt) + Audio Input Capture (micro).
- [ ] Kiểm tra khung hình: chữ code đọc được, mặt rõ, âm thanh không rè; tắt thông báo cá nhân/ứng dụng chat.
- [ ] Mở sẵn trình duyệt tại trang cần quay (khuyến nghị chạy `python -m http.server 8080`), mở DevTools/Tab mã nguồn nếu cần.
- [ ] Khánh dùng phiên khách. Tuyển và Lộc đăng nhập sẵn bằng tài khoản minh họa đúng vai trò.

### C.2. Kịch bản gợi ý cho cả video (7:15)

1. **0:00–0:45:** giới thiệu họ tên, mã sinh viên, nhóm, hai trang và khung HTML/CSS.
2. **0:45–3:35:** trang thứ nhất, từ dữ liệu đến giao diện và thao tác chính.
3. **3:35–6:35:** trang thứ hai, từ sự kiện qua xử lý JavaScript tới kết quả trên trình duyệt.
4. **6:35–7:15:** đối chiếu kết quả, nêu phần tự làm, kiểm tra và hỗ trợ AI. Xem [hướng dẫn theo từng người](khai-bao-btl.md).

### C.3. Sau khi quay

- [ ] Mở tệp đã xuất, kiểm tra thời lượng toàn bộ video **nhỏ hơn 8:00**, đủ cả hai trang.
- [ ] Kiểm tra lại video: có mặt, có tiếng, không lộ thông tin cá nhân/mật khẩu.
- [ ] Lưu vào thư mục nội bộ, mở quyền xem cho giảng viên, kiểm tra bằng cửa sổ riêng tư và rà soát chéo.
- [ ] Mỗi người tự nộp theo hướng dẫn đã xác minh. Chỉ tích xác nhận khi video đáp ứng đúng nội dung cam kết.

## D. Gợi ý cấu trúc slide thuyết trình

1. Trang bìa: CaseLaw — BTL-16, thành viên, lớp, giảng viên.
2. Đặt vấn đề & mục tiêu.
3. Giới thiệu 4 phương pháp học trực quan (kèm ảnh chụp màn hình thật).
4. Kiến trúc hệ thống & dữ liệu mẫu.
5. Demo theo vai trò: Khách → Sinh viên → Giảng viên → Quản trị.
6. Điểm nhấn kỹ thuật: API mô phỏng + LocalStorage + fallback `file://`, kiểm tra dữ liệu, trạng thái giao diện, responsive 320px, dark mode, trợ năng.
7. Kiểm thử & kết quả.
8. Hạn chế & hướng phát triển.
9. Phân công, khai báo sử dụng AI, câu hỏi.

## E. Bảng theo dõi minh chứng (nhóm tự điền)

Trạng thái khai báo kiểm tra ngày 02/01/2027. Điền ngày, thời lượng và người đã xem sau khi thực hiện; giữ liên kết video cá nhân trong kênh nội bộ.

| Người quay | Hai trang | Ngày quay | Tổng thời lượng | Đã được ai xem | VietCodeDi |
| --- | --- | --- | --- | --- | --- |
| Hà Quốc Khánh | Sơ đồ pháp luật + Cây quyết định mẫu | | | | Chưa khai báo |
| Lê Đình Tuyển | Tổng quan lớp + Thiết kế và chấm bài | | | | Chưa khai báo |
| Tô Thế Lộc | Tổng quan hệ thống + Quản lý người dùng | | | | Chưa khai báo |

## F. Cảnh báo

- **Không** bịa liên kết Figma/Canva, không tạo commit giả, không sao chép video của người khác.
- Chỉ đánh dấu hoàn thành khi tệp/liên kết thực sự tồn tại và đã được kiểm tra.
- Video phải thể hiện đúng người thật, giọng nói thật và phần mã nguồn thật của sản phẩm.
- Dữ liệu pháp lý trong sản phẩm phục vụ học tập; đối chiếu lại văn bản luật trước khi trình bày như kiến thức chuẩn.
