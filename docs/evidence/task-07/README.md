# TASK-07 · Cây quyết định và hợp đồng

Ngày 29/12/2026 · Màn hình 05 và 06 · Dữ liệu mẫu lưu trong trình duyệt.

## Thay đổi

- Mở lại một lượt cây đã lưu bằng `student-decision-tree.html?tree=…&attempt=…`, hoặc bấm **Xem lại kết luận** trong lịch sử. Trang khôi phục thẳng nút kết luận, phần giải thích, căn cứ pháp lý và các bước đã chọn; không gọi lại thao tác lưu.
- **Làm lại** hoặc đổi cây sẽ bỏ tham số `attempt`, tránh mở nhầm kết luận của cây khác.
- Trang hợp đồng vẫn cho xem lại năm điều khoản, lời giải mẫu và khoá biểu mẫu sau khi hoàn tất.

## Cách kiểm tra và kết quả

Playwright điều khiển Brave ở 320 × 844, 390 × 844 và 1440 × 1024. Hàm `student_case()` trong `tools/test_browser.py` dùng một phiên sinh viên riêng để dữ liệu bài trước không làm sai lệch phép đối chiếu.

1. Vào cây `dt-1`, lần lượt chọn phương án theo chỉ số `[1, 1, 2, 1]`, đọc phản hồi sau từng câu. Kết luận là “Bên bán phải chịu phạt vi phạm và bồi thường thiệt hại”. Bản ghi `treeAttempts` của sinh viên tăng lên đúng 1 lượt.
2. Tải lại trang. Kết luận, giải thích và danh sách **Căn cứ pháp lý** khớp `db.json`; số lượt cây, phân tích hợp đồng và nhật ký hoạt động liên quan không đổi. Ảnh chụp sau khi tải lại: [desktop](tree-1440.jpg) · [điện thoại](tree-390.jpg).
3. Bấm **Làm lại**: quay về câu hỏi đầu và URL không còn `attempt`. Tải lại vẫn ở câu hỏi; mở **Xem lại kết luận** từ lịch sử thì kết luận hiện lại mà không thêm bản ghi. Mở `?tree=dt-2&attempt=…` bằng mã lượt của `dt-1` cho ra câu hỏi đầu của `dt-2`, không hiện nhầm kết luận.
4. Từ kết luận, mở **Phân tích hợp đồng chi tiết** (`case=1`). Bài mẫu bắt đầu với 2/5 điều khoản đã lưu. Lưu điều khoản 3 (có vi phạm, chọn “Phạt vi phạm 5%”), điều khoản 4 (có vi phạm, chọn “Bồi thường thiệt hại”) và điều khoản 5 (không vi phạm). Bấm hoàn tất: điểm 100/100, `caseAnalyses` có đúng một bản ghi với điểm 100, `treeAttempts` giữ nguyên.
5. Tải lại trang kết quả: điểm vẫn 100, kết luận mẫu của giảng viên trùng `sampleConclusion`, mỗi điều khoản hiện đúng `suggested.explanation` trong `db.json`. Bấm **Xem lại hợp đồng**, biểu mẫu bị khoá; bấm **Xem kết quả** trở lại điểm 100. Các bản ghi và nhật ký không đổi. Ảnh: [desktop](contract-1440.jpg) · [điện thoại](contract-390.jpg).

Các phép kiểm tra đều đạt ở ba độ rộng, không có ngoại lệ JavaScript; ảnh chụp màn hình kết luận và đối chiếu hợp đồng không bị tràn ngang. Đây là kiểm thử trên dữ liệu mẫu trong `localStorage`, không phải máy chủ nhiều người dùng. Nội dung pháp lý chỉ để học tập và vẫn cần đối chiếu văn bản chính thức.

Chạy lại: `python tools/test_browser.py --width 390` (có thể đổi `--width` và `--browser`).

## Phạm vi và tích hợp

- Không chứng minh mọi cây hay mọi cách trả lời sai; kiểm tra tập trung vào một nhánh thành công của `dt-1`, mở lại kết luận đã lưu và một tình huống hợp đồng.
- Trước khi hợp nhất, đã thử gộp nội dung TASK-04, TASK-01 và TASK-07 trong một thư mục tạm rồi chạy toàn bộ `tools/test_browser.py`: 24 mục đạt ở mỗi độ rộng 320, 390 và 1440 px; `check_project.py` và `sync_seed.py --check` đạt. Đây là kiểm tra trước hợp nhất, không phải bằng chứng các PR đã được duyệt hoặc đã lên `main`.
- AI hỗ trợ đọc mã, sửa mã, viết kịch bản, chạy kiểm thử và ghi tài liệu; xem [báo cáo sử dụng AI](../../ai-usage-report.md).
