# Đề cương dự án — CaseLaw (BTL-16)

**Học phần:** CSE122 — Thiết kế và lập trình web  
**Lớp:** 67ANM1 · **Nhóm:** CaseLaw  
**Thành viên:** Hà Quốc Khánh (2551271166), Lê Đình Tuyển (2551271235), Tô Thế Lộc (2551271175)  
**Phiên bản:** 1.0 — tháng 12/2026

## 1. Đặt vấn đề

Sinh viên năm đầu học môn Luật thường gặp khó khăn khi chuyển từ việc **ghi nhớ điều luật** sang **vận dụng vào tình huống thực tế**. Các tài liệu truyền thống trình bày điều luật theo trình tự văn bản, ít tương tác, khó kiểm tra ngay mức độ hiểu bài và khó cho giảng viên theo dõi tiến độ từng sinh viên.

CaseLaw được xây dựng như một công cụ bổ trợ giảng dạy: biến nội dung pháp lý thành các **tình huống hợp đồng** gần gũi (giao hàng trễ, mua xe bị lừa dối, chậm thanh toán, bàn giao sai nghiệm thu) và tổ chức việc học quanh bốn phương pháp trực quan:

1. **Cây quyết định** — mô phỏng quá trình lập luận từng bước.
2. **Phân tích hợp đồng theo điều khoản** — rèn kỹ năng bóc tách điều khoản, xác định bên vi phạm và trách nhiệm pháp lý.
3. **Trắc nghiệm có giải thích tức thời** — kiểm tra kiến thức và sửa hiểu sai ngay sau mỗi câu.
4. **Sơ đồ hệ thống pháp luật** — giúp định vị ngành luật và điều luật liên quan.

## 2. Mục tiêu

- **Mục tiêu người dùng:** sinh viên hiểu bài qua tương tác, nhận phản hồi ngay, theo dõi được tiến độ của mình; giảng viên soạn nội dung, giao bài, chấm bài và nắm được mức độ hiểu của lớp; quản trị viên vận hành hệ thống ổn định.
- **Mục tiêu kỹ thuật:** xây dựng website tĩnh hoàn chỉnh bằng HTML5/CSS3/JavaScript thuần, không phụ thuộc backend, chạy được khi mở trực tiếp hoặc qua HTTP server; giao diện responsive, hỗ trợ sáng/tối, trợ năng cơ bản; dữ liệu mẫu nhất quán và có kiểm thử tự động.
- **Mục tiêu học tập:** vận dụng kiến thức HTML ngữ nghĩa, CSS (Flexbox, Grid, biến CSS, responsive, hiệu ứng), JavaScript (DOM, sự kiện, module, `localStorage`, `fetch`, kiểm tra biểu mẫu, xử lý bất đồng bộ) vào một sản phẩm hoàn chỉnh.

## 3. Đối tượng sử dụng & phân quyền

| Vai trò | Nhu cầu | Quyền hạn chính |
| --- | --- | --- |
| Khách | Tìm hiểu sản phẩm trước khi đăng ký | Xem trang chủ, dùng thử cây quyết định mẫu, xem sơ đồ pháp luật; đăng ký/đăng nhập |
| Sinh viên | Học lý thuyết, luyện tình huống, nộp bài, xem điểm | Học chương, chơi cây quyết định, phân tích hợp đồng, làm bài tập, làm trắc nghiệm, xem thông báo/hồ sơ/cài đặt |
| Giảng viên | Tổ chức nội dung, đánh giá sinh viên | CRUD chương, tình huống, bài tập; chấm/trả bài; xem phân tích lớp; xuất CSV |
| Quản trị viên | Vận hành hệ thống | Quản lý người dùng, duyệt tài khoản, cấu hình chung, quản lý kho điều luật, sao lưu/khôi phục |

## 4. Phạm vi

**Trong phạm vi (Phase 1 — đã hoàn thành):**

- 24 trang HTML tĩnh: 16 màn hình bắt buộc + 8 màn hình dùng chung.
- Bốn phương pháp học trực quan; đầy đủ luồng nghiệp vụ cho ba vai trò.
- CRUD cho chương, tình huống, bài tập, điều luật; quản lý người dùng; chấm bài; cấu hình.
- Trạng thái giao diện: tải, rỗng, thành công, lỗi, vô hiệu, khoá, chờ duyệt, bị từ chối, đã hoàn thành, đã lưu trữ/đóng.
- Xác thực mô phỏng bằng `LocalStorage`; dữ liệu mẫu `db.json` + dự phòng `js/seed-fallback.js`.
- Kiểm thử tự động Playwright trong quá trình phát triển.

**Ngoài phạm vi (Phase 2 — nhóm tự thực hiện sau, chưa triển khai trong đợt này):**

- Quay video OBS thuyết minh từng màn hình.
- Thiết kế mockup Canva/Figma chính thức và bộ slide thuyết trình.
- Bảng phân công minh chứng thực tế, commit do từng thành viên thực hiện, biên bản họp.
- Backend/CSDL thật, đăng nhập bảo mật, gửi email thật.

Chi tiết checklist Phase 2: [`phase2-checklist.md`](phase2-checklist.md).

## 5. Kiến trúc hệ thống

```
Trình duyệt
 ├─ 24 trang HTML (khung #pageRoot, metadata data-auth)
 ├─ css/  style.css  →  components.css  →  responsive.css
 └─ js/   app.js  →  api.js  →  localStorage (caselaw.db.v1)
          ui.js, theme.js
          public.js / law-overview.js / decision-tree.js
          account.js / student.js / contract-case.js / quiz.js
          teacher.js / admin.js
Dữ liệu: db.json  (hoặc js/seed-fallback.js khi file://)
```

- **Không có bước build.** Mỗi trang HTML nạp CSS và các script theo thứ tự cố định; `app.js` đọc `data-page`, `data-auth`, gọi `CL.registerPage`.
- **Lớp API mô phỏng (`api.js`):** một đối tượng trạng thái duy nhất nạp từ `db.json`, ghi lại vào `localStorage` sau mỗi thao tác; cung cấp các nhóm hàm `auth`, `users`, `topics`, `cases`, `exercises`, `submissions`, `quizzes`, `trees`, `analyses`, `progress`, `notifications`, `rules`, `settings`, `system`. Các thao tác trả về Promise, mô phỏng độ trễ ngắn để thấy trạng thái tải.
- **Quy tắc toàn vẹn dữ liệu:** không xoá chương còn tình huống/bài tập; không xoá tình huống đã có phân tích; không xoá bài tập đã có bài nộp (chuyển đóng/lưu trữ); không xoá điều luật đang được chương/bài tập/trắc nghiệm tham chiếu; không xoá/hạ quyền quản trị viên cuối cùng hoặc tự khoá mình; không đổi điểm tối đa của bài tập đã có bài được chấm.
- **Tính điểm:** phân tích hợp đồng chấm theo điều khoản (40% xác định vi phạm, 30% bên chịu trách nhiệm, 30% hệ số Jaccard của tập trách nhiệm pháp lý); trắc nghiệm so khớp đáp án, đạt nếu điểm ≥ `settings.passScore`; bài tự luận do giảng viên chấm trong `[0, maxScore]`. Điểm bài tập được quy đổi về thang 10 khi tổng hợp phân tích lớp.

## 6. Thiết kế dữ liệu mẫu

| Bảng | Số lượng mẫu | Ghi chú |
| --- | --- | --- |
| `users` | 12 | 1 quản trị, 2 giảng viên, 9 sinh viên (2 chờ duyệt, 1 bị khoá) |
| `courses` | 1 | Pháp luật đại cương (LAW101), lớp CSE122-67ANM01 |
| `topics` | 7 | 6 xuất bản, 1 nháp; gắn điều luật liên quan |
| `lawBranches` | 12 | Cây hệ thống pháp luật Việt Nam |
| `rules` | 24 | 18 điều/khoản BLDS 2015 và 6 điều Luật Thương mại 2005 (Điều 300, 301, 302, 306, 307, 294) |
| `cases` | 4 | 3 xuất bản, 1 nháp; mỗi tình huống có nhiều điều khoản và đáp án gợi ý |
| `decisionTrees` | 4 | 1 cây xem trước cho khách + 3 cây sinh viên (12 nút/kết luận) |
| `exercises` | 4 | 2 xuất bản, 1 đã đóng, 1 nháp; kèm yêu cầu và rubric |
| `quizzes` | 3 | Mỗi bộ 5 câu tình huống, có giải thích và căn cứ |
| `submissions`, `quizAttempts`, `progress`, `caseAnalyses`, `notifications`, `activityLog` | 14 / 20 / 36 / 10 / 8 / 12 | Dữ liệu minh hoạ trạng thái đã chấm, chờ chấm, đã trả, đang làm, chưa đọc |

Ghi chú pháp lý: nội dung điều luật được tóm tắt phục vụ học tập. Trong quá trình rà soát đã đối chiếu và chỉnh các dẫn chiếu trọng tâm: giao dịch vô hiệu do bị lừa dối/đe dọa/cưỡng ép → **Điều 127** BLDS 2015 (không phải Điều 124); dấu hiệu bất khả kháng → **khoản 1 Điều 156**; chậm thanh toán tiền hàng trong quan hệ thương mại → **Điều 306** Luật Thương mại 2005 (không phải khoản 1 Điều 357 cho tiền hàng); quan hệ phạt vi phạm và bồi thường trong thương mại → **Điều 307** Luật Thương mại 2005; miễn trách nhiệm → **Điều 294** Luật Thương mại 2005; lãi suất thỏa thuận → **khoản 1 Điều 468** BLDS 2015; thời hiệu → **Điều 132** BLDS 2015. Nhóm vẫn cần đối chiếu văn bản gốc trước khi dùng chính thức.

## 7. Thiết kế giao diện

- **Phong cách:** học thuật — pháp lý hiện đại; nền kem/giấy (`#f4f1ea`), mực xanh than (`#142033`), xanh navy (`#16324f`) làm màu thương hiệu, vàng đồng (`#b8842a`) làm điểm nhấn.
- **Chữ:** `Be Vietnam Pro` cho giao diện, `Lora` cho tiêu đề trang trọng; có font dự phòng hệ thống.
- **Bố cục:** sidebar cố định 272px + topbar 68px cho khu vực sau đăng nhập; nội dung dạng lưới thẻ; trang công khai dùng header trong suốt trên hero và footer 4 cột.
- **Thành phần dùng chung:** nút (chính, phụ, nguy hiểm, ma), thẻ, badge trạng thái, bảng, form + lỗi theo trường, modal, hộp thoại xác nhận, toast, biểu đồ cột HTML/SVG, vòng tiến độ SVG, tab, bộ lọc, phân trang tải thêm.
- **Responsive:** 7 breakpoint (1240, 1100, 1024, 900, 720, 560, 390px); sidebar chuyển thành ngăn kéo có lớp phủ và `inert` cho nội dung phía sau ở ≤1024px; đã kiểm tra không tràn ngang ở 320px và 390px.
- **Sáng/tối:** biến CSS trên `:root` và `[data-theme="dark"]`, lưu theo tuỳ chọn người dùng hoặc hệ điều hành.
- **Trợ năng:** HTML ngữ nghĩa, nhãn `aria-*`, vùng `role` cho thông báo, điều khiển bàn phím cho sơ đồ/cây/menu, modal giữ focus, nút có `aria-label`, tương phản màu đạt mức đọc.

Chi tiết token và thành phần: [`../design/design-notes.md`](../design/design-notes.md).

## 8. Kế hoạch kiểm thử

- Kiểm tra tĩnh cấu trúc 24 trang, tài nguyên, ID, `data-auth`, liên kết và toàn vẹn dữ liệu (`tools/check_project.py`).
- Đồng bộ `db.json` ↔ `js/seed-fallback.js` (`tools/sync_seed.py --check`).
- Smoke test 31 lượt trang theo vai trò, kiểm tra lỗi console và tràn ngang.
- Bộ Playwright theo chức năng: công khai, tài khoản (64), sinh viên (116), giảng viên (125), quản trị (76); kiểm tra bố cục desktop/mobile/dark/dialog/`file://` (185).
- Kết quả chi tiết: [`testing-report.md`](testing-report.md).

## 9. Hạn chế & hướng phát triển

- Dữ liệu chỉ lưu trên trình duyệt hiện tại; không đồng bộ giữa thiết bị và không phù hợp cho nhiều người dùng thật cùng lúc.
- Xác thực mô phỏng, mật khẩu lưu trong dữ liệu mẫu — chỉ dùng cho học tập.
- Chưa gửi email thật, chưa có tệp đính kèm bài nộp, chưa có ngân hàng câu hỏi nâng cao.
- Hướng phát triển: thay lớp `api.js` bằng REST API + CSDL thật, phân quyền phía máy chủ, lưu tệp, xuất báo cáo PDF/Excel, đồng bộ tiến độ, bổ sung thêm tình huống pháp lý.

## 10. Kế hoạch thực hiện & liêm chính học thuật

- Phase 1 (đã xong): hoàn thiện website, kiểm thử, tài liệu, đẩy mã nguồn lên GitHub.
- Phase 2 (nhóm tự thực hiện, chưa làm trong đợt này): phân công minh chứng, mockup Canva/Figma, slide thuyết trình, quay video OBS cho từng màn hình được duyệt.
- Việc sử dụng AI được khai báo trong [`ai-usage-report.md`](ai-usage-report.md); sản phẩm cuối cùng phải do nhóm hiểu, kiểm chứng và tự trình bày.
