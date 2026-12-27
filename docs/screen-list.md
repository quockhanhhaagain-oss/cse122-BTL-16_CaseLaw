# Danh sách màn hình CaseLaw (24 trang)

Tài liệu đối chiếu giữa yêu cầu đồ án và phần đã triển khai. Cột **Bắt buộc** đánh dấu 16 màn hình chính theo đề bài; 8 màn hình còn lại là màn hình dùng chung/tiện ích.

## 1. Nhóm công khai (không cần đăng nhập)

| # | Tệp | Bắt buộc | Mục đích & nội dung chính | Trạng thái / điểm nhấn |
| --- | --- | --- | --- | --- |
| 1 | `index.html` | Có | Trang chủ giới thiệu CaseLaw: hero có minh hoạ tình huống, 4 thẻ phương pháp học trực quan, dải số liệu lấy từ dữ liệu thật, khối giới thiệu vai trò, CTA đăng ký/đăng nhập. | Responsive 320–1920px; header trong suốt trên hero; menu hamburger ở mobile; hỗ trợ dark mode. |
| 2 | `visitor-tree-preview.html` | Có | Trải nghiệm thử cây quyết định mẫu “Giao hàng trễ — Bên bán có phải chịu trách nhiệm?”. | Đi từng bước, phản hồi đúng/sai, kết quả kèm căn cứ pháp lý; mời đăng nhập để mở đầy đủ; có trạng thái rỗng khi chưa có cây đã xuất bản. |
| 3 | `visitor-law-overview.html` | Có | Sơ đồ hệ thống pháp luật Việt Nam gồm 12 nhánh (Luật công / Luật tư và các ngành luật). | Chọn nhánh bằng chuột hoặc bàn phím (Enter/Space, mũi tên), bảng chi tiết điều luật tiêu biểu, tìm kiếm/lọc; có trạng thái rỗng. |
| 4 | `login.html` | Không | Đăng nhập bằng email + mật khẩu; hiển thị lỗi xác thực, khoá tài khoản, chờ duyệt, bảo trì; liên kết quên mật khẩu/đăng ký. | Hỗ trợ `?next=` an toàn (chỉ đường dẫn nội bộ); hiện/ẩn mật khẩu; tài khoản demo gợi ý; đã đăng nhập thì chuyển hướng. |
| 5 | `register.html` | Không | Đăng ký sinh viên: họ tên, email, mã sinh viên, lớp, mật khẩu, xác nhận mật khẩu. | Kiểm tra trùng email, định dạng, độ mạnh mật khẩu; tôn trọng cấu hình `allowRegistration`/`requireApproval` (tự động kích hoạt hoặc chờ duyệt); thông báo thành công. |
| 6 | `forgot-password.html` | Không | Gửi yêu cầu đặt lại mật khẩu theo email. | Kiểm tra email tồn tại/định dạng; phản hồi mô phỏng, không gửi email thật. |
| 7 | `403.html` | Không | Trang báo không có quyền truy cập. | Nêu vai trò hiện tại, nút về trang chủ/vai trò của tôi. |
| 8 | `404.html` | Không | Trang báo không tìm thấy nội dung. | Liên kết quay lại an toàn; dùng chung khung khách. |

## 2. Nhóm sinh viên (yêu cầu đăng nhập vai trò `student`)

| # | Tệp | Bắt buộc | Mục đích & nội dung chính | Trạng thái / điểm nhấn |
| --- | --- | --- | --- | --- |
| 9 | `student-dashboard.html` | Có | Tổng quan học tập: lời chào, tiến độ khoá học, thống kê bài tập/trắc nghiệm/phân tích, danh sách chương lý thuyết, bài tập sắp hạn, thông báo, hoạt động gần đây. | Trạng thái tải/lỗi/rỗng; học lý thuyết theo chương ngay trên trang (đánh dấu hoàn thành, tiến độ %); thẻ bài tập hiển thị trạng thái đã chấm/đã nộp/quá hạn. |
| 10 | `student-decision-tree.html` | Có | Chơi cây quyết định pháp lý đã xuất bản: chọn cây, chọn phương án từng bước, xem kết quả và căn cứ; lịch sử làm bài. | Các loại nút kết quả `success` / `warn` / `retry`; lưu lượt làm tự động khi tới kết luận (không lưu khi bấm lại/back); thống kê số cây đã hoàn thành; trạng thái rỗng nếu chưa có cây. |
| 11 | `student-contract-case.html` | Có | Phân tích hợp đồng theo điều khoản: chọn tình huống đã xuất bản, chọn điều khoản, xác định vi phạm, bên chịu trách nhiệm, loại trách nhiệm pháp lý, ghi chú; lưu nháp, hoàn thành, xem điểm và đáp án mẫu. | Lưu từng điều khoản vào `caseAnalyses`; chấm điểm theo điều khoản; cảnh báo khi hoàn thành còn điều khoản chưa phân tích (có hộp thoại xác nhận); khóa sửa sau khi hoàn thành; hiển thị tiến độ từng điều khoản; ràng buộc chọn trách nhiệm khi vi phạm. |
| 12 | `student-quiz.html` | Có | Làm trắc nghiệm tình huống: danh sách bộ đề, làm bài có đồng hồ đếm ngược, chọn đáp án nhận giải thích + căn cứ ngay, nộp bài, xem kết quả/lịch sử làm lại. | Ngưỡng đạt lấy từ `settings.passScore`; tự nộp khi hết giờ; lưu lượt làm kèm `passScore`; lọc lịch sử theo bộ đề; xem lại bài cũ bằng `?quiz=&attempt=`; trạng thái rỗng khi chưa có bộ đề. |
| 13 | `student-exercise.html` | Có | Làm bài tập tự luận: chọn bài tập đã xuất bản/đã đóng, đọc yêu cầu và rubric, viết bài, lưu nháp, nộp bài, xem nhận xét/điểm sau chấm. | Kiểm tra độ dài tối thiểu; cảnh báo nộp muộn; trạng thái `draft` / `submitted` / `returned` / `graded`; khóa sửa sau khi nộp; xem lại bài đã nộp; hỗ trợ `?exercise=`. |

## 3. Nhóm giảng viên (yêu cầu đăng nhập vai trò `teacher`)

| # | Tệp | Bắt buộc | Mục đích & nội dung chính | Trạng thái / điểm nhấn |
| --- | --- | --- | --- | --- |
| 14 | `teacher-dashboard.html` | Có | Bảng điều khiển lớp: thống kê chương/tình huống/bài tập, tiến độ sinh viên, bài nộp chờ chấm, hoạt động gần đây, lối tắt nghiệp vụ. | Số liệu tính từ dữ liệu hiện tại; trạng thái rỗng/tải; liên kết nhanh tới các trang quản lý. |
| 15 | `teacher-topic-manage.html` | Có | Quản lý chương lý thuyết: tìm kiếm, lọc theo trạng thái, tạo/sửa/xóa, xuất bản/lưu nháp; soạn mục tiêu, nội dung, ý chính, kiến thức trọng tâm, liên kết điều luật. | Kiểm tra bắt buộc; chặn xóa chương đã có dữ liệu tham chiếu (gợi ý lưu trữ); cập nhật số đếm chương; modal cuộn tới trường lỗi. |
| 16 | `teacher-case-manage.html` | Có | Quản lý tình huống hợp đồng: danh sách thẻ, lọc theo chương/trạng thái/loại, tạo/sửa/xóa, xuất bản/lưu nháp; trình soạn điều khoản động (mã điều, tiêu đề, nội dung, căn cứ, rủi ro, trách nhiệm gợi ý). | Không cho xóa tình huống đã phát sinh phân tích/bài tập; kiểm tra trùng mã điều khoản; chuẩn hoá trách nhiệm gợi ý từ điều khoản; giữ nguyên ID khi sửa. |
| 17 | `teacher-exercise-build.html` | Có | Quản lý bài tập và chấm bài: hai thẻ “Bài tập” và “Chấm bài”; tạo/sửa/xóa bài tập, yêu cầu, rubric, hạn nộp, điểm tối đa, xuất bản/đóng; duyệt danh sách bài nộp, chấm điểm và nhận xét. | Kiểm tra điểm rubric không âm, tổng rubric không vượt điểm tối đa, không đổi điểm tối đa khi đã có bài được chấm; modal chấm bài hiển thị bài làm, cho nhập điểm trong `[0, maxScore]`, lưu và trả bài; trạng thái chờ chấm/đã chấm/đã trả. |
| 18 | `teacher-analysis.html` | Có | Phân tích lớp học: biểu đồ cột HTML/SVG về phân bố điểm bài tập (quy đổi /10), phân bố điểm trắc nghiệm theo ngưỡng đạt, tiến độ chương, bảng sinh viên, “focus student”, xuất CSV. | Tìm kiếm/lọc theo sinh viên; nút “Xem theo sinh viên” đặt bộ lọc; CSV có BOM UTF-8, 15 cột, tên tệp theo ngày; trạng thái rỗng khi chưa có dữ liệu. |

## 4. Nhóm quản trị (yêu cầu đăng nhập vai trò `admin`)

| # | Tệp | Bắt buộc | Mục đích & nội dung chính | Trạng thái / điểm nhấn |
| --- | --- | --- | --- | --- |
| 19 | `admin-dashboard.html` | Có | Tổng quan hệ thống: số người dùng theo vai trò/trạng thái, chờ duyệt, kho điều luật, hoạt động gần đây, lối tắt tới nghiệp vụ quản trị. | Banner cảnh báo tài khoản chờ duyệt dẫn tới `admin-user.html?status=pending`; thẻ thống kê không dẫn tới trang cấm. |
| 20 | `admin-user.html` | Có | Quản lý người dùng: tìm kiếm, lọc theo vai trò/trạng thái (đồng bộ `?status=` trên URL), tạo/sửa người dùng, duyệt/từ chối, khoá/mở, đặt lại mật khẩu, xóa. | Bảo vệ tài khoản quản trị đang đăng nhập và quản trị viên cuối cùng; kiểm tra trùng email; modal trường có nhãn gắn đúng `id`; trạng thái `active/pending/locked/rejected`. |
| 21 | `admin-config.html` | Có | Cấu hình & kho văn bản pháp luật: cấu hình chung (tên hệ thống, khẩu hiệu, tên môn, mã lớp, học kỳ, điểm đạt, cho phép đăng ký, cần duyệt, chế độ bảo trì); CRUD kho điều luật; sao lưu JSON; khôi phục dữ liệu mẫu. | Kiểm tra `passScore` trong khoảng hợp lệ (chấp nhận 0, từ chối rỗng/NaN); điều luật đang được chương/bài tập/trắc nghiệm tham chiếu không được xóa; áp dụng thương hiệu ngay sau khi lưu (`ui.updateBrand`); hộp thoại xác nhận cho thao tác nguy hiểm. |

## 5. Nhóm dùng chung cho người đã đăng nhập (mọi vai trò)

| # | Tệp | Bắt buộc | Mục đích & nội dung chính | Trạng thái / điểm nhấn |
| --- | --- | --- | --- | --- |
| 22 | `profile.html` | Không | Xem/cập nhật hồ sơ cá nhân: họ tên, email, điện thoại, mã sinh viên/cán bộ, lớp, tiểu sử; đổi mật khẩu. | Kiểm tra dữ liệu; thông báo lưu thành công; đồng bộ tên hiển thị trên khung ứng dụng. |
| 23 | `settings.html` | Không | Cài đặt giao diện: sáng/tối/theo hệ thống, cỡ chữ nhỏ/chuẩn/lớn, tuỳ chọn thông báo; đăng xuất. | Lưu `caselaw.prefs.v1`; áp dụng tức thời qua `theme.js`; điều khiển có nhãn trợ năng. |
| 24 | `notifications.html` | Không | Trung tâm thông báo theo vai trò/người dùng: lọc tất cả/chưa đọc/đã đọc, đánh dấu đã đọc từng mục hoặc tất cả, mở liên kết liên quan. | Trạng thái rỗng; số chưa đọc trên chuông topbar; thông báo sự kiện (bài tập, chấm bài, duyệt tài khoản…) được tạo từ API. |

## 6. Ma trận quyền truy cập (metadata `data-auth`)

| Vai trò | Truy cập được |
| --- | --- |
| Khách | 8 trang công khai (mục 1) |
| Sinh viên | 5 trang sinh viên + `profile`, `settings`, `notifications` |
| Giảng viên | 5 trang giảng viên + `profile`, `settings`, `notifications` |
| Quản trị viên | 3 trang quản trị + `profile`, `settings`, `notifications` |

Truy cập trang không đúng vai trò → chuyển tới `403.html`; chưa đăng nhập → `login.html?next=…`; đường dẫn lạ → `404.html`. Khi bật chế độ bảo trì, khung ứng dụng hiển thị thông báo bảo trì cho người dùng không phải quản trị viên (logic trong `js/ui.js`/`js/app.js`).
