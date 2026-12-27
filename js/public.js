/* CaseLaw — Trang giới thiệu công khai & các trang lỗi */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;

  CL.registerPage('index', async function (ctx) {
    const { root, user, api, ui } = ctx;
    const [topics, cases, quizzes, rules, trees, analytics] = await Promise.all([
      api.topics.list({ status: 'published' }), api.cases.list({ status: 'published' }),
      api.quizzes.list(), api.rules.list({ status: 'active' }), api.trees.list({ publishedOnly: true }),
      api.analytics.teacher().catch(() => null)
    ]);
    const activeStudents = analytics && analytics.summary ? analytics.summary.activeStudents : 6;
    const homeLink = user ? ui.ROLE_HOME[user.role] : 'register.html';
    const homeLabel = user ? 'Vào không gian ' + ui.roleLabel(user.role).toLowerCase() : 'Bắt đầu học miễn phí';
    const homeIcon = user ? 'arrowRight' : 'userPlus';

    const methods = [
      {
        num: '01', icon: 'tree', title: 'Cây quyết định pháp lý', href: 'visitor-tree-preview.html', cta: 'Trải nghiệm cây mẫu',
        desc: 'Tư duy lập luận theo từng bước: mỗi câu hỏi tình huống có nhiều nhánh lựa chọn, giải thích ngay vì sao đúng/sai và dẫn tới kết luận kèm căn cứ pháp lý.',
        demo: '<strong>Ví dụ:</strong> Giao hàng trễ — Bên bán có phải chịu trách nhiệm?<div class="mini-flow"><span class="mini-node on">Xác định vi phạm</span>' + ui.icon('arrowRight') + '<span class="mini-node">Có bất khả kháng?</span>' + ui.icon('arrowRight') + '<span class="mini-node">Chế tài áp dụng</span></div>'
      },
      {
        num: '02', icon: 'contract', title: 'Phân tích hợp đồng theo điều khoản', href: 'login.html?next=' + encodeURIComponent('student-contract-case.html'), cta: 'Đăng nhập để phân tích',
        desc: 'Hợp đồng được trình bày dưới dạng từng điều khoản. Bạn bấm vào điều khoản, gắn nhãn vi phạm, xác định bên vi phạm, chọn trách nhiệm pháp lý và theo dõi sơ đồ nhân quả dẫn tới kết luận.',
        demo: '<strong>Ví dụ:</strong> Điều 1 — Thời hạn giao hàng<div class="mini-flow"><span class="mini-node on">Điều khoản</span>' + ui.icon('arrowRight') + '<span class="mini-node">Bên bán vi phạm</span>' + ui.icon('arrowRight') + '<span class="mini-node">Phạt + bồi thường</span></div>'
      },
      {
        num: '03', icon: 'quiz', title: 'Trắc nghiệm tình huống có giải thích tức thời', href: 'login.html?next=' + encodeURIComponent('student-quiz.html'), cta: 'Đăng nhập để luyện tập',
        desc: 'Mỗi câu hỏi là một tình huống pháp lý thực tế. Sau khi chọn đáp án, bạn nhận ngay lời giải thích căn cứ theo điều luật — không phải chờ đến cuối bài mới biết mình sai ở đâu.',
        demo: '<strong>Ví dụ:</strong> Người 17 tuổi tự bán xe máy 40 triệu<div class="mini-flow"><span class="mini-node on">Chọn đáp án</span>' + ui.icon('arrowRight') + '<span class="mini-node">Giải thích ngay</span>' + ui.icon('arrowRight') + '<span class="mini-node">Điều 125 BLDS</span></div>'
      },
      {
        num: '04', icon: 'layers', title: 'Sơ đồ hệ thống pháp luật tương tác', href: 'visitor-law-overview.html', cta: 'Khám phá sơ đồ',
        desc: 'Sơ đồ SVG tương tác phân loại Luật công và Luật tư, đi vào từng ngành luật cụ thể. Nhấn vào mỗi nhánh để xem mô tả, nguồn văn bản và ví dụ thực tế.',
        demo: '<strong>Ví dụ:</strong> Hệ thống pháp luật Việt Nam<div class="mini-flow"><span class="mini-node on">Luật công</span><span class="mini-node">Hành chính · Hình sự</span>' + ui.icon('arrowRight') + '<span class="mini-node">Luật tư</span><span class="mini-node">Dân sự · Thương mại</span></div>'
      }
    ];

    root.innerHTML =
      '<section class="hero"><div class="container hero-grid">' +
        '<div class="hero-copy">' +
          '<span class="eyebrow">CSE122 · BTL-16 · CaseLaw</span>' +
          '<h1>Học luật bằng <em>tư duy</em><br>qua từng tình huống.</h1>' +
          '<p>Khi bên bán giao hàng trễ, bên mua có thể yêu cầu gì? Hãy thử chọn hướng giải quyết, xem điều khoản liên quan và đối chiếu lập luận của bạn với căn cứ pháp lý.</p>' +
          '<div class="hero-actions"><a class="btn btn-primary btn-lg" href="' + homeLink + '">' + ui.icon(homeIcon) + homeLabel + '</a>' +
          (user ? '<a class="btn btn-outline-light btn-lg" href="visitor-tree-preview.html">' + ui.icon('tree') + 'Cây quyết định mẫu</a>' : '<a class="btn btn-outline-light btn-lg" href="login.html">' + ui.icon('logIn') + 'Đăng nhập</a>') + '</div>' +
          '<div class="hero-trust"><span>' + ui.icon('checkCircle') + 'Lộ trình học tập rõ ràng</span><span>' + ui.icon('checkCircle') + 'Phản hồi tức thời</span><span>' + ui.icon('checkCircle') + 'Dữ liệu học tập cá nhân hóa</span></div>' +
        '</div>' +
        '<div class="hero-visual" aria-label="Minh họa cây quyết định pháp lý">' +
          '<div class="hero-doc">' +
            '<div class="hero-doc-top"><span>' + ui.icon('tree') + 'Cây quyết định · Tình huống giao hàng trễ</span><em>Bước 2 / 4</em></div>' +
            '<h3>Bên bán cho rằng thiếu nguyên liệu do giá tăng là bất khả kháng. Lập luận này có phù hợp không?</h3>' +
            '<div class="hero-opts">' +
              '<div class="hero-opt"><b>A</b>Có — giá tăng là sự kiện ngoài ý muốn của Bên bán.</div>' +
              '<div class="hero-opt is-right"><b>B</b>Không — thiếu nguyên liệu do giá tăng không đáp ứng đủ ba dấu hiệu của bất khả kháng.</div>' +
              '<div class="hero-opt"><b>C</b>Có — miễn là Bên bán đã thông báo cho Bên mua.</div>' +
            '</div>' +
            '<div class="hero-explain">' + ui.icon('scale') + '<span><strong>Giải thích ngay:</strong> Giá tăng thông thường chưa đủ để chứng minh sự kiện bất khả kháng. Xem khoản 1 Điều 156 và khoản 2 Điều 351 BLDS 2015.</span></div>' +
          '</div>' +
          '<div class="hero-float"><span class="hf-ico">' + ui.icon('scale') + '</span><div><strong>Kết luận có căn cứ</strong><span>Điều 351, 418, 419 BLDS 2015</span></div></div>' +
          '<div class="hero-float top"><span class="hf-ico">' + ui.icon('checkCircle') + '</span><div><strong>Phản hồi tức thời</strong><span>Hiểu sai ở đâu, sửa ngay ở đó</span></div></div>' +
        '</div>' +
      '</div></section>' +
      '<section class="stats-strip"><div class="container stats-strip-inner">' +
        '<div class="strip-stat"><span class="card-icon gold sm">' + ui.icon('book') + '</span><div><strong>' + topics.length + '</strong><span>chương lý thuyết có lộ trình</span></div></div>' +
        '<div class="strip-stat"><span class="card-icon sm">' + ui.icon('briefcase') + '</span><div><strong>' + cases.length + '</strong><span>tình huống hợp đồng thực tế</span></div></div>' +
        '<div class="strip-stat"><span class="card-icon green sm">' + ui.icon('quiz') + '</span><div><strong>' + quizzes.reduce((sum, quiz) => sum + quiz.questions.length, 0) + '</strong><span>câu trắc nghiệm tình huống</span></div></div>' +
        '<div class="strip-stat"><span class="card-icon red sm">' + ui.icon('scale') + '</span><div><strong>' + rules.length + '</strong><span>điều luật dẫn chiếu trong kho</span></div></div>' +
      '</div></section>' +

      '<section class="landing-section" id="phuong-phap"><div class="container">' +
        '<div class="landing-head"><span class="eyebrow">Bốn phương pháp học trực quan</span><h2>Mỗi khái niệm pháp lý đều có một cách để “nhìn thấy”</h2><p>CaseLaw không thay thế giáo trình — CaseLaw tổ chức lại việc học để bạn chủ động suy luận, tự phát hiện lỗi sai và ghi nhớ căn cứ pháp lý theo ngữ cảnh.</p></div>' +
        '<div class="method-grid">' + methods.map((m) => '<article class="method-card"><span class="method-num">' + m.num + '</span><div class="method-icon">' + ui.icon(m.icon) + '</div><h3>' + ui.esc(m.title) + '</h3><p>' + ui.esc(m.desc) + '</p><div class="method-demo">' + m.demo + '</div><a class="method-link" href="' + m.href + '">' + ui.esc(m.cta) + ui.icon('arrowRight') + '</a></article>').join('') + '</div>' +
      '</div></section>' +

      '<section class="landing-section alt"><div class="container">' +
        '<div class="landing-head center"><span class="eyebrow">Một nền tảng, ba vai trò</span><h2>Phục vụ trọn vẹn hoạt động dạy và học học phần</h2><p>Khách tham quan trải nghiệm trực quan trước khi đăng ký. Sinh viên học và luyện tập. Giảng viên thiết kế nội dung, chấm bài và theo dõi tiến độ. Quản trị viên vận hành hệ thống và kho văn bản.</p></div>' +
        '<div class="audience-grid">' +
          '<article class="audience-card"><span class="card-icon blue">' + ui.icon('cap') + '</span><h3>Sinh viên</h3><p>Học lý thuyết có lộ trình, luyện tư duy với cây quyết định, phân tích hợp đồng theo điều khoản và tự kiểm tra bằng trắc nghiệm.</p><ul><li>' + ui.icon('check') + 'Theo dõi tiến độ từng chương lý thuyết</li><li>' + ui.icon('check') + 'Lưu kết quả cây quyết định và bài phân tích hợp đồng</li><li>' + ui.icon('check') + 'Nộp bài tập tình huống, nhận điểm và nhận xét</li></ul><a class="btn btn-outline btn-sm" href="login.html?next=' + encodeURIComponent('student-dashboard.html') + '">' + ui.icon('logIn') + 'Vào học với tài khoản demo</a></article>' +
          '<article class="audience-card"><span class="card-icon gold">' + ui.icon('users') + '</span><h3>Giảng viên</h3><p>Quản lý nội dung học phần từ tình huống, chương lý thuyết đến bài tập; chấm điểm, gửi nhận xét và nắm bắt tiến độ cả lớp qua báo cáo trực quan.</p><ul><li>' + ui.icon('check') + 'Biên soạn tình huống hợp đồng kèm đáp án mẫu theo điều khoản</li><li>' + ui.icon('check') + 'Giao bài tập, chấm điểm, trả bài cần chỉnh sửa</li><li>' + ui.icon('check') + 'Phân tích phổ điểm, tiến độ chương và từng sinh viên</li></ul><a class="btn btn-outline btn-sm" href="login.html?next=' + encodeURIComponent('teacher-dashboard.html') + '">' + ui.icon('logIn') + 'Xem không gian giảng viên</a></article>' +
          '<article class="audience-card"><span class="card-icon red">' + ui.icon('shield') + '</span><h3>Quản trị viên</h3><p>Quản lý người dùng, phê duyệt tài khoản mới, cấu hình hệ thống và duy trì kho điều luật dẫn chiếu cho toàn bộ nội dung học tập.</p><ul><li>' + ui.icon('check') + 'Duyệt, khóa, mở khóa và phân quyền người dùng</li><li>' + ui.icon('check') + 'Bật/tắt đăng ký, phê duyệt và chế độ bảo trì</li><li>' + ui.icon('check') + 'Quản lý kho văn bản pháp luật, sao lưu dữ liệu</li></ul><a class="btn btn-outline btn-sm" href="login.html?next=' + encodeURIComponent('admin-dashboard.html') + '">' + ui.icon('logIn') + 'Xem không gian quản trị</a></article>' +
        '</div>' +
      '</div></section>' +

      '<section class="landing-section"><div class="container">' +
        '<div class="landing-head"><span class="eyebrow">Lộ trình học tập</span><h2>Từ hiểu lý thuyết đến vận dụng thành thạo</h2><p>Mỗi bước đều để lại dấu vết trong hồ sơ học tập, giúp bạn và giảng viên biết chính xác đang ở đâu.</p></div>' +
        '<div class="steps-grid">' +
          '<div class="step-card"><h3>Nắm lý thuyết theo chương</h3><p>Đọc nội dung tóm tắt, mục tiêu và ý chính từng chương; cập nhật tiến độ đọc để hệ thống ghi nhận.</p></div>' +
          '<div class="step-card"><h3>Luyện tư duy với cây quyết định</h3><p>Đi qua các câu hỏi tình huống, đọc giải thích pháp lý ngay khi lựa chọn và rút ra kết luận có căn cứ.</p></div>' +
          '<div class="step-card"><h3>Phân tích hợp đồng & làm trắc nghiệm</h3><p>Gắn nhãn vi phạm cho từng điều khoản, xác định trách nhiệm pháp lý; kiểm tra kiến thức bằng câu hỏi tình huống.</p></div>' +
          '<div class="step-card"><h3>Nộp bài tập và nhận phản hồi</h3><p>Hoàn thiện bài phân tích tình huống, nộp cho giảng viên chấm điểm và nhận xét để cải thiện lập luận.</p></div>' +
        '</div>' +
      '</div></section>' +

      '<section style="padding:0 0 76px"><div class="container"><div class="cta-band"><div><span class="eyebrow">Bắt đầu ngay hôm nay</span><h2>Sẵn sàng học Pháp luật đại cương theo cách trực quan?</h2><p>Đăng ký tài khoản sinh viên hoặc dùng ngay tài khoản minh họa để trải nghiệm đầy đủ 4 phương pháp học và toàn bộ quy trình nộp — chấm bài.</p></div><div class="cta-actions"><a class="btn btn-gold btn-lg" href="' + homeLink + '">' + ui.icon(homeIcon) + homeLabel + '</a><a class="btn btn-outline-light btn-lg" href="login.html">' + ui.icon('logIn') + 'Tài khoản minh họa</a></div></div>' +
        '<p class="text-xs text-muted text-center" style="margin-top:14px">CaseLaw là sản phẩm học tập mô phỏng phục vụ đồ án CSE122. Dữ liệu được lưu cục bộ trên trình duyệt của bạn.</p>' +
      '</div></section>';
  });

  CL.registerPage('403', async function (ctx) {
    const { root, api, ui } = ctx;
    const user = await api.auth.current();
    const from = ui.param('from') || '';
    root.innerHTML = '<section class="error-page"><div class="error-card">' +
      '<span class="error-code">403</span><span class="badge badge-red badge-lg">' + ui.icon('lock') + 'Không có quyền truy cập</span>' +
      '<h1>Bạn không có quyền xem trang này</h1>' +
      '<p>Trang <strong>' + ui.esc(from || 'được yêu cầu') + '</strong> chỉ dành cho vai trò khác trong hệ thống. CaseLaw phân tách rõ không gian học tập của sinh viên, giảng dạy của giảng viên và quản trị hệ thống.</p>' +
      (user ? '<div class="error-info">Bạn đang đăng nhập là <strong>' + ui.esc(user.name) + '</strong> · vai trò <strong>' + ui.esc(ui.roleLabel(user.role)) + '</strong></div>' : '<div class="error-info">Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết.</div>') +
      '<div class="error-actions">' + (user ? '<a class="btn btn-primary btn-lg" href="' + ui.ROLE_HOME[user.role] + '">' + ui.icon('dashboard') + 'Về không gian của tôi</a><button type="button" class="btn btn-outline btn-lg" id="switchAccountBtn">' + ui.icon('refresh') + 'Đăng nhập tài khoản khác</button>' : '<a class="btn btn-primary btn-lg" href="login.html">' + ui.icon('logIn') + 'Đăng nhập đúng vai trò</a>') + '<a class="btn btn-ghost btn-lg" href="index.html">' + ui.icon('arrowLeft') + 'Về trang chủ</a></div>' +
      '<p class="text-xs text-muted" style="margin-top:6px">Nếu bạn cho rằng đây là nhầm lẫn, hãy liên hệ quản trị viên để được kiểm tra phân quyền.</p>' +
    '</div></section>';
    const btn = document.getElementById('switchAccountBtn');
    if (btn) btn.addEventListener('click', () => ui.logoutAndRedirect());
  });

  CL.registerPage('404', async function (ctx) {
    const { root, api, ui } = ctx;
    const user = await api.auth.current();
    const home = user ? ui.ROLE_HOME[user.role] : 'index.html';
    root.innerHTML = '<section class="error-page"><div class="error-card">' +
      '<span class="error-code">404</span><span class="badge badge-amber badge-lg">' + ui.icon('search') + 'Không tìm thấy trang</span>' +
      '<h1>Trang bạn tìm kiếm không tồn tại</h1>' +
      '<p>Đường dẫn có thể đã thay đổi, bị gõ sai hoặc nội dung đã được di chuyển. Hãy quay về trang chủ hoặc trở lại không gian làm việc của bạn.</p>' +
      '<div class="error-actions">' + (user ? '<a class="btn btn-primary btn-lg" href="' + home + '">' + ui.icon('dashboard') + 'Về không gian của tôi</a>' : '<a class="btn btn-primary btn-lg" href="login.html">' + ui.icon('logIn') + 'Đăng nhập</a>') + '<a class="btn btn-outline btn-lg" href="index.html">' + ui.icon('landmark') + 'Trang giới thiệu</a><a class="btn btn-ghost btn-lg" href="visitor-law-overview.html">' + ui.icon('layers') + 'Khám phá hệ thống pháp luật</a></div>' +
      '<div class="error-info">Một số trang hữu ích: <a href="visitor-tree-preview.html">Cây quyết định mẫu</a> · <a href="login.html">Đăng nhập</a> · <a href="register.html">Đăng ký</a></div>' +
    '</div></section>';
  });
})();
