# CaseLaw · Video cuối kỳ và khai báo cá nhân

**Cập nhật 02/01/2027.** Theo lời nhắc của giảng viên do nhóm trưởng chuyển, nhóm phân công **mỗi người 1 video về 2 trang lớn, tổng thời lượng dưới 8 phút**. Hạn video: **12:00 trưa thứ Hai, 04/01/2027** (giờ Việt Nam). Khi quay, giải thích cách xây dựng, chỉ vào mã nguồn và chạy thử để chứng minh các chức năng chính. Khối lượng chức năng là một tiêu chí chấm điểm.

> **Lưu ý hạn sớm hơn:** [VietCodeDi](https://vietcodedi.id.vn/student/projects/46) vẫn ghi **23:59 Chủ nhật, 03/01/2027**, chỉ có một ô URL trang và yêu cầu xác nhận giải thích từng dòng. Nhóm nên hoàn tất video và làm rõ cách khai báo với giảng viên trước mốc này. Chưa có căn cứ để coi cổng nộp đã gia hạn hoặc xác nhận một video tóm tắt đáp ứng ô cam kết.

## Phân công và liên kết mở khi quay

| Thành viên · thẻ Trello | Trang 1 | Trang 2 | Người xem chéo |
|---|---|---|---|
| [Hà Quốc Khánh](https://trello.com/c/6HyNU3Qs) · TASK-04 | [Sơ đồ hệ thống pháp luật](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/visitor-law-overview.html) | [Cây quyết định mẫu](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/visitor-tree-preview.html) | Lê Đình Tuyển |
| [Lê Đình Tuyển](https://trello.com/c/pTBc4UCd) · TASK-02 | [Tổng quan lớp học](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/teacher-dashboard.html) | [Thiết kế và chấm bài](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/teacher-exercise-build.html?tab=grading) | Tô Thế Lộc |
| [Tô Thế Lộc](https://trello.com/c/0fTzmKsV) · TASK-03 | [Tổng quan hệ thống](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/admin-dashboard.html) | [Quản lý người dùng](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/admin-user.html?status=pending) | Hà Quốc Khánh |

Sáu trang thuộc [danh sách màn hình bắt buộc](screen-list.md). Mỗi người giữ trang đã chuẩn bị và thêm một trang trong [phạm vi được giao](team-assignment.md). Các mã TASK dẫn về công việc kỹ thuật liên quan. Việc phân công thuyết trình không xác định tác giả toàn bộ mã nguồn.

## Chia thời gian: 7 phút 15 giây, dự phòng 45 giây

| Mốc | Hình ảnh và lời giải thích |
|---|---|
| 0:00–0:45 | Có mặt, nói họ tên, mã SV, nhóm BTL-16, hai trang phụ trách và bài toán cần giải quyết. Chỉ phần HTML, CSS dùng cho cả hai trang. |
| 0:45–3:35 | Trang 1: dữ liệu đầu vào, cách dựng giao diện, một thao tác làm thay đổi kết quả. |
| 3:35–6:35 | Trang 2: chỉ hàm xử lý chính, theo một thao tác từ sự kiện tới kết quả trên màn hình. |
| 6:35–7:15 | Đối chiếu kết quả, giải thích một quyết định kỹ thuật, nêu phần tự làm, tự thử và [phần AI hỗ trợ](ai-usage-report.md). |

Chuẩn bị trước các tệp và tab trình duyệt. Trong HTML, `data-page` định danh trang và `#pageRoot` là nơi hiển thị nội dung. [Hàm `boot()`](../js/app.js#L34-L95) khởi tạo API mô phỏng, kiểm tra vai trò với trang yêu cầu đăng nhập rồi gọi hàm đã đăng ký cho trang. [CSS responsive](../css/responsive.css#L27-L39) đưa các bố cục hai cột `.law-layout`, `.tree-layout` và `.dash-grid` về một cột ở chiều rộng từ 1.100 px trở xuống. Các mốc dòng dưới đây đối chiếu với bản `07a4ff5`.

## Khánh · Khách học thử

Mở hai tab trong cửa sổ riêng tư mới, giữ vai trò khách. Hai trang có cùng khung HTML. Có thể mở đầu bằng câu hỏi: **Vì sao tải lại trang vẫn chọn đúng ngành luật, còn lịch sử làm cây mẫu lại mất?**

1. **Sơ đồ.** [HTML](../visitor-law-overview.html#L18-L28) nạp `law-overview.js`. [Đọc dữ liệu](../js/law-overview.js#L92-L101) bằng `lawBranches.list()`, bỏ mục ngừng hoạt động và đọc `?node=`. [Hàm `layout` và `renderSVG`](../js/law-overview.js#L9-L68) đặt tọa độ rồi vẽ 12 nút và 11 đường nối. Chọn **Luật Dân sự** bằng chuột hoặc Enter. Chỉ [hàm `select`](../js/law-overview.js#L145-L169): cập nhật hình, phần chi tiết và địa chỉ bằng `history.replaceState`. Tải lại: `?node=luat-dan-su` giúp trang chọn lại đúng nút.
2. **Cây mẫu.** [Khung trang](../visitor-tree-preview.html#L18-L28) nạp `decision-tree.js`. [Trang khách](../js/decision-tree.js#L192-L246) lấy cây mẫu đã xuất bản và gắn bộ xử lý vào `#previewTreeStage`. [Hàm `handleClick`](../js/decision-tree.js#L129-L175) ghi lựa chọn, khóa đáp án để hiện giải thích rồi chuyển theo `nextId` khi bấm tiếp. Thử **A → Tiếp tục → B → Xem kết luận**. Chỉ lịch sử hai bước, căn cứ pháp lý và kết luận “Bên bán có trách nhiệm với Bên mua”.
3. **Chốt ý:** sơ đồ đọc lại lựa chọn từ URL. Cây mẫu giữ `state.history` trong bộ nhớ và chỉ gọi `saveAttempt` khi có người dùng đăng nhập cùng các điều kiện lưu khác. Với khách, tải lại sẽ bắt đầu lượt mới. [Minh chứng thử bằng bàn phím](evidence/task-04/README.md).

## Tuyển · Từ tổng quan lớp đến bài chờ chấm

Ở [Đăng nhập](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/login.html), chọn tài khoản minh họa **Giảng viên** rồi bấm **Đăng nhập** trước khi quay.

1. **Tổng quan lớp.** [Khối `teacher-dashboard`](../js/teacher.js#L65-L162) dùng `Promise.all` lấy thống kê và hoạt động. Chỉ số bài chờ chấm, tiến độ chương và biểu đồ phân bố điểm. Bấm **Vào trang chấm bài** và giải thích `?tab=grading` mở đúng thẻ.
2. **Thiết kế và chấm bài.** Giới thiệu hai thẻ, tập trung vào **Chấm bài & phản hồi**. Chỉ [mẫu HTML của bộ lọc hạn nộp](../teacher-exercise-build.html#L42-L51) và [sự kiện `change`, `filteredSubs`, `renderSubList`](../js/teacher.js#L1316-L1399). Lọc theo `late`, trạng thái và từ khóa. Trên dữ liệu mẫu ban đầu, **Nộp muộn** cho danh sách rỗng. Bấm **Xóa bộ lọc**, chọn **Chờ chấm** và **Đúng hạn** để thấy 7 bài trong 12 bài nộp.
3. **Chốt ý:** mở một bài mẫu, chỉ [điều kiện kiểm tra](../js/teacher.js#L1448-L1485) điểm từ 0 đến `maxScore` và nhận xét ít nhất 10 ký tự. Giải thích cách cập nhật danh sách sau khi lưu. Số lượng có thể thay đổi theo dữ liệu cục bộ. [Minh chứng có bài nộp muộn](evidence/task-02/README.md).

## Lộc · Từ tổng quan hệ thống đến duyệt tài khoản

Dùng cửa sổ riêng tư mới và tài khoản minh họa **Quản trị viên** trên [Đăng nhập](https://quockhanhhaagain-oss.github.io/cse122-BTL-16_CaseLaw/login.html). Chỉ thao tác với dữ liệu mẫu của CaseLaw.

1. **Tổng quan hệ thống.** [Khối `admin-dashboard`](../js/admin.js#L58-L198) lấy dữ liệu bằng `refresh()` và dựng các thẻ thống kê, biểu đồ vòng, danh sách chờ duyệt. Bấm **Xem tài khoản chờ duyệt**. Chỉ cách `?status=pending` truyền bộ lọc sang trang tiếp theo.
2. **Quản lý người dùng.** [Khối lọc và sắp xếp](../js/admin.js#L203-L251) đọc trạng thái từ URL, lọc danh sách và sắp xếp trên bản sao bằng `localeCompare(..., 'vi')`. Chuyển **Tên A–Z** rồi **Tên Z–A** để thấy thứ tự thay đổi. Chỉ [sự kiện đổi bộ lọc](../js/admin.js#L483-L491) gọi `renderTable()`.
3. **Chốt ý:** duyệt một tài khoản mẫu. [Hàm `setStatusAction`](../js/admin.js#L385-L416) đổi trạng thái rồi gọi `reloadUsers()`. Với dữ liệu ban đầu, số tài khoản chờ giảm từ 2 xuống 1 và vẫn là 1 khi tải lại. Đổi thứ tự chỉ tác động cách hiển thị; duyệt tài khoản thay đổi dữ liệu trong trình duyệt.

## Kiểm tra trước khi nộp

- [ ] Tự xem bản xuất cuối: **dưới 8:00** tính cả mở đầu và kết thúc, thấy rõ mặt, nghe rõ tiếng, đọc được mã, có cả hai trang và kết quả chạy thử. Che thông báo cá nhân và thông tin đăng nhập.
- [ ] Nhờ người xem chéo trong bảng kiểm tra. Tải video thật lên nơi giảng viên có thể xem và thử liên kết trong cửa sổ riêng tư. Lưu minh chứng nội bộ; tránh công khai video cá nhân trên bảng Trello hoặc kho GitHub.
- [ ] Kiểm tra lại [biểu mẫu cá nhân](https://vietcodedi.id.vn/student/projects/46). Nếu vẫn chỉ có một ô URL, hỏi giảng viên xem có thể đặt URL thứ hai ở phần ghi chú hay cần nộp theo cách khác. Chỉ tự xác nhận khi nội dung video thực sự đáp ứng cam kết trên biểu mẫu.
- [ ] Cập nhật [bảng theo dõi](phase2-checklist.md) và thẻ Trello của mình sau khi tự nộp và kiểm tra trạng thái. Ngày 02/01/2027, VietCodeDi đã có liên kết demo nhóm; cả ba cá nhân còn ở trạng thái **Chưa khai báo**.
