/* CaseLaw — Xác thực, hồ sơ, cài đặt và thông báo */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;

  const DEMO = [
    { role: 'Quản trị viên', icon: 'shield', name: 'Quản trị viên', email: 'admin@caselaw.edu.vn', password: 'Admin@123' },
    { role: 'Giảng viên', icon: 'users', name: 'TS. Nguyễn Minh Anh', email: 'giangvien@caselaw.edu.vn', password: 'Teacher@123' },
    { role: 'Sinh viên', icon: 'cap', name: 'Hà Quốc Khánh', email: 'khanh@caselaw.edu.vn', password: 'Student@123' }
  ];

  function setBtnLoading(btn, loading, loadingText) {
    if (!btn) return;
    if (loading) {
      if (!btn.dataset.orig) btn.dataset.orig = btn.innerHTML;
      btn.disabled = true; btn.classList.add('is-loading');
      btn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px"></span>' + ui.esc(loadingText || 'Đang xử lý…');
    } else {
      btn.disabled = false; btn.classList.remove('is-loading');
      if (btn.dataset.orig) { btn.innerHTML = btn.dataset.orig; delete btn.dataset.orig; }
    }
  }
  function fieldError(form, name, msg) {
    const input = form.querySelector('[name="' + name + '"]');
    if (!input) return;
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('has-error', !!msg);
    const err = field.querySelector('.field-error');
    if (err) err.textContent = msg || '';
  }
  function clearErrors(form) {
    form.querySelectorAll('.field.has-error').forEach((f) => f.classList.remove('has-error'));
    const box = form.querySelector('.form-error-box');
    if (box) { box.hidden = true; box.innerHTML = ''; }
  }
  function showFormError(form, message) {
    const box = form.querySelector('.form-error-box');
    if (!box) return;
    box.hidden = false;
    box.innerHTML = ui.icon('alert') + '<span>' + ui.esc(message) + '</span>';
  }
  function passwordToggleHtml() {
    return '<button type="button" class="icon-btn input-suffix-btn pw-toggle" data-pw-toggle aria-label="Hiện mật khẩu" title="Hiện/ẩn mật khẩu">' + ui.icon('eye') + '</button>';
  }
  function bindPasswordToggles(root) {
    root.querySelectorAll('[data-pw-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = btn.closest('.input-group').querySelector('input');
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.innerHTML = ui.icon(show ? 'eyeOff' : 'eye');
        btn.setAttribute('aria-label', show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      });
    });
  }
  function passwordStrength(pw) {
    let lv = 0;
    if (!pw) return 0;
    if (pw.length >= 8) lv += 1;
    if (/[A-Z]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) lv += 1;
    if (/\d/.test(pw) && /[A-Za-zÀ-ỹ]/.test(pw)) lv += 1;
    if (pw.length >= 12) lv += 1;
    return Math.min(4, lv);
  }
  function allowedNext(role, next) {
    if (!next) return ui.ROLE_HOME[role] || 'index.html';
    const prefix = role === 'student' ? /^(student-|notifications|profile|settings|index)/ : role === 'teacher' ? /^(teacher-|notifications|profile|settings|index)/ : /^(admin-|notifications|profile|settings|index)/;
    return prefix.test(next) ? next : (ui.ROLE_HOME[role] || 'index.html');
  }

  function authSide(cfg) {
    return '<aside class="auth-side">' +
      '<a class="brand brand-light" href="index.html" aria-label="CaseLaw — Trang chủ"><span class="brand-mark">' + ui.icon('scale') + '</span><span class="brand-text"><strong>CaseLaw</strong><em>Học luật bằng tư duy</em></span></a>' +
      '<div class="auth-side-body"><span class="eyebrow">' + ui.esc(cfg.eyebrow) + '</span><h1>' + cfg.title + '</h1><p>' + ui.esc(cfg.desc) + '</p>' +
        '<div class="auth-points">' + cfg.points.map((p) => '<div class="auth-point"><span class="ap-ico">' + ui.icon(p.icon) + '</span><span><strong>' + ui.esc(p.title) + '</strong>' + ui.esc(p.text) + '</span></div>').join('') + '</div>' +
      '</div>' +
      '<div class="auth-side-foot"><span>© 2026 CaseLaw · CSE122 BTL-16</span><a href="index.html">Trang chủ</a><a href="visitor-law-overview.html">Hệ thống pháp luật</a><a href="visitor-tree-preview.html">Cây quyết định mẫu</a></div>' +
    '</aside>';
  }
  function authTopbar(user) {
    return '<div class="auth-topbar">' +
      '<a class="brand" href="index.html"><span class="brand-mark">' + ui.icon('scale') + '</span><span class="brand-text"><strong>CaseLaw</strong><em>Học luật bằng tư duy</em></span></a>' +
      (user ? '<a class="link-btn" href="' + ui.ROLE_HOME[user.role] + '">' + ui.icon('arrowRight') + 'Vào không gian ' + ui.esc(ui.roleLabel(user.role).toLowerCase()) + '</a>' : '<a class="link-btn" href="index.html">' + ui.icon('arrowLeft') + 'Về trang chủ</a>') +
    '</div>';
  }

  /* ================================ LOGIN ================================ */
  CL.registerPage('login', async function (ctx) {
    const { root, api, ui } = ctx;
    const existing = await api.auth.current();
    const nextParam = ui.param('next') || '';
    const resetDone = ui.param('reset') === '1';
    const loggedOut = ui.param('loggedout') === '1';
    const settings = await api.settings.get();

    root.innerHTML = '<div class="auth-shell">' +
      authSide({
        eyebrow: 'Chào mừng trở lại', title: 'Tiếp tục hành trình <em>học luật</em> của bạn.',
        desc: 'Đăng nhập để lưu kết quả cây quyết định, phân tích hợp đồng, làm trắc nghiệm và nộp bài tập tình huống.',
        points: [
          { icon: 'tree', title: 'Học tập trực quan', text: 'Cây quyết định, sơ đồ pháp luật, phân tích hợp đồng theo điều khoản.' },
          { icon: 'target', title: 'Theo dõi tiến độ cá nhân', text: 'Hồ sơ học tập ghi nhận từng chương đã đọc, cây đã hoàn thành và bài tập đã nộp.' },
          { icon: 'users', title: 'Kết nối giảng viên', text: 'Nhận thông báo, điểm số và nhận xét trực tiếp từ giảng viên phụ trách.' }
        ]
      }) +
      '<div class="auth-main">' + authTopbar(existing) +
        '<div class="auth-card">' +
          '<div class="auth-card-head"><h2>Đăng nhập</h2><p>Nhập email và mật khẩu tài khoản CaseLaw của bạn.</p></div>' +
          (loggedOut ? '<div class="inline-note green mb-16">' + ui.icon('checkCircle') + '<span>Bạn đã đăng xuất an toàn khỏi CaseLaw.</span></div>' : '') +
          (resetDone ? '<div class="inline-note green mb-16">' + ui.icon('checkCircle') + '<span>Mật khẩu đã được đặt lại thành công. Hãy đăng nhập bằng mật khẩu mới.</span></div>' : '') +
          (!settings.allowRegistration ? '<div class="inline-note amber mb-16">' + ui.icon('warning') + '<span>Hệ thống đang tạm đóng đăng ký tài khoản mới. Vui lòng đăng nhập nếu bạn đã có tài khoản.</span></div>' : '') +
          (existing ? '<div class="inline-note blue mb-16">' + ui.icon('info') + '<span>Bạn đang đăng nhập với tài khoản <strong>' + ui.esc(existing.name) + '</strong> (' + ui.esc(ui.roleLabel(existing.role)) + '). Bạn có thể <a href="' + ui.ROLE_HOME[existing.role] + '"><strong>vào không gian của mình</strong></a> hoặc đăng nhập tài khoản khác bên dưới.</span></div>' : '') +
          '<form class="auth-form" id="loginForm" novalidate>' +
            '<div class="form-error-box" role="alert" hidden></div>' +
            '<div class="field" data-field="email"><label class="label" for="loginEmail">Email <span class="req">*</span></label><div class="input-group">' + ui.icon('mail') + '<input class="input" id="loginEmail" name="email" type="email" autocomplete="username" placeholder="ten@caselaw.edu.vn" required></div><span class="field-error"></span></div>' +
            '<div class="field" data-field="password"><div class="row-between"><label class="label" for="loginPassword">Mật khẩu <span class="req">*</span></label><a href="forgot-password.html" class="text-sm link-btn" style="padding:0">Quên mật khẩu?</a></div><div class="input-group has-suffix">' + ui.icon('lock') + '<input class="input" id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu" required>' + passwordToggleHtml() + '</div><span class="field-error"></span></div>' +
            '<button type="submit" class="btn btn-primary btn-lg btn-block" id="loginSubmit">' + ui.icon('logIn') + 'Đăng nhập</button>' +
          '</form>' +
          '<div class="auth-foot">Chưa có tài khoản? <a href="register.html">Đăng ký tài khoản sinh viên</a></div>' +
          '<div class="demo-box"><div class="demo-box-head"><strong>' + ui.icon('sparkles') + 'Tài khoản minh họa</strong><span>Nhấn để điền nhanh thông tin</span></div><div class="demo-accounts">' +
            DEMO.map((d, i) => '<button type="button" class="demo-account" data-demo="' + i + '" title="Mật khẩu: ' + ui.esc(d.password) + '"><span class="da-role">' + ui.icon(d.icon) + d.role + '</span><span class="da-name">' + ui.esc(d.name) + '</span><span class="da-mail">' + ui.esc(d.email) + '</span></button>').join('') +
          '</div></div>' +
          '<div class="auth-trust"><span>' + ui.icon('shield') + 'Dữ liệu lưu cục bộ trên trình duyệt</span><span>' + ui.icon('checkCircle') + 'Không gửi thông tin ra bên ngoài</span></div>' +
        '</div>' +
      '</div></div>';

    const form = document.getElementById('loginForm');
    const submitBtn = document.getElementById('loginSubmit');
    bindPasswordToggles(root);
    root.querySelectorAll('[data-demo]').forEach((btn) => btn.addEventListener('click', () => {
      const d = DEMO[Number(btn.dataset.demo)];
      form.email.value = d.email; form.password.value = d.password;
      clearErrors(form); fieldError(form, 'email', ''); fieldError(form, 'password', '');
      form.password.focus();
    }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(form);
      const email = form.email.value.trim(); const password = form.password.value;
      let ok = true;
      if (!email) { fieldError(form, 'email', 'Vui lòng nhập email.'); ok = false; }
      else if (!api.auth.isEmail(email)) { fieldError(form, 'email', 'Email không đúng định dạng.'); ok = false; }
      if (!password) { fieldError(form, 'password', 'Vui lòng nhập mật khẩu.'); ok = false; }
      if (!ok) return;
      setBtnLoading(submitBtn, true, 'Đang đăng nhập…');
      try {
        const user = await api.auth.login(email, password);
        const next = allowedNext(user.role, ui.safeNext(nextParam, ''));
        submitBtn.innerHTML = ui.icon('checkCircle') + 'Đăng nhập thành công — đang chuyển hướng…';
        setTimeout(() => { window.location.href = next; }, 260);
      } catch (err) {
        setBtnLoading(submitBtn, false);
        showFormError(form, (err && err.message) || 'Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.');
        const pwd = form.password; pwd.focus(); pwd.select();
      }
    });
  });

  /* ================================ REGISTER ================================ */
  CL.registerPage('register', async function (ctx) {
    const { root, api, ui } = ctx;
    const existing = await api.auth.current();
    const settings = await api.settings.get();
    const registrationOpen = !!settings.allowRegistration;

    function shell(inner) {
      root.innerHTML = '<div class="auth-shell">' +
        authSide({
          eyebrow: 'Tạo tài khoản sinh viên', title: 'Bắt đầu học luật theo cách <em>trực quan</em> và có lộ trình.',
          desc: 'Một tài khoản duy nhất để học lý thuyết, luyện cây quyết định, phân tích hợp đồng, làm trắc nghiệm và nộp bài tập cho giảng viên.',
          points: [
            { icon: 'book', title: 'Học lý thuyết có tiến độ', text: 'Mỗi chương có mục tiêu, kiến thức trọng tâm và căn cứ pháp lý.' },
            { icon: 'contract', title: 'Thực hành tình huống thật', text: 'Phân tích hợp đồng theo từng điều khoản, nhận diện vi phạm và chế tài.' },
            { icon: 'award', title: 'Nhận phản hồi từ giảng viên', text: 'Bài tập được chấm điểm kèm nhận xét chi tiết để cải thiện lập luận.' }
          ]
        }) +
        '<div class="auth-main">' + authTopbar(existing) + '<div class="auth-card wide">' + inner + '</div></div></div>';
    }

    if (!registrationOpen) {
      shell('<div class="auth-success"><span class="success-ico" style="background:var(--amber-soft);color:var(--amber)">' + ui.icon('lock') + '</span><h3>Đăng ký tài khoản đang tạm đóng</h3><p>Quản trị viên đã tạm đóng chức năng đăng ký mới để ổn định hệ thống. Nếu bạn đã có tài khoản, hãy đăng nhập; nếu chưa, vui lòng quay lại sau hoặc liên hệ giảng viên phụ trách.</p><div class="actions"><a class="btn btn-primary" href="login.html">' + ui.icon('logIn') + 'Đăng nhập</a><a class="btn btn-outline" href="index.html">' + ui.icon('arrowLeft') + 'Về trang chủ</a></div></div>');
      return;
    }

    shell('<div class="auth-card-head"><h2>Đăng ký tài khoản</h2><p>Điền thông tin sinh viên bên dưới. ' + (settings.requireApproval ? 'Tài khoản mới sẽ ở trạng thái <strong>chờ quản trị viên phê duyệt</strong> trước khi đăng nhập.' : 'Tài khoản sẽ được kích hoạt ngay sau khi đăng ký.') + '</p></div>' +
      '<form class="auth-form" id="registerForm" novalidate>' +
        '<div class="form-error-box" role="alert" hidden></div>' +
        '<div class="form-grid">' +
          '<div class="field span-2" data-field="name"><label class="label" for="regName">Họ và tên <span class="req">*</span></label><div class="input-group">' + ui.icon('user') + '<input class="input" id="regName" name="name" type="text" autocomplete="name" placeholder="Ví dụ: Nguyễn Văn An" maxlength="80" required></div><span class="field-error"></span></div>' +
          '<div class="field" data-field="email"><label class="label" for="regEmail">Email <span class="req">*</span></label><div class="input-group">' + ui.icon('mail') + '<input class="input" id="regEmail" name="email" type="email" autocomplete="email" placeholder="ten@sinhviên.edu.vn" required></div><span class="field-error"></span></div>' +
          '<div class="field" data-field="code"><label class="label" for="regCode">Mã sinh viên</label><div class="input-group">' + ui.icon('cap') + '<input class="input" id="regCode" name="code" type="text" placeholder="8–12 chữ số (nếu có)" maxlength="12" autocomplete="off"></div><span class="field-hint">Từ 6 đến 12 ký tự chữ và số.</span><span class="field-error"></span></div>' +
          '<div class="field" data-field="className"><label class="label" for="regClass">Lớp</label><div class="input-group">' + ui.icon('users') + '<input class="input" id="regClass" name="className" type="text" placeholder="Ví dụ: 67ANM1" maxlength="30"></div><span class="field-error"></span></div>' +
          '<div class="field" data-field="phone"><label class="label" for="regPhone">Số điện thoại</label><div class="input-group">' + ui.icon('phone') + '<input class="input" id="regPhone" name="phone" type="tel" placeholder="Không bắt buộc" maxlength="20" autocomplete="tel"></div><span class="field-error"></span></div>' +
          '<div class="field" data-field="password"><label class="label" for="regPassword">Mật khẩu <span class="req">*</span></label><div class="input-group has-suffix">' + ui.icon('lock') + '<input class="input" id="regPassword" name="password" type="password" placeholder="Tối thiểu 8 ký tự, có chữ và số" autocomplete="new-password" required>' + passwordToggleHtml() + '</div><div class="strength-meter" aria-hidden="true"><span></span><span></span><span></span><span></span></div><span class="field-hint">Gồm ít nhất 8 ký tự, có chữ cái và chữ số.</span><span class="field-error"></span></div>' +
          '<div class="field" data-field="confirm"><label class="label" for="regConfirm">Xác nhận mật khẩu <span class="req">*</span></label><div class="input-group has-suffix">' + ui.icon('lock') + '<input class="input" id="regConfirm" name="confirm" type="password" placeholder="Nhập lại mật khẩu" autocomplete="new-password" required>' + passwordToggleHtml() + '</div><span class="field-error"></span></div>' +
        '</div>' +
        '<label class="check"><input type="checkbox" name="agree" id="regAgree"><span>Tôi đồng ý sử dụng dữ liệu cá nhân của mình cho mục đích học tập trong CaseLaw và cam kết không chia sẻ tài khoản cho người khác.</span></label>' +
        '<span class="field-error" id="agreeError" style="margin-top:-8px"></span>' +
        '<button type="submit" class="btn btn-primary btn-lg btn-block" id="registerSubmit">' + ui.icon('userPlus') + 'Tạo tài khoản sinh viên</button>' +
        '<div class="form-note-box">' + ui.icon('info') + '<span>Sau khi đăng ký, bạn có thể đăng nhập ngay nếu hệ thống không yêu cầu phê duyệt. Nếu có, quản trị viên sẽ xem xét và kích hoạt tài khoản trong mục quản lý người dùng.</span></div>' +
      '</form>' +
      '<div class="auth-foot">Đã có tài khoản? <a href="login.html">Đăng nhập ngay</a></div>');

    const form = document.getElementById('registerForm');
    const submitBtn = document.getElementById('registerSubmit');
    bindPasswordToggles(root);
    form.password.addEventListener('input', () => {
      const meter = form.querySelector('.strength-meter');
      meter.className = 'strength-meter' + (form.password.value ? ' lv' + passwordStrength(form.password.value) : '');
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(form);
      const data = { name: form.name.value.trim(), email: form.email.value.trim(), code: form.code.value.trim(), className: form.className.value.trim(), phone: form.phone.value.trim(), password: form.password.value };
      let ok = true;
      const fe = (n, m) => { fieldError(form, n, m); ok = false; };
      if (data.name.length < 3) fe('name', 'Họ và tên cần tối thiểu 3 ký tự.');
      if (!data.email) fe('email', 'Vui lòng nhập email.');
      else if (!api.auth.isEmail(data.email)) fe('email', 'Địa chỉ email không đúng định dạng.');
      if (data.code && !/^[A-Za-z0-9]{6,12}$/.test(data.code)) fe('code', 'Mã sinh viên cần từ 6 đến 12 ký tự chữ và số.');
      if (data.phone && !/^[0-9+\s().-]{8,20}$/.test(data.phone)) fe('phone', 'Số điện thoại không hợp lệ.');
      const pwErr = api.auth.passwordIssue(data.password);
      if (pwErr) fe('password', pwErr);
      if (!form.confirm.value) fe('confirm', 'Vui lòng nhập lại mật khẩu.');
      else if (form.confirm.value !== data.password) fe('confirm', 'Mật khẩu xác nhận không khớp.');
      const agreeErr = document.getElementById('agreeError');
      if (!form.agree.checked) { agreeErr.textContent = 'Vui lòng đọc và đồng ý với điều khoản sử dụng dữ liệu học tập.'; agreeErr.style.display = 'block'; ok = false; }
      else { agreeErr.textContent = ''; agreeErr.style.display = 'none'; }
      if (!ok) { const firstErr = form.querySelector('.field.has-error input'); if (firstErr) firstErr.focus(); return; }
      setBtnLoading(submitBtn, true, 'Đang tạo tài khoản…');
      try {
        const result = await api.auth.register(data);
        const pending = result.pending;
        const next = pending ? '' : ui.ROLE_HOME[result.user.role] || 'student-dashboard.html';
        const card = document.querySelector('.auth-card');
        card.innerHTML = '<div class="auth-success"><span class="success-ico"' + (pending ? ' style="background:var(--amber-soft);color:var(--amber)"' : '') + '>' + ui.icon(pending ? 'clock' : 'checkCircle') + '</span>' +
          '<span class="badge ' + (pending ? 'badge-amber' : 'badge-green') + '">' + (pending ? 'Đang chờ phê duyệt' : 'Tài khoản đã kích hoạt') + '</span>' +
          '<h3>' + (pending ? 'Hồ sơ đăng ký đã được gửi thành công' : 'Chào mừng ' + ui.esc(result.user.name) + ' đến với CaseLaw!') + '</h3>' +
          '<p>' + (pending ? 'Tài khoản <strong>' + ui.esc(result.user.email) + '</strong> đang ở trạng thái chờ quản trị viên phê duyệt. Bạn sẽ có thể đăng nhập ngay sau khi được duyệt. Trong lúc chờ, bạn vẫn có thể xem cây quyết định mẫu và sơ đồ hệ thống pháp luật.' : 'Tài khoản của bạn đã sẵn sàng. Hãy bắt đầu với bảng điều khiển học tập để theo dõi tiến độ và khám phá các phương pháp học trực quan.') + '</p>' +
          '<div class="actions">' + (pending ? '<a class="btn btn-primary" href="login.html">' + ui.icon('logIn') + 'Đến trang đăng nhập</a><a class="btn btn-outline" href="visitor-tree-preview.html">' + ui.icon('tree') + 'Xem cây quyết định mẫu</a>' : '<a class="btn btn-primary" href="' + next + '">' + ui.icon('arrowRight') + 'Vào không gian học tập</a><a class="btn btn-outline" href="index.html">' + ui.icon('landmark') + 'Trang giới thiệu</a>') + '</div></div>';
      } catch (err) {
        setBtnLoading(submitBtn, false);
        if (err.code === 'CONFLICT') fieldError(form, 'email', err.message);
        showFormError(form, err.message || 'Không thể tạo tài khoản. Vui lòng thử lại.');
      }
    });
  });

  /* ================================ FORGOT PASSWORD ================================ */
  CL.registerPage('forgot', async function (ctx) {
    const { root, api, ui } = ctx;
    const existing = await api.auth.current();
    root.innerHTML = '<div class="auth-shell">' +
      authSide({
        eyebrow: 'Khôi phục truy cập', title: 'Quên mật khẩu? <em>Khôi phục</em> để tiếp tục học.',
        desc: 'Nhập email tài khoản để kiểm tra và đặt lại mật khẩu mới. Đây là chức năng mô phỏng: CaseLaw không gửi email thật mà xử lý trực tiếp trên dữ liệu trình duyệt.',
        points: [
          { icon: 'mail', title: 'Bước 1 — Xác minh email', text: 'Hệ thống kiểm tra email có thuộc tài khoản CaseLaw hay không.' },
          { icon: 'key', title: 'Bước 2 — Đặt mật khẩu mới', text: 'Mật khẩu mới cần tối thiểu 8 ký tự, có chữ cái và chữ số.' },
          { icon: 'shield', title: 'Lưu ý bảo mật', text: 'Trong sản phẩm thật, cần mã xác minh qua email trước khi đặt lại mật khẩu.' }
        ]
      }) +
      '<div class="auth-main">' + authTopbar(existing) + '<div class="auth-card"><div id="forgotMount"></div></div></div></div>';

    const mount = document.getElementById('forgotMount');
    let email = '';
    function renderEmailStep(error) {
      mount.innerHTML = '<div class="auth-card-head"><h2>Quên mật khẩu</h2><p>Nhập địa chỉ email bạn đã dùng để đăng ký tài khoản CaseLaw.</p></div>' +
        '<form class="auth-form" id="forgotForm" novalidate>' + (error ? '<div class="form-error-box" role="alert">' + ui.icon('alert') + '<span>' + ui.esc(error) + '</span></div>' : '') +
          '<div class="field" data-field="email"><label class="label" for="forgotEmail">Email tài khoản <span class="req">*</span></label><div class="input-group">' + ui.icon('mail') + '<input class="input" id="forgotEmail" name="email" type="email" autocomplete="email" placeholder="ten@caselaw.edu.vn" value="' + ui.esc(email) + '" required></div><span class="field-error"></span></div>' +
          '<button type="submit" class="btn btn-primary btn-lg btn-block" id="forgotSubmit">' + ui.icon('send') + 'Tiếp tục xác minh</button>' +
        '</form><div class="auth-foot"><a href="login.html">' + ui.icon('arrowLeft') + ' Quay lại đăng nhập</a></div>' +
        '<div class="form-note-box mt-16">' + ui.icon('info') + '<span>Chức năng mô phỏng dành cho đồ án: bước xác minh qua email được thay bằng kiểm tra trực tiếp email tồn tại trong CSDL cục bộ.</span></div>';
      const form = document.getElementById('forgotForm');
      const btn = document.getElementById('forgotSubmit');
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); fieldError(form, 'email', '');
        const val = form.email.value.trim();
        if (!val) { fieldError(form, 'email', 'Vui lòng nhập email.'); return; }
        if (!api.auth.isEmail(val)) { fieldError(form, 'email', 'Email không đúng định dạng.'); return; }
        setBtnLoading(btn, true, 'Đang kiểm tra…');
        try {
          const res = await api.auth.emailExists(val);
          if (!res.exists) { setBtnLoading(btn, false); fieldError(form, 'email', 'Không tìm thấy tài khoản nào sử dụng email này.'); return; }
          email = val; renderNewPasswordStep(res.name, '');
        } catch (err) { setBtnLoading(btn, false); renderEmailStep(err.message || 'Có lỗi xảy ra, vui lòng thử lại.'); }
      });
    }
    function renderNewPasswordStep(name, error) {
      mount.innerHTML = '<div class="auth-card-head"><h2>Đặt mật khẩu mới</h2><p>Xin chào <strong>' + ui.esc(name) + '</strong>, hãy tạo mật khẩu mới cho tài khoản <strong>' + ui.esc(email) + '</strong>.</p></div>' +
        '<form class="auth-form" id="resetForm" novalidate>' + (error ? '<div class="form-error-box" role="alert">' + ui.icon('alert') + '<span>' + ui.esc(error) + '</span></div>' : '') +
          '<div class="field" data-field="password"><label class="label" for="newPassword">Mật khẩu mới <span class="req">*</span></label><div class="input-group has-suffix">' + ui.icon('lock') + '<input class="input" id="newPassword" name="password" type="password" placeholder="Tối thiểu 8 ký tự, có chữ và số" autocomplete="new-password" required>' + passwordToggleHtml() + '</div><div class="strength-meter" aria-hidden="true"><span></span><span></span><span></span><span></span></div><span class="field-hint">Tối thiểu 8 ký tự, gồm chữ cái và chữ số.</span><span class="field-error"></span></div>' +
          '<div class="field" data-field="confirm"><label class="label" for="newConfirm">Xác nhận mật khẩu mới <span class="req">*</span></label><div class="input-group has-suffix">' + ui.icon('lock') + '<input class="input" id="newConfirm" name="confirm" type="password" placeholder="Nhập lại mật khẩu mới" autocomplete="new-password" required>' + passwordToggleHtml() + '</div><span class="field-error"></span></div>' +
          '<button type="submit" class="btn btn-primary btn-lg btn-block" id="resetSubmit">' + ui.icon('save') + 'Lưu mật khẩu mới</button>' +
        '</form><div class="auth-foot"><button type="button" class="link-btn" id="forgotBack">' + ui.icon('arrowLeft') + 'Nhập email khác</button></div>';
      bindPasswordToggles(mount);
      const form = document.getElementById('resetForm');
      const btn = document.getElementById('resetSubmit');
      form.password.addEventListener('input', () => { form.querySelector('.strength-meter').className = 'strength-meter' + (form.password.value ? ' lv' + passwordStrength(form.password.value) : ''); });
      document.getElementById('forgotBack').addEventListener('click', () => renderEmailStep(''));
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); clearErrors(form);
        const pw = form.password.value;
        let ok = true;
        const issue = api.auth.passwordIssue(pw);
        if (issue) { fieldError(form, 'password', issue); ok = false; }
        if (!form.confirm.value) { fieldError(form, 'confirm', 'Vui lòng nhập lại mật khẩu mới.'); ok = false; }
        else if (form.confirm.value !== pw) { fieldError(form, 'confirm', 'Mật khẩu xác nhận không khớp.'); ok = false; }
        if (!ok) return;
        setBtnLoading(btn, true, 'Đang cập nhật…');
        try {
          await api.auth.resetPassword(email, pw);
          mount.innerHTML = '<div class="auth-success"><span class="success-ico">' + ui.icon('checkCircle') + '</span><span class="badge badge-green">Đặt lại mật khẩu thành công</span><h3>Bạn có thể đăng nhập bằng mật khẩu mới</h3><p>Mật khẩu cho tài khoản <strong>' + ui.esc(email) + '</strong> đã được cập nhật. Vì lý do bảo mật, hãy đăng nhập lại và đổi mật khẩu nếu cần.</p><div class="actions"><a class="btn btn-primary" href="login.html?reset=1">' + ui.icon('logIn') + 'Đến trang đăng nhập</a></div></div>';
        } catch (err) { setBtnLoading(btn, false); showFormError(form, err.message || 'Không thể đặt lại mật khẩu.'); }
      });
    }
    renderEmailStep('');
  });

  /* ================================ PROFILE ================================ */
  CL.registerPage('profile', async function (ctx) {
    const { root, user, api, ui } = ctx;
    const fresh = await api.auth.current();
    let baseline = fresh;
    async function mount(u) {
      baseline = u;
      const status = ui.USER_STATUS[u.status] || ['—', 'slate'];
      root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Tài khoản cá nhân</span><h1>Hồ sơ cá nhân</h1><p>Quản lý thông tin hiển thị và xem lại hành trình học tập của bạn trong CaseLaw.</p></div><div class="page-head-actions"><a class="btn btn-outline btn-sm" href="settings.html">' + ui.icon('settings') + 'Cài đặt & mật khẩu</a></div></div>' +
        '<div class="profile-grid">' +
          '<div class="profile-card"><div class="profile-cover"></div>' + ui.avatar(u, 'lg') + '<h2>' + ui.esc(u.name) + '</h2><p>' + ui.esc(u.bio || 'Chưa có giới thiệu.') + '</p><div class="profile-tags">' + ui.roleBadge(u.role) + ui.badge(status[0], status[1], true) + (u.code ? '<span class="tag">' + ui.icon('cap') + ui.esc(u.code) + '</span>' : '') + '</div>' +
            '<div class="profile-info-list">' +
              '<div class="profile-info-line">' + ui.icon('mail') + '<div><span>Email đăng nhập</span>' + ui.esc(u.email) + '</div></div>' +
              '<div class="profile-info-line">' + ui.icon('users') + '<div><span>' + (u.role === 'student' ? 'Lớp' : 'Đơn vị') + '</span>' + ui.esc(u.className || '—') + '</div></div>' +
              '<div class="profile-info-line">' + ui.icon('phone') + '<div><span>Số điện thoại</span>' + ui.esc(u.phone || 'Chưa cập nhật') + '</div></div>' +
              '<div class="profile-info-line">' + ui.icon('calendar') + '<div><span>Ngày tham gia</span>' + ui.fmtDate(u.joinedAt) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="stack">' +
            '<div class="card"><div class="card-head"><div><h2>Thông tin cá nhân</h2><p>Cập nhật họ tên, lớp/đơn vị, số điện thoại và giới thiệu ngắn.</p></div></div><div class="card-body">' +
              '<form id="profileForm" novalidate><div class="form-error-box mb-12" role="alert" hidden></div>' +
                '<div class="form-grid">' +
                  '<div class="field" data-field="name"><label class="label" for="pfName">Họ và tên <span class="req">*</span></label><input class="input" id="pfName" name="name" value="' + ui.esc(u.name) + '" maxlength="80" required><span class="field-error"></span></div>' +
                  '<div class="field" data-field="email"><label class="label" for="pfEmail">Email</label><input class="input" id="pfEmail" value="' + ui.esc(u.email) + '" disabled><span class="field-hint">Email đăng nhập không thể thay đổi tại đây.</span></div>' +
                  '<div class="field" data-field="className"><label class="label" for="pfClass">' + (u.role === 'student' ? 'Lớp' : 'Đơn vị / Bộ môn') + '</label><input class="input" id="pfClass" name="className" value="' + ui.esc(u.className || '') + '" maxlength="50" placeholder="Ví dụ: 67ANM1"><span class="field-error"></span></div>' +
                  '<div class="field" data-field="phone"><label class="label" for="pfPhone">Số điện thoại</label><input class="input" id="pfPhone" name="phone" value="' + ui.esc(u.phone || '') + '" placeholder="Ví dụ: 0912 345 678" maxlength="20"><span class="field-error"></span></div>' +
                  '<div class="field span-2" data-field="bio"><label class="label" for="pfBio">Giới thiệu bản thân</label><textarea class="textarea" id="pfBio" name="bio" maxlength="400" placeholder="Vài dòng về mục tiêu học tập hoặc giảng dạy của bạn…" style="min-height:96px">' + ui.esc(u.bio || '') + '</textarea><div class="row-between"><span class="field-error"></span><span class="char-count" id="bioCount">' + (u.bio || '').length + '/400</span></div></div>' +
                '</div>' +
                '<div class="form-actions mt-16"><button type="button" class="btn btn-ghost" id="pfReset">' + ui.icon('refresh') + 'Hoàn tác</button><button type="submit" class="btn btn-primary" id="pfSubmit">' + ui.icon('save') + 'Lưu thay đổi</button></div>' +
              '</form></div></div>' +
            '<div class="card"><div class="card-head"><div><h2>Vai trò & quyền truy cập</h2><p>CaseLaw phân tách rõ quyền theo vai trò để bảo đảm an toàn dữ liệu học tập.</p></div></div><div class="card-body">' +
              '<div class="kv-grid">' +
                '<div class="kv-item"><dt>Vai trò hiện tại</dt><dd>' + ui.roleBadge(u.role) + '</dd></div>' +
                '<div class="kv-item"><dt>Trạng thái tài khoản</dt><dd>' + ui.badge(status[0], status[1], true) + '</dd></div>' +
                '<div class="kv-item"><dt>Mã người dùng</dt><dd>' + (u.code ? ui.esc(u.code) : '—') + '</dd></div>' +
                '<div class="kv-item"><dt>Hoạt động gần nhất</dt><dd>' + ui.fmtDateTime(u.lastActiveAt) + '</dd></div>' +
              '</div>' +
              '<div class="inline-note mt-16">' + ui.icon('shield') + '<span>' + (u.role === 'student' ? 'Bạn có quyền truy cập các trang học tập, làm bài và xem kết quả của riêng mình. Trang của giảng viên và quản trị viên được bảo vệ.' : u.role === 'teacher' ? 'Bạn có quyền quản lý nội dung học phần, chấm bài và xem báo cáo lớp học. Chức năng quản trị hệ thống được bảo vệ.' : 'Bạn có quyền quản trị toàn bộ hệ thống: người dùng, cấu hình, kho văn bản và dữ liệu.') + '</span></div>' +
            '</div></div>' +
          '</div>' +
        '</div>';

      const form = document.getElementById('profileForm');
      const bio = document.getElementById('pfBio');
      bio.addEventListener('input', () => { document.getElementById('bioCount').textContent = bio.value.length + '/400'; });
      document.getElementById('pfReset').addEventListener('click', () => mount(baseline));
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); clearErrors(form);
        const data = { name: form.name.value.trim(), className: form.className.value.trim(), phone: form.phone.value.trim(), bio: form.bio.value.trim() };
        let ok = true;
        if (data.name.length < 3) { fieldError(form, 'name', 'Họ và tên cần tối thiểu 3 ký tự.'); ok = false; }
        if (data.phone && !/^[0-9+\s().-]{8,20}$/.test(data.phone)) { fieldError(form, 'phone', 'Số điện thoại không hợp lệ.'); ok = false; }
        if (data.bio.length > 400) { fieldError(form, 'bio', 'Giới thiệu tối đa 400 ký tự.'); ok = false; }
        if (!ok) return;
        const btn = document.getElementById('pfSubmit');
        setBtnLoading(btn, true, 'Đang lưu…');
        try {
          await api.auth.updateProfile(u.id, data);
          const updated = await api.auth.current();
          await ui.buildShell('profile', updated);
          ui.toast('Đã cập nhật hồ sơ cá nhân.', 'success');
          await mount(updated);
        } catch (err) {
          setBtnLoading(btn, false);
          const box = form.querySelector('.form-error-box'); box.hidden = false; box.innerHTML = ui.icon('alert') + '<span>' + ui.esc(err.message || 'Không thể lưu hồ sơ.') + '</span>';
        }
      });
    }
    await mount(fresh);
  });

  /* ================================ SETTINGS ================================ */
  CL.registerPage('settings', async function (ctx) {
    const { root, user, api, ui } = ctx;
    const saved = api.prefs.get();
    let draft = Object.assign({}, saved);
    const THEMES = [
      { key: 'light', label: 'Sáng', preview: 'light' }, { key: 'dark', label: 'Tối', preview: 'dark' }, { key: 'system', label: 'Theo hệ thống', preview: 'system' }
    ];
    root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Tùy biến trải nghiệm</span><h1>Cài đặt</h1><p>Điều chỉnh giao diện, cỡ chữ, chuyển động và tùy chọn thông báo. Các tùy chọn này được lưu trên trình duyệt của bạn.</p></div></div>' +
      '<div class="settings-grid">' +
        '<div class="stack">' +
          '<div class="card"><div class="card-head"><div><h2>Giao diện & hiển thị</h2><p>Áp dụng ngay khi chọn để bạn xem trước; nhấn “Lưu cài đặt” để ghi nhớ.</p></div></div><div class="card-body">' +
            '<div class="pref-row"><div class="pref-info"><strong>Chủ đề màu</strong><span>Chọn nền sáng, nền tối hoặc theo cài đặt hệ điều hành.</span></div><div class="theme-options" role="radiogroup" aria-label="Chủ đề màu" style="flex:1 1 280px;max-width:360px">' + THEMES.map((t) => '<button type="button" class="theme-option" role="radio" aria-checked="false" data-theme-opt="' + t.key + '"><span class="theme-preview ' + t.preview + '"><i></i><i></i><i></i></span>' + t.label + '</button>').join('') + '</div></div>' +
            '<div class="pref-row"><div class="pref-info"><strong>Cỡ chữ</strong><span>Phóng to hoặc thu nhỏ toàn bộ nội dung để dễ đọc hơn.</span></div><div class="segmented" role="group" aria-label="Cỡ chữ">' + [['small', 'Nhỏ'], ['normal', 'Vừa'], ['large', 'Lớn']].map((f) => '<button type="button" data-font-opt="' + f[0] + '">' + f[1] + '</button>').join('') + '</div></div>' +
            '<div class="pref-row"><div class="pref-info"><strong>Giảm chuyển động</strong><span>Hạn chế hiệu ứng chuyển cảnh, phù hợp khi bạn nhạy cảm với chuyển động.</span></div><label class="switch"><input type="checkbox" id="prefMotion" aria-label="Giảm chuyển động"><span class="switch-track"></span></label></div>' +
            '<div class="pref-row"><div class="pref-info"><strong>Giao diện gọn</strong><span>Giảm khoảng đệm giữa các khối để hiển thị nhiều nội dung hơn trên màn hình.</span></div><label class="switch"><input type="checkbox" id="prefCompact" aria-label="Giao diện gọn"><span class="switch-track"></span></label></div>' +
          '</div></div>' +
          '<div class="card"><div class="card-head"><div><h2>Tùy chọn thông báo</h2><p>Chọn loại thông báo hiển thị trên trình duyệt này. Bật lại để xem các thông báo đã ẩn.</p></div></div><div class="card-body">' +
            '<div class="pref-list-plain">' +
              '<div class="pref-row"><div class="pref-info"><strong>Thông báo chung & hệ thống</strong><span>Thông tin về lịch bảo trì, cập nhật và hoạt động chung.</span></div><label class="switch"><input type="checkbox" id="prefNotifyAll" aria-label="Thông báo chung"><span class="switch-track"></span></label></div>' +
              '<div class="pref-row"><div class="pref-info"><strong>Nhắc hạn bài tập</strong><span>Ưu tiên hiển thị cảnh báo khi bài tập gần đến hạn nộp.</span></div><label class="switch"><input type="checkbox" id="prefDeadline" aria-label="Nhắc hạn bài tập"><span class="switch-track"></span></label></div>' +
              '<div class="pref-row"><div class="pref-info"><strong>Điểm số & nhận xét</strong><span>Ưu tiên thông báo khi giảng viên chấm điểm hoặc trả bài.</span></div><label class="switch"><input type="checkbox" id="prefGrade" aria-label="Thông báo điểm số"><span class="switch-track"></span></label></div>' +
            '</div>' +
          '</div></div>' +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" id="prefReset">' + ui.icon('refresh') + 'Khôi phục mặc định</button><button type="button" class="btn btn-primary" id="prefSave">' + ui.icon('save') + 'Lưu cài đặt</button></div>' +
        '</div>' +
        '<div class="stack">' +
          '<div class="card"><div class="card-head"><div><h2>Xem trước nhanh</h2><p>Mẫu nội dung hiển thị theo cài đặt hiện tại.</p></div></div><div class="card-body">' +
            '<div class="inline-note gold">' + ui.icon('lightbulb') + '<span><strong>Khoản 1 Điều 156 BLDS 2015:</strong> sự kiện bất khả kháng xảy ra khách quan, không thể lường trước và không thể khắc phục dù đã áp dụng mọi biện pháp cần thiết trong khả năng cho phép.</span></div>' +
            '<p class="text-sm text-muted mt-12" style="line-height:1.7">Nội dung văn bản sẽ thay đổi kích thước theo cỡ chữ bạn chọn, còn màu sắc thay đổi theo chủ đề sáng/tối.</p>' +
            '<div class="row mt-12"><span class="badge badge-green">Đã chấm</span><span class="badge badge-amber">Chờ duyệt</span><span class="badge badge-blue">Đang học</span></div>' +
          '</div></div>' +
          '<div class="card"><div class="card-head"><div><h2>Đổi mật khẩu</h2><p>Cập nhật mật khẩu đăng nhập cho tài khoản <strong>' + ui.esc(user.email) + '</strong>.</p></div></div><div class="card-body">' +
            '<form id="pwForm" novalidate><div class="form-error-box mb-12" role="alert" hidden></div>' +
              '<div class="stack-sm">' +
                '<div class="field" data-field="current"><label class="label" for="pwCurrent">Mật khẩu hiện tại <span class="req">*</span></label><input class="input" id="pwCurrent" name="current" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu hiện tại"><span class="field-error"></span></div>' +
                '<div class="field" data-field="next"><label class="label" for="pwNew">Mật khẩu mới <span class="req">*</span></label><input class="input" id="pwNew" name="next" type="password" autocomplete="new-password" placeholder="Tối thiểu 8 ký tự, có chữ và số"><span class="field-error"></span></div>' +
                '<div class="field" data-field="confirm"><label class="label" for="pwConfirm">Xác nhận mật khẩu mới <span class="req">*</span></label><input class="input" id="pwConfirm" name="confirm" type="password" autocomplete="new-password" placeholder="Nhập lại mật khẩu mới"><span class="field-error"></span></div>' +
              '</div>' +
              '<div class="form-actions mt-16"><button type="submit" class="btn btn-outline" id="pwSubmit">' + ui.icon('key') + 'Cập nhật mật khẩu</button></div>' +
            '</form>' +
            '<div class="form-note-box mt-16">' + ui.icon('shield') + '<span>Mật khẩu được lưu trong dữ liệu mô phỏng trên trình duyệt. Không sử dụng mật khẩu thật của bạn cho đồ án.</span></div>' +
          '</div></div>' +
        '</div>' +
      '</div>';

    const themeBtns = root.querySelectorAll('[data-theme-opt]');
    const fontBtns = root.querySelectorAll('[data-font-opt]');
    function syncControls() {
      themeBtns.forEach((b) => { const on = b.dataset.themeOpt === draft.theme; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
      fontBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.fontOpt === draft.fontScale));
      document.getElementById('prefMotion').checked = !!draft.reduceMotion;
      document.getElementById('prefCompact').checked = !!draft.compact;
      document.getElementById('prefNotifyAll').checked = draft.notifyAll !== false;
      document.getElementById('prefDeadline').checked = draft.deadlineNotif !== false;
      document.getElementById('prefGrade').checked = draft.gradeNotif !== false;
    }
    function applyDraft() { CL.applyPrefs(Object.assign({}, draft, { theme: draft.theme })); syncControls(); }
    syncControls();
    themeBtns.forEach((b) => b.addEventListener('click', () => { draft.theme = b.dataset.themeOpt; applyDraft(); }));
    fontBtns.forEach((b) => b.addEventListener('click', () => { draft.fontScale = b.dataset.fontOpt; applyDraft(); }));
    ['prefMotion', 'prefCompact', 'prefNotifyAll', 'prefDeadline', 'prefGrade'].forEach((id) => {
      document.getElementById(id).addEventListener('change', (e) => {
        const map = { prefMotion: 'reduceMotion', prefCompact: 'compact', prefNotifyAll: 'notifyAll', prefDeadline: 'deadlineNotif', prefGrade: 'gradeNotif' };
        draft[map[id]] = e.target.checked; applyDraft();
      });
    });
    document.getElementById('prefReset').addEventListener('click', () => {
      draft = Object.assign({}, api.prefs.defaults); applyDraft(); ui.toast('Đã khôi phục cài đặt mặc định (chưa lưu).', 'info');
    });
    document.getElementById('prefSave').addEventListener('click', () => {
      draft.compact = !!draft.compact; draft.reduceMotion = !!draft.reduceMotion;
      api.prefs.save(draft); CL.applyPrefs(draft);
      ui.refreshUnread(user);
      ui.toast('Đã lưu cài đặt giao diện và thông báo.', 'success');
    });

    const pwForm = document.getElementById('pwForm');
    pwForm.addEventListener('submit', async (e) => {
      e.preventDefault(); clearErrors(pwForm);
      const cur = pwForm.current.value, np = pwForm.next.value, cf = pwForm.confirm.value;
      let ok = true;
      if (!cur) { fieldError(pwForm, 'current', 'Nhập mật khẩu hiện tại.'); ok = false; }
      const issue = api.auth.passwordIssue(np);
      if (issue) { fieldError(pwForm, 'next', issue); ok = false; }
      if (cur && np && cur === np) { fieldError(pwForm, 'next', 'Mật khẩu mới cần khác mật khẩu hiện tại.'); ok = false; }
      if (!cf) { fieldError(pwForm, 'confirm', 'Nhập lại mật khẩu mới.'); ok = false; }
      else if (cf !== np) { fieldError(pwForm, 'confirm', 'Mật khẩu xác nhận không khớp.'); ok = false; }
      if (!ok) return;
      const btn = document.getElementById('pwSubmit');
      setBtnLoading(btn, true, 'Đang cập nhật…');
      try {
        await api.auth.changePassword(user.id, cur, np);
        setBtnLoading(btn, false); pwForm.reset();
        ui.toast('Đổi mật khẩu thành công. Hãy dùng mật khẩu mới cho lần đăng nhập sau.', 'success');
      } catch (err) {
        setBtnLoading(btn, false);
        if (err.code === 'INVALID' && /hiện tại/i.test(err.message || '')) fieldError(pwForm, 'current', err.message);
        else { const box = pwForm.querySelector('.form-error-box'); box.hidden = false; box.innerHTML = ui.icon('alert') + '<span>' + ui.esc(err.message || 'Không thể đổi mật khẩu.') + '</span>'; }
      }
    });
  });

  /* ================================ NOTIFICATIONS ================================ */
  CL.registerPage('notifications', async function (ctx) {
    const { root, user, api, ui } = ctx;
    const canCompose = ['teacher', 'admin'].includes(user.role);
    let filter = 'all';
    let items = [];
    let users = [];

    async function load() {
      items = await api.notifications.listFor(user);
      if (canCompose) users = (await api.users.list({ status: 'active' }));
      render();
    }
    function audienceLabel(n) {
      if (n.audience === 'user') { const u = users.find((x) => x.id === n.userId); return 'Gửi riêng' + (u ? ' · ' + u.name : ''); }
      return { all: 'Tất cả người dùng', student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' }[n.audience] || n.audience;
    }
    function render() {
      const unread = items.filter((n) => !n.read).length;
      const shown = filter === 'unread' ? items.filter((n) => !n.read) : items;
      root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Trung tâm thông báo</span><h1>Thông báo</h1><p>Cập nhật thông tin học tập, nhắc hạn, điểm số và các thông báo từ giảng viên hoặc quản trị viên.</p></div>' +
        '<div class="page-head-actions">' + (canCompose ? '<button type="button" class="btn btn-primary" id="composeBtn">' + ui.icon('send') + 'Soạn thông báo</button>' : '') + '<button type="button" class="btn btn-outline" id="markAllBtn"' + (unread === 0 ? ' disabled' : '') + '>' + ui.icon('checkCircle') + 'Đánh dấu tất cả đã đọc</button></div></div>' +
        '<div class="notif-toolbar"><div class="segmented" role="tablist" aria-label="Lọc thông báo"><button type="button" class="' + (filter === 'all' ? 'is-active' : '') + '" data-nf="all" role="tab" aria-selected="' + (filter === 'all') + '">' + ui.icon('list') + 'Tất cả (' + items.length + ')</button><button type="button" class="' + (filter === 'unread' ? 'is-active' : '') + '" data-nf="unread" role="tab" aria-selected="' + (filter === 'unread') + '">' + ui.icon('bell') + 'Chưa đọc (' + unread + ')</button></div><span class="result-count">Hiển thị ' + shown.length + ' / ' + items.length + ' thông báo</span></div>' +
        (shown.length ? '<div class="notif-list">' + shown.map((n) => {
          const cfg = ui.NOTIF_TYPE[n.type] || ui.NOTIF_TYPE.info;
          return '<article class="notif-item' + (n.read ? '' : ' unread') + '" data-notif="' + n.id + '">' +
            '<span class="notif-icon ' + cfg[2] + '">' + ui.icon(cfg[1]) + '</span>' +
            '<div class="notif-body"><div class="notif-body-head"><h3>' + ui.esc(n.title) + '</h3>' + (n.read ? '' : '<span class="badge badge-gold badge-dot">Chưa đọc</span>') + '</div><p>' + ui.esc(n.message) + '</p>' +
              '<div class="notif-meta"><span class="badge badge-' + cfg[2] + '">' + cfg[0] + '</span><span class="audience-info">' + ui.icon('users') + ' ' + ui.esc(audienceLabel(n)) + '</span><span>' + ui.icon('clock') + ' ' + ui.esc(ui.fmtRelative(n.createdAt)) + '</span></div>' +
              (n.link ? '<div class="mt-8"><button type="button" class="link-btn" data-notif-link="' + ui.esc(n.link) + '" data-notif-id="' + n.id + '">Mở nội dung liên quan' + ui.icon('arrowRight') + '</button></div>' : '') +
            '</div>' +
            '<div class="notif-actions">' + (n.read ? '' : '<button type="button" class="icon-btn" data-notif-read="' + n.id + '" aria-label="Đánh dấu đã đọc" title="Đánh dấu đã đọc">' + ui.icon('check') + '</button>') + (canCompose ? '<button type="button" class="icon-btn icon-btn-danger" data-notif-del="' + n.id + '" aria-label="Xóa thông báo" title="Xóa thông báo">' + ui.icon('trash') + '</button>' : '') + '</div>' +
          '</article>';
        }).join('') + '</div>' : ui.emptyState({ iconName: filter === 'unread' ? 'checkCircle' : 'bell', title: filter === 'unread' ? 'Bạn đã đọc hết thông báo' : 'Chưa có thông báo nào', text: filter === 'unread' ? 'Tất cả thông báo hiện đã được đánh dấu đã đọc. Các thông báo mới sẽ xuất hiện tại đây.' : canCompose ? 'Hãy soạn thông báo đầu tiên để gửi tới sinh viên hoặc đồng nghiệp.' : 'Khi giảng viên gửi thông báo hoặc hệ thống có cập nhật, chúng sẽ xuất hiện tại đây.', action: filter === 'unread' ? '<button type="button" class="btn btn-outline" id="emptyShowAll">Xem tất cả thông báo</button>' : (canCompose ? '<button type="button" class="btn btn-primary" id="emptyCompose">' + ui.icon('send') + 'Soạn thông báo</button>' : '') }));

      const showAll = document.getElementById('emptyShowAll'); if (showAll) showAll.addEventListener('click', () => { filter = 'all'; render(); });
      const emptyCompose = document.getElementById('emptyCompose'); if (emptyCompose) emptyCompose.addEventListener('click', openCompose);
      root.querySelectorAll('[data-nf]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.nf; render(); }));
      const markAllBtn = document.getElementById('markAllBtn');
      if (markAllBtn) markAllBtn.addEventListener('click', async () => {
        await api.notifications.markAllRead(user); await ui.refreshUnread(user); ui.toast('Đã đánh dấu tất cả thông báo là đã đọc.', 'success'); await load();
      });
      const composeBtn = document.getElementById('composeBtn'); if (composeBtn) composeBtn.addEventListener('click', openCompose);
      root.querySelectorAll('[data-notif-read]').forEach((b) => b.addEventListener('click', async () => {
        try { await api.notifications.markRead(Number(b.dataset.notifRead), user.id); await ui.refreshUnread(user); await load(); } catch (err) { ui.toast(err.message || 'Không thể cập nhật thông báo.', 'error'); }
      }));
      root.querySelectorAll('[data-notif-link]').forEach((b) => b.addEventListener('click', async () => {
        try { await api.notifications.markRead(Number(b.dataset.notifId), user.id); } catch (err) { /* ignore */ }
        window.location.href = b.dataset.notifLink;
      }));
      root.querySelectorAll('[data-notif-del]').forEach((b) => b.addEventListener('click', async () => {
        const item = items.find((n) => n.id === Number(b.dataset.notifDel));
        const ok = await ui.confirmDialog({ title: 'Xóa thông báo?', message: 'Thông báo “' + (item ? item.title : '') + '” sẽ bị xóa khỏi hệ thống. Hành động này không thể hoàn tác.', confirmText: 'Xóa thông báo', tone: 'danger' });
        if (!ok) return;
        try { await api.notifications.delete(Number(b.dataset.notifDel), user); await ui.refreshUnread(user); ui.toast('Đã xóa thông báo.', 'success'); await load(); } catch (err) { ui.toast(err.message || 'Không thể xóa thông báo.', 'error'); }
      }));
    }

    function openCompose() {
      if (!canCompose) return;
      const userOptions = users.map((u) => '<option value="' + u.id + '">' + ui.esc(u.name + ' · ' + ui.roleLabel(u.role) + ' · ' + u.email) + '</option>').join('');
      const ref = ui.openModal({
        title: 'Soạn thông báo mới', subtitle: 'Thông báo sẽ hiển thị ngay tới nhóm người nhận được chọn.', size: 'md',
        body: '<form id="composeForm" novalidate><div class="form-error-box mb-12" role="alert" hidden></div>' +
          '<div class="stack-sm">' +
            '<div class="field" data-field="title"><label class="label" for="cmpTitle">Tiêu đề <span class="req">*</span></label><input class="input" id="cmpTitle" name="title" maxlength="120" placeholder="Ví dụ: Nhắc nộp bài tập tình huống tuần này"><span class="field-error"></span></div>' +
            '<div class="grid grid-2" style="gap:12px">' +
              '<div class="field" data-field="audience"><label class="label" for="cmpAudience">Đối tượng nhận <span class="req">*</span></label><select class="select" id="cmpAudience" name="audience">' + (user.role === 'admin' ? '<option value="all">Tất cả người dùng</option><option value="student">Tất cả sinh viên</option><option value="teacher">Tất cả giảng viên</option><option value="admin">Quản trị viên</option>' : '<option value="student">Sinh viên (lớp phụ trách)</option><option value="all">Tất cả người dùng</option><option value="teacher">Giảng viên</option>') + '<option value="user">Một người dùng cụ thể</option></select><span class="field-error"></span></div>' +
              '<div class="field" data-field="type"><label class="label" for="cmpType">Loại thông báo</label><select class="select" id="cmpType" name="type">' + Object.keys(ui.NOTIF_TYPE).map((k) => '<option value="' + k + '"' + (k === 'info' ? ' selected' : '') + '>' + ui.NOTIF_TYPE[k][0] + '</option>').join('') + '</select></div>' +
            '</div>' +
            '<div class="field" id="cmpUserField" hidden><label class="label" for="cmpUser">Người nhận cụ thể <span class="req">*</span></label><select class="select" id="cmpUser" name="userId">' + userOptions + '</select><span class="field-error"></span></div>' +
            '<div class="field" data-field="message"><label class="label" for="cmpMessage">Nội dung <span class="req">*</span></label><textarea class="textarea" id="cmpMessage" name="message" maxlength="600" placeholder="Nhập nội dung thông báo chi tiết (tối thiểu 10 ký tự)…"></textarea><div class="row-between"><span class="field-error"></span><span class="char-count" id="cmpCount">0/600</span></div></div>' +
            '<div class="field" data-field="link"><label class="label" for="cmpLink">Liên kết đến trang trong CaseLaw</label><input class="input" id="cmpLink" name="link" placeholder="Ví dụ: student-exercise.html?exercise=1" maxlength="90"><span class="field-hint">Không bắt buộc. Chỉ dùng tên tệp .html trong hệ thống (không nhập http://).</span><span class="field-error"></span></div>' +
          '</div></form>',
        footer: '<button type="button" class="btn btn-ghost" data-modal-close>Hủy bỏ</button><button type="submit" form="composeForm" class="btn btn-primary" id="cmpSubmit">' + ui.icon('send') + 'Gửi thông báo</button>',
        onMount(modalEl) {
          const form = modalEl.querySelector('#composeForm');
          const aud = form.audience; const userField = modalEl.querySelector('#cmpUserField');
          aud.addEventListener('change', () => { userField.hidden = aud.value !== 'user'; });
          form.message.addEventListener('input', () => { modalEl.querySelector('#cmpCount').textContent = form.message.value.length + '/600'; });
          form.addEventListener('submit', async (e) => {
            e.preventDefault(); clearErrors(form);
            const data = { title: form.title.value.trim(), message: form.message.value.trim(), audience: aud.value, type: form.type.value, link: form.link.value.trim(), userId: form.userId ? form.userId.value : undefined };
            let ok = true;
            if (data.title.length < 5) { fieldError(form, 'title', 'Tiêu đề cần tối thiểu 5 ký tự.'); ok = false; }
            if (data.message.length < 10) { fieldError(form, 'message', 'Nội dung cần tối thiểu 10 ký tự.'); ok = false; }
            if (data.link && !/^[a-z0-9_-]+\.html(\?[a-z0-9_=&%-]*)?$/i.test(data.link)) { fieldError(form, 'link', 'Liên kết chỉ gồm tên tệp .html (ví dụ student-exercise.html?exercise=1).'); ok = false; }
            if (!ok) return;
            const btn = modalEl.querySelector('#cmpSubmit'); setBtnLoading(btn, true, 'Đang gửi…');
            try {
              await api.notifications.create(data, user);
              ref.close(); ui.toast('Đã gửi thông báo tới ' + audienceLabel({ audience: data.audience, userId: Number(data.userId) }) + '.', 'success');
              filter = 'all'; await load(); await ui.refreshUnread(user);
            } catch (err) { setBtnLoading(btn, false); showFormError(form, err.message || 'Không thể gửi thông báo.'); }
          });
        }
      });
    }
    await load();
  });
})();
