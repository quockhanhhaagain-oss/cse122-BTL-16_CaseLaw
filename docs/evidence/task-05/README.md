# TASK-05 · Kiểm tra soạn chương và tình huống hợp đồng

Ngày 30/12/2026 · Màn hình 10 và 11 (`teacher-case-manage.html`, `teacher-topic-manage.html`) · Nhánh dự kiến `feature/task-05-teacher-content` → PR vào `dev` · Dữ liệu demo cục bộ.

## Luồng dữ liệu đối chiếu (`js/teacher.js` → `js/api.js`)

- **Chương lý thuyết (`teacher-topic-manage`):** `openTopicModal()` kiểm tra tên (>= 5 ký tự), thời lượng (1–12 giờ), tóm tắt (>= 10), nội dung (>= 40), mục tiêu và ý chính (>= 1 dòng), gọi `api.topics.create()` / `api.topics.update()`. Khi xóa, `api.topics.delete()` kiểm tra `topics._refs(id)` (tình huống, bài tập, trắc nghiệm, cây quyết định) và tiến độ `state.progress`; nếu đang được tham chiếu sẽ ném `ApiError(..., 'IN_USE')` để giao diện đề xuất chuyển sang **Lưu trữ**.
- **Tình huống hợp đồng (`teacher-case-manage`):** `openCaseModal()` kiểm tra thông tin hợp đồng, liên kết `topicId` / `branchId`, và từng điều khoản (`title`, `text >= 10`, trách nhiệm pháp lý bắt buộc khi `suggested.violated === true`), gọi `api.cases.create()` / `api.cases.update()` (`validateCasePayload` + `normalizeClause` bảo toàn `clause.id` khi cập nhật).

## Cách kiểm tra và kết quả

Kiểm thử trình duyệt trực tiếp trên máy chủ HTTP tĩnh cục bộ tại `1440 × 900` và `390 × 844`:

| Bước thử | Kết quả quan sát được (desktop & 390px) |
|---|---|
| `teacher-topic-manage.html`: mở **Tạo chương mới**, bấm lưu khi bỏ trống trường bắt buộc | Hiện 5 lỗi theo trường (`.field.has-error`) và hộp cảnh báo `.form-error-box`, không ghi bản ghi mới. |
| Tạo chương mới ở trạng thái **Bản nháp**, đổi sang **Đã xuất bản**, tải lại trang | Lưu thành công vào `caselaw.db.v1`, sau tải lại giữ nguyên trạng thái **Đã xuất bản** (`8 / 8 chương`). |
| Thử xóa Chương 1 đang được tham chiếu | `api.topics.delete()` trả mã `IN_USE`, hộp thoại **Không thể xóa — chuyển sang Lưu trữ?** hiện ra; chọn **Giữ nguyên** thì Chương 1 được bảo toàn. |
| `teacher-case-manage.html`: mở **Tạo tình huống mới**, bỏ trống trường bắt buộc | Hiện 7 lỗi theo trường và hộp cảnh báo, không ghi bản ghi mới. |
| Tạo tình huống hợp đồng mới gắn với chương vừa tạo, chọn 1 điều khoản có vi phạm, lưu nháp | Lưu thành công ở trạng thái **Bản nháp** (`5 / 5 tình huống`). |
| Chỉnh sửa điều khoản 1, lưu thay đổi, chuyển **Đã xuất bản**, tải lại trang | Nội dung điều khoản đã sửa và trạng thái **Đã xuất bản** được giữ nguyên (đối chiếu qua nút Xem trước). |
| Quay lại `teacher-topic-manage.html`, thử xóa chương vừa tạo (nay đã có tình huống gắn vào) | Bị chặn xóa đúng ràng buộc `IN_USE` (“Không thể xóa chương đang được sử dụng bởi tình huống hợp đồng”). |

Không phát hiện tràn ngang ở `1440px` và `390px`, không có ngoại lệ JavaScript. Không cần sửa mã nghiệp vụ trên `teacher-topic-manage` và `teacher-case-manage` vì ràng buộc dữ liệu hoạt động đúng yêu cầu.

[Ảnh tình huống desktop 1440px](case-manage-1440.png) · [Ảnh chương lý thuyết 390px](topic-manage-390.png)

AI hỗ trợ rà soát mã, kiểm thử và ghi tài liệu; xem [báo cáo sử dụng AI](../../ai-usage-report.md).
