# Báo cáo kiểm thử — CaseLaw (BTL-16)

**Ngày chạy gần nhất:** 27/12/2026  
**Môi trường:** Windows, Python 3 (UTF-8), Playwright (Chromium engine), trình duyệt Brave; máy chủ HTTP tĩnh cục bộ cho mỗi bộ kiểm thử.  
**Nguyên tắc:** mỗi bộ kiểm thử chạy trong phiên trình duyệt riêng, dữ liệu `LocalStorage` được khởi tạo sạch từ `db.json`; các thao tác làm thay đổi dữ liệu không ảnh hưởng bộ khác.

## 1. Kết quả tổng hợp

| Hạng mục | Số kiểm tra | Đạt | Lỗi | Ghi chú |
| --- | ---: | ---: | ---: | --- |
| Kiểm tra cấu trúc tĩnh (`tools/check_project.py`) | 3 nhóm | 3 | 0 | 24 trang, tài nguyên liên kết, 16 bảng dữ liệu, 24 điều luật, 4 hợp đồng |
| Đồng bộ dữ liệu (`tools/sync_seed.py --check`) | 1 | 1 | 0 | `db.json` khớp `js/seed-fallback.js` |
| Smoke test theo vai trò (31 lượt trang) | 31 | 31 | 0 | Không lỗi console, không tràn ngang, có tiêu đề `h1` |
| Kịch bản công khai + sinh viên | 116 | 116 | 0 | Trang chủ, cây xem trước, sơ đồ pháp luật, học lý thuyết, cây quyết định, phân tích hợp đồng, trắc nghiệm, bài tập |
| Kịch bản xác thực/tài khoản | 64 | 64 | 0 | Đăng nhập/đăng ký/quên mật khẩu, phân quyền, hồ sơ, cài đặt, thông báo, bảo trì |
| Kịch bản giảng viên | 125 | 125 | 0 | Bảng điều khiển, chương, tình huống, bài tập, chấm bài, phân tích, CSV |
| Kịch bản quản trị | 76 | 76 | 0 | Bảng điều khiển, duyệt/từ chối/khoá/mở, vai trò, kho điều luật, cấu hình, sao lưu/khôi phục |
| Kiểm tra bố cục & tương tác bổ sung | 185 | 185 | 0 | 24 trang × desktop (1440) / tablet (768) / mobile (390, 320), dark mode, `file://`, hộp thoại, menu, cuộn tới lỗi |
| End-to-end trong kho (`tools/test_browser.py`, 390px) | 17 | 17 | 0 | Luồng khách → sinh viên → giảng viên → quản trị, gồm kiểm tra tràn ngang từng bước |
| **Tổng** | **618** | **618** | **0** | 381 kịch bản Playwright + 31 smoke + 185 layout + 17 end-to-end + 4 kiểm tra tĩnh/đồng bộ |

> Ghi chú: các bộ kiểm thử lớn (công khai + sinh viên, xác thực, giảng viên, quản trị, bố cục) được viết và chạy trong không gian phát triển của nhóm; kho bài nộp kèm `tools/check_project.py`, `tools/sync_seed.py`, `tools/test_browser.py` để nhóm tự chạy lại.

## 2. Phạm vi từng bộ kiểm thử

### 2.1. Kiểm tra tĩnh & dữ liệu

- Đủ 24 trang HTML, đúng thuộc tính `data-auth` theo nhóm vai trò; mỗi trang có `#pageRoot`, không trùng `id`, script cục bộ tồn tại, liên kết nội bộ hợp lệ.
- `db.json` có 16 bảng dữ liệu; kiểm tra tham chiếu giữa chương–điều luật, tình huống–điều khoản, bài tập–bài nộp, trắc nghiệm–câu hỏi.
- `js/seed-fallback.js` được sinh lại từ `db.json` và so khớp từng byte.

### 2.2. Công khai & sinh viên (116 kịch bản)

- Trang chủ: 4 thẻ phương pháp, số liệu động, header/footer, menu mobile, dark mode.
- Cây quyết định xem trước: chọn đúng/sai, phản hồi + giải thích, lịch sử bước, nhánh `retry`, đặt lại, CTA đăng nhập.
- Sơ đồ pháp luật: 12 nhánh, chọn bằng chuột và bàn phím (Enter/Space/mũi tên), chi tiết ngành luật, tìm kiếm, trạng thái rỗng.
- Đăng ký/đăng nhập sinh viên; phân quyền chuyển hướng 403.
- Bảng điều khiển sinh viên: lời chào, tiến độ, học chương (đánh dấu hoàn thành, phần trăm), thẻ bài tập, thông báo.
- Cây quyết định sinh viên: lưu lượt làm khi tới kết luận, thống kê đã hoàn thành, lịch sử, làm lại.
- Phân tích hợp đồng: lưu nháp từng điều khoản, kiểm tra bắt buộc chọn trách nhiệm khi vi phạm, hoàn thành có cảnh báo điều khoản chưa phân tích, chấm điểm, khoá sửa, xem đáp án mẫu.
- Trắc nghiệm: bắt đầu, chọn đáp án thấy giải thích tức thời, đồng hồ, nộp bài, ngưỡng đạt theo cấu hình, xem lại bài cũ, làm lại.
- Bài tập: lưu nháp, kiểm tra độ dài, nộp bài, trạng thái chờ chấm/đã chấm, xem nhận xét, xoá nháp có hộp thoại xác nhận.

### 2.3. Xác thực & tài khoản (64 kịch bản)

- Chặn truy cập khi chưa đăng nhập (`?next=` được giữ và kiểm tra an toàn), chuyển 403 khi sai vai trò.
- Kiểm tra biểu mẫu đăng nhập/đăng ký/quên mật khẩu; sai thông tin; tài khoản chờ duyệt; tài khoản bị khoá; điền tài khoản demo.
- Hồ sơ cá nhân (cập nhật thông tin, đổi mật khẩu), cài đặt giao diện (sáng/tối/cỡ chữ), thông báo (đánh dấu đã đọc), đăng xuất.
- Bật/tắt chế độ bảo trì: quản trị vẫn làm việc, sinh viên thấy màn hình bảo trì; tắt bảo trì thì hoạt động lại bình thường.

### 2.4. Giảng viên (125 kịch bản)

- Bảng điều khiển: thống kê, bài nộp chờ chấm, liên kết chấm nhanh, tiến độ chương, biểu đồ.
- Chương lý thuyết: CRUD, tìm kiếm/lọc, kiểm tra dữ liệu, nhãn biểu mẫu, chặn xoá khi còn tình huống/bài tập tham chiếu, cập nhật số đếm sau khi thêm/xoá.
- Tình huống hợp đồng: CRUD, trình soạn điều khoản động (thêm/xoá điều khoản), kiểm tra trùng mã điều khoản/thiếu trách nhiệm, giữ ID khi sửa, chặn xoá khi đã có phân tích.
- Bài tập: CRUD, yêu cầu, rubric, kiểm tra điểm rubric âm/tổng vượt điểm tối đa/đổi điểm tối đa khi đã chấm, xuất bản/đóng.
- Chấm bài: mở modal, xem bài làm, nhập điểm trong `[0, maxScore]`, lưu nháp/trả bài, thông báo tới sinh viên, lọc theo thẻ Bài tập/Chấm bài.
- Phân tích lớp: tìm kiếm, lọc, “focus student” (điền mã sinh viên, xoá lọc khi tải lại), biểu đồ phân bố điểm quy đổi /10, xuất CSV có BOM UTF-8, 15 cột, tên tệp theo ngày, tải lại dữ liệu.

### 2.5. Quản trị (76 kịch bản)

- Bảng điều khiển: thống kê vai trò/trạng thái, biểu đồ vòng, banner chờ duyệt dẫn tới `admin-user.html?status=pending`, không có liên kết tới trang giảng viên bị cấm.
- Người dùng: duyệt/từ chối (có xác nhận, huỷ được), kích hoạt lại tài khoản bị từ chối, khoá/mở, tìm theo mã/email/tên, lọc theo trạng thái và đồng bộ URL, thêm/sửa người dùng, nhãn trường gắn đúng điều khiển, bảo vệ quản trị viên cuối cùng/tự thao tác.
- Cấu hình: lưu cấu hình chung (từ chối điểm đạt rỗng/không phải số, chấp nhận 0), thông báo lỗi theo trường, cập nhật thương hiệu ngay (`ui.updateBrand`).
- Kho điều luật: CRUD, tìm kiếm/lọc, điều luật đang được chương/bài tập/trắc nghiệm tham chiếu không xoá được (thông báo rõ), xoá điều luật không tham chiếu thành công.
- Sao lưu JSON, nút xuất nhanh, hủy hộp thoại khôi phục, khôi phục dữ liệu mẫu (đặt lại cấu hình, lượt làm, người dùng, xoá phiên đăng nhập).

### 2.6. Bố cục & tương tác bổ sung (185 kiểm tra)

- 24 trang ở desktop 1440px, tablet 768px, mobile 390px và 320px: không tràn ngang ở cấp tài liệu và `#pageRoot`; nội dung chính hiển thị.
- Dark mode trên các trang tiêu biểu (trang chủ, đăng nhập, bảng điều khiển sinh viên/giảng viên/quản trị, phân tích hợp đồng, sơ đồ pháp luật, kho điều luật).
- Mở trực tiếp `file://`: dữ liệu dự phòng hoạt động, sơ đồ pháp luật và đăng nhập chạy được.
- Tương tác: mở/đóng menu mobile, hộp thoại xác nhận, modal thêm/sửa, cuộn tới trường lỗi, thông báo toast không chặn thao tác.
- `tools/test_browser.py` (390px): đi hết luồng khách (cây mẫu, sơ đồ pháp luật bằng bàn phím) → sinh viên (lưu tiến độ chương, xem kết quả phân tích, làm bài, nộp bài) → giảng viên (chấm bài, sinh viên mở nhận xét từ thông báo) → quản trị (duyệt tài khoản), không có ngoại lệ JavaScript. Trong lần chạy đầu đã phát hiện lỗi tràn ngang ở màn hình kết quả trắc nghiệm 390px do nhãn căn cứ pháp lý dùng `white-space: nowrap`; đã sửa trong `css/components.css` (cho phép nhãn dài xuống dòng trong `.quiz-review-expl`, `.quiz-play-top`) và chạy lại đạt.

## 3. Kiểm tra thủ công / trực quan

- Chụp và xem ảnh chụp màn hình desktop, mobile (390px) và dark mode cho các màn hình chính; lưu trong `design/screenshots/` (trích từ lần chạy kiểm thử bố cục).
- Kiểm tra bằng mắt: tương phản màu ở dark mode, bố cục thẻ bài tập trên mobile, vùng cuộn ngang của bảng dữ liệu, trạng thái disabled/locked của nút, hiển thị thông báo lỗi.

## 4. Hạn chế của kiểm thử

- Không kiểm thử trên Firefox/Safari thực tế; Playwright dùng nhân Chromium và Brave trên Windows.
- Không có backend thật nên không kiểm thử bảo mật máy chủ, đồng thời/đa người dùng, mất kết nối mạng.
- Nội dung pháp lý chỉ được rà soát thủ công ở mức học tập, không thay thế thẩm định chuyên môn.
- Các bộ kiểm thử lớn chạy ở không gian phát triển của nhóm; khi clone kho, một số kiểm tra bố cục/ảnh chụp cần cài Playwright theo `tools/test_browser.py`.

## 5. Cách chạy lại kiểm tra trong kho

```bash
python tools/check_project.py
python tools/sync_seed.py --check
python tools/test_browser.py   # cần cài Playwright (pip install playwright; playwright install chromium)
```
