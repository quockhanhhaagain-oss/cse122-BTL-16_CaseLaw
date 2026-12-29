# Checklist Phase 2 — Việc nhóm cần tự thực hiện

> **Đang thực hiện, 29/12/2026.** PR #3/#4/#5 đã được hợp nhất vào `dev` và `main`; GitHub Pages đã cập nhật (chưa có review độc lập trên GitHub). Còn rà soát, slide và video khai báo cá nhân; xem [khai-bao-btl.md](khai-bao-btl.md).

## A. Giao việc & theo dõi

- [ ] Họp nhóm, chốt phân công theo `docs/team-assignment.md`.
- [x] Lập bảng Trello và giao 9 việc trên VietCodeDi.
- [ ] Bổ sung biên bản họp thật nếu có.
- [ ] Chốt danh sách màn hình được duyệt để quay video.
- [x] Ghi nhận phân công khai báo BTL cá nhân theo yêu cầu VietCodeDi (mỗi người 01 trang, không tính trang chung): [khai-bao-btl.md](khai-bao-btl.md). Cả ba đang “Chưa khai báo”, chưa có video.
- [ ] Chốt lịch kiểm tra chéo giữa các thành viên (đề xuất vòng: Tuyển soát Khánh, Lộc soát Tuyển, Khánh soát Lộc).

## B. Canva / Figma / PowerPoint

- [x] [Figma](https://www.figma.com/design/NmFjbVRsrJYx1AzN3IwXj5/CaseLaw---BTL-16) có sơ đồ, 24 wireframe và ảnh tham chiếu hai kích thước. Xem [phạm vi hỗ trợ AI](ai-usage-report.md).
- [ ] Dùng đúng hệ thống thiết kế trong `design/design-notes.md` (màu, chữ, bo góc).
- [ ] Xuất ảnh PNG vào `design/` nếu cần minh chứng; dán liên kết thật vào `design/figma-link.txt`.
- [ ] Làm slide thuyết trình (PowerPoint hoặc Canva) theo cấu trúc gợi ý ở mục D.
- [ ] Ghi nguồn tài nguyên (ảnh, icon, font) và không dùng tài nguyên trái phép.

## C. Quay video OBS (bắt buộc: 01 video / màn hình được duyệt)

> **Cập nhật 29/12/2026:** yêu cầu mới trong mục “Hoàn thành & khai báo BTL” trên VietCodeDi là **mỗi cá nhân khai báo 01 trang được phân công (không tính trang chung) và 01 video cho trang đó**, hạn 23:59 ngày 03/01/2027. Phân công, mã nguồn cần giải thích và mẫu ghi chú: [khai-bao-btl.md](khai-bao-btl.md). Các mục C.1–C.3 dưới đây vẫn dùng làm tiêu chí chất lượng cho video khai báo; bảng E giữ để theo dõi các màn hình khác nếu cần.

### C.1. Chuẩn bị

- [ ] Cài OBS Studio (https://obsproject.com), tạo Scene gồm: Display Capture + Video Capture Device (camera mặt) + Audio Input Capture (micro).
- [ ] Kiểm tra khung hình: chữ code đọc được, mặt rõ, âm thanh không rè; tắt thông báo cá nhân/ứng dụng chat.
- [ ] Mở sẵn trình duyệt tại trang cần quay (khuyến nghị chạy `python -m http.server 8080`), mở DevTools/Tab mã nguồn nếu cần.
- [ ] Đăng nhập sẵn tài khoản demo phù hợp (không dùng tài khoản thật).

### C.2. Kịch bản gợi ý (3–6 phút / màn hình)

1. **Mở đầu (10–20 giây):** nhìn camera, nói rõ “Em là [Họ tên] – [Mã sinh viên], phụ trách màn hình [tên màn hình] của CaseLaw”.
2. **HTML:** chỉ vào tệp HTML, nêu các thẻ ngữ nghĩa (`header`, `nav`, `main`, `section`, `article`, `form`, `button`…) và lý do dùng thay vì `<div>`.
3. **CSS:** giải thích bố cục (Flexbox/Grid), biến CSS màu/typography, responsive breakpoint, dark mode nếu màn hình có.
4. **JavaScript:** giải thích luồng chính: sự kiện nào kích hoạt, dữ liệu lấy từ `api.js`/`localStorage` ra sao, kiểm tra biểu mẫu, trạng thái tải/rỗng/lỗi.
5. **Demo:** thao tác thật trên trình duyệt; chỉ rõ kết quả khớp với phần giải thích.
6. **Thay đổi trực tiếp:** sửa một chi tiết nhỏ trong mã (ví dụ đổi nhãn, màu, câu chữ), lưu, tải lại trang và thực hiện lại thao tác để chứng minh hiểu bài.
7. **Kết thúc:** nêu khó khăn gặp phải và cách xử lý.

### C.3. Sau khi quay

- [ ] Đặt tên `SV1-01-ten-man-hinh.mp4` (SV1/SV2/SV3; số thứ tự hai chữ số; tên không dấu, nối bằng gạch ngang).
- [ ] Kiểm tra lại video: có mặt, có tiếng, không lộ thông tin cá nhân/mật khẩu.
- [ ] Lưu vào thư mục nhóm và điền liên kết thật vào bảng theo dõi bên dưới.
- [ ] Không quay một video gộp nhiều màn hình nếu đề yêu cầu 01 video cho mỗi màn hình.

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

| Màn hình | Người quay | Tệp video | Thời lượng | Ngày quay | Người kiểm tra | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| `index.html` |  |  |  |  |  | Chưa làm |
| `visitor-tree-preview.html` |  |  |  |  |  | Chưa làm |
| `visitor-law-overview.html` |  |  |  |  |  | Chưa làm |
| `student-dashboard.html` |  |  |  |  |  | Chưa làm |
| `student-decision-tree.html` |  |  |  |  |  | Chưa làm |
| `student-contract-case.html` |  |  |  |  |  | Chưa làm |
| `student-quiz.html` |  |  |  |  |  | Chưa làm |
| `student-exercise.html` |  |  |  |  |  | Chưa làm |
| `teacher-dashboard.html` |  |  |  |  |  | Chưa làm |
| `teacher-case-manage.html` |  |  |  |  |  | Chưa làm |
| `teacher-topic-manage.html` |  |  |  |  |  | Chưa làm |
| `teacher-exercise-build.html` |  |  |  |  |  | Chưa làm |
| `teacher-analysis.html` |  |  |  |  |  | Chưa làm |
| `admin-dashboard.html` |  |  |  |  |  | Chưa làm |
| `admin-user.html` |  |  |  |  |  | Chưa làm |
| `admin-config.html` |  |  |  |  |  | Chưa làm |
| Các màn hình dùng chung (nếu được yêu cầu) |  |  |  |  |  | Chưa làm |

## F. Cảnh báo

- **Không** bịa liên kết Figma/Canva, không tạo commit giả, không sao chép video của người khác.
- Chỉ đánh dấu hoàn thành khi tệp/liên kết thực sự tồn tại và đã được kiểm tra.
- Video phải thể hiện đúng người thật, giọng nói thật và phần mã nguồn thật của sản phẩm.
- Dữ liệu pháp lý trong sản phẩm phục vụ học tập; đối chiếu lại văn bản luật trước khi trình bày như kiến thức chuẩn.
