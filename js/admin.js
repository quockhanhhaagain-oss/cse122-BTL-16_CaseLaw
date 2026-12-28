/* CaseLaw — Không gian quản trị: tổng quan, người dùng & cấu hình hệ thống */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;
  const esc = ui.esc;
  const ic = ui.icon;

  /* ------------------------------ Shared form helpers ------------------------------ */
  function fieldWrap(form, name) { return form.querySelector('[data-field="' + name + '"]'); }
  function clearFieldError(form, name) {
    const wrap = fieldWrap(form, name);
    if (!wrap) return;
    wrap.classList.remove('has-error');
    const err = wrap.querySelector('.field-error');
    if (err) err.textContent = '';
  }
  function setFieldError(form, name, msg) {
    const wrap = fieldWrap(form, name);
    if (!wrap) return false;
    wrap.classList.add('has-error');
    const err = wrap.querySelector('.field-error');
    if (err) err.textContent = msg;
    return true;
  }
  function clearFormErrors(form) {
    form.querySelectorAll('.field.has-error').forEach((el) => el.classList.remove('has-error'));
    form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
    showFormError(form, '');
  }
  function showFormError(form, msg) {
    const box = form.querySelector('.form-error-box');
    if (!box) return;
    if (!box.dataset.orig) box.dataset.orig = box.innerHTML;
    if (msg) {
      box.hidden = false;
      box.innerHTML = ic('alert') + '<span>' + esc(msg) + '</span>';
    } else {
      box.hidden = true;
      box.innerHTML = box.dataset.orig;
    }
  }
  function focusFirstError(form) {
    const target = form.querySelector('.field.has-error input:not([type="hidden"]):not(:disabled), .field.has-error textarea:not(:disabled), .field.has-error select:not(:disabled)');
    if (target) { try { target.focus(); } catch (err) { /* ignore */ } }
  }
  function optionsHTML(pairs, current) {
    return pairs.map((p) => '<option value="' + esc(String(p[0])) + '"' + (String(p[0]) === String(current == null ? '' : current) ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('');
  }
  function modalField(name, label, control, hint, span) {
    const fieldId = control.match(/\bid="([^"]+)"/)[1];
    return '<div class="field' + (span ? ' span-2' : '') + '" data-field="' + name + '"><label class="label" for="' + fieldId + '">' + label + '</label>' + control + (hint ? '<span class="field-hint">' + hint + '</span>' : '') + '<span class="field-error"></span></div>';
  }

  /* ==========================================================================
     QUẢN TRỊ — TỔNG QUAN HỆ THỐNG
     ========================================================================== */
  CL.registerPage('admin-dashboard', async function (ctx) {
    const { root, user, api } = ctx;
    let data = null;

    function contentIcon(item) {
      const map = { briefcase: 'briefcase', 'book-open': 'book', 'clipboard-check': 'exercise', scale: 'scale' };
      return map[item.icon] || 'folder';
    }
    function pendingHTML(rows) {
      if (!rows.length) return '<div class="inline-note green">' + ic('checkCircle') + '<span>Không có tài khoản nào đang chờ duyệt. Mọi đăng ký mới đã được xử lý.</span></div>';
      return rows.map((u) => '<div class="pending-user-row">' + ui.avatar(u, 'sm') +
        '<div class="pu-info"><strong>' + esc(u.name) + '</strong><span>' + esc(u.email) + (u.code ? ' · ' + esc(u.code) : '') + ' · Đăng ký ' + esc(ui.fmtRelative(u.joinedAt)) + '</span></div>' +
        '<div class="row" style="gap:6px"><button type="button" class="btn btn-success-soft btn-sm" data-approve-user="' + u.id + '">' + ic('check') + 'Phê duyệt</button><button type="button" class="btn btn-danger-soft btn-sm" data-reject-user="' + u.id + '">' + ic('close') + 'Từ chối</button></div>' +
      '</div>').join('');
    }
    function contentHTML(items) {
      if (!items.length) return '<p class="text-sm text-muted">Chưa có nội dung học tập nào.</p>';
      return items.map((it) => {
        const pct = it.total ? Math.round(it.published * 100 / it.total) : 0;
        return '<div class="mini-sub-row">' +
          '<span class="card-icon sm">' + ic(contentIcon(it)) + '</span>' +
          '<div class="ms-body"><strong>' + esc(it.label) + '</strong><span>' + esc(it.note || '') + ' · ' + it.published + '/' + it.total + ' đã xuất bản</span><div class="mt-4" style="max-width:280px">' + ui.progressBar(pct, pct >= 80 ? 'green' : pct >= 50 ? 'blue' : 'gold') + '</div></div>' +
          (it.href ? '<a class="btn btn-ghost btn-sm" href="' + esc(it.href) + '">Mở' + ic('arrowRight') + '</a>' : '') +
        '</div>';
      }).join('');
    }
    function activityHTML(rows) {
      if (!rows.length) return '<p class="text-sm text-muted">Chưa có hoạt động nào được ghi nhận.</p>';
      return '<div class="timeline">' + rows.map((a) => '<div class="timeline-item"><div class="timeline-avatar">' + ui.avatar(a.actorName || 'Hệ thống', 'sm') + '</div><div class="timeline-body"><p><strong>' + esc(a.actorName || 'Hệ thống') + '</strong> ' + esc(a.action) + '</p><time>' + esc(ui.fmtRelative(a.createdAt)) + ' · ' + esc(ui.roleLabel(a.actorRole) || 'Hệ thống') + '</time></div></div>').join('') + '</div>';
    }
    function donutCard(title, subtitle, segments, total) {
      return '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('pieChart') + ' ' + title + '</h3><p>' + subtitle + '</p></div></div>' +
        '<div style="display:flex;justify-content:center;margin:2px 0 12px">' + ui.donutChart(segments, { centerTop: String(total), centerBottom: 'tài khoản' }) + '</div>' +
        ui.legendList(segments, total) + '</div>';
    }
    function shortcutHTML(href, iconName, title, desc) {
      return '<a class="admin-shortcut" href="' + href + '"><span class="card-icon sm">' + ic(iconName) + '</span><div><strong>' + title + '</strong><span>' + desc + '</span></div></a>';
    }

    function render() {
      const { ana, info } = data;
      const c = ana.counts;
      const settings = ana.settings || {};
      const pendingCount = ana.pendingUsers.length;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Quản trị hệ thống · Tổng quan vận hành</span><h1>Xin chào, ' + esc(user.name) + '</h1><p>Trung tâm điều hành CaseLaw: theo dõi người dùng, phê duyệt tài khoản mới, kiểm tra nội dung học tập và tình trạng dữ liệu của hệ thống.</p></div>' +
          '<div class="page-head-actions"><a class="btn btn-outline" href="admin-config.html">' + ic('settings') + 'Cấu hình hệ thống</a><a class="btn btn-primary" href="admin-user.html">' + ic('users') + 'Quản lý người dùng</a></div></div>' +
        (pendingCount ? '<div class="pending-strip"><div class="ps-left"><span class="ps-ico">' + ic('userPlus') + '</span><div><strong>Có ' + pendingCount + ' tài khoản mới đang chờ phê duyệt</strong><span>Người dùng đăng ký mới ở trạng thái “Chờ duyệt” và chưa thể đăng nhập cho đến khi bạn phê duyệt hoặc từ chối.</span></div></div><a class="btn btn-primary btn-sm" href="admin-user.html?status=pending">Xem tài khoản chờ duyệt' + ic('arrowRight') + '</a></div>' : '') +
        '<div class="grid grid-4 mb-20">' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tổng người dùng</span><span class="card-icon sm">' + ic('users') + '</span></div><div class="stat-value">' + c.users + '</div><div class="stat-meta">' + c.activeUsers + ' đang hoạt động · ' + c.pendingUsers + ' chờ duyệt · ' + c.lockedUsers + ' tạm khóa</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tình huống &amp; lý thuyết</span><span class="card-icon sm blue">' + ic('briefcase') + '</span></div><div class="stat-value">' + c.publishedCases + '</div><div class="stat-meta">' + c.draftCases + ' tình huống nháp · ' + c.publishedTopics + ' chương lý thuyết đã xuất bản</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Bài tập &amp; trắc nghiệm</span><span class="card-icon sm gold">' + ic('exercise') + '</span></div><div class="stat-value">' + c.exercises + '</div><div class="stat-meta">' + c.quizzes + ' bộ trắc nghiệm đang mở · ' + c.submissions + ' bài đã nộp</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Kho văn bản pháp luật</span><span class="card-icon sm green">' + ic('scale') + '</span></div><div class="stat-value">' + c.rules + '</div><div class="stat-meta">' + c.allRules + ' điều luật trong kho · ' + ana.dbsize.kb + ' KB dữ liệu LocalStorage</div></div>' +
        '</div>' +
        '<div class="dash-grid">' +
          '<div class="stack">' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('userPlus') + ' Phê duyệt tài khoản mới</h3><p>Danh sách đăng ký đang ở trạng thái “Chờ duyệt” — phê duyệt để kích hoạt hoặc từ chối.</p></div><span class="tag ' + (pendingCount ? 'tag-amber' : 'tag-green') + '">' + ic('clock') + pendingCount + ' chờ duyệt</span></div>' + pendingHTML(ana.pendingUsers) + '</div>' +
            '<div class="grid grid-2">' +
              donutCard('Phân bố vai trò', c.users + ' tài khoản theo vai trò', ana.roleDistribution, c.users) +
              donutCard('Trạng thái tài khoản', c.users + ' tài khoản theo trạng thái', ana.statusDistribution, c.users) +
            '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('layers') + ' Nội dung học tập theo mức độ xuất bản</h3><p>So sánh số lượng đã xuất bản trên tổng số nội dung của từng loại</p></div><span class="tag tag-blue">' + ana.content.length + ' nhóm nội dung</span></div>' + contentHTML(ana.content) + '</div>' +
          '</div>' +
          '<div class="stack">' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('zap') + ' Truy cập nhanh</h3><p>Các tác vụ quản trị thường dùng</p></div></div>' +
              '<div class="admin-shortcuts">' +
                shortcutHTML('admin-user.html', 'users', 'Quản lý người dùng', 'Duyệt, khóa, phân quyền tài khoản') +
                shortcutHTML('admin-config.html', 'settings', 'Cấu hình chung', 'Thông tin khóa học, đăng ký, bảo trì') +
                shortcutHTML('admin-config.html?tab=rules', 'scale', 'Kho điều luật', 'Bổ sung, cập nhật văn bản pháp luật') +
                shortcutHTML('index.html', 'external', 'Trang công khai', 'Kiểm tra giao diện người học') +
              '</div>' +
            '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('clock') + ' Nhật ký hoạt động gần đây</h3><p>10 thao tác mới nhất trên hệ thống</p></div><span class="tag">' + ic('list') + 'Nhật ký</span></div>' + activityHTML(ana.recentActivity) + '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('config') + ' Thông tin dữ liệu &amp; cấu hình</h3><p>Trạng thái lưu trữ mô phỏng trên trình duyệt</p></div></div>' +
              '<div class="kv-grid">' +
                '<div class="kv-item"><span class="kv-label">Phiên bản dữ liệu</span><span class="kv-value">' + esc(info.version || '—') + '</span></div>' +
                '<div class="kv-item"><span class="kv-label">Thời điểm khởi tạo</span><span class="kv-value">' + esc(ui.fmtDateTime(info.generatedAt)) + '</span></div>' +
                '<div class="kv-item"><span class="kv-label">Dung lượng lưu trữ</span><span class="kv-value">' + esc(ui.fmtBytes(ana.dbsize.bytes)) + ' · ' + ana.dbsize.kb + ' KB</span></div>' +
                '<div class="kv-item"><span class="kv-label">Chế độ bảo trì</span><span class="kv-value">' + (settings.maintenanceMode ? ui.badge('Đang bật', 'amber') : ui.badge('Đang tắt', 'green')) + '</span></div>' +
                '<div class="kv-item"><span class="kv-label">Đăng ký tài khoản</span><span class="kv-value">' + (settings.allowRegistration ? 'Đang mở' : 'Đang đóng') + (settings.requireApproval ? ' · cần phê duyệt' : ' · tự kích hoạt') + '</span></div>' +
                '<div class="kv-item"><span class="kv-label">Điểm đạt</span><span class="kv-value">' + esc(String(settings.passScore)) + '/10 · ' + esc(settings.courseCode || '') + '</span></div>' +
              '</div>' +
              '<div class="mt-16"><a class="btn btn-outline btn-sm btn-block" href="admin-config.html">' + ic('settings') + 'Mở trang cấu hình' + ic('arrowRight') + '</a></div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    async function refresh() {
      const [ana, info] = await Promise.all([api.analytics.admin(), api.system.info()]);
      data = { ana, info };
      render();
    }
    async function approveUser(id, btn) {
      const target = data && data.ana.pendingUsers.find((u) => u.id === id);
      if (btn) btn.disabled = true;
      try {
        await api.users.setStatus(id, 'active', user);
        ui.toast('Đã phê duyệt tài khoản ' + (target ? target.name : '#' + id) + '. Người dùng có thể đăng nhập ngay.', 'success');
        await refresh();
      } catch (err) {
        if (btn) btn.disabled = false;
        ui.toast((err && err.message) || 'Không thể phê duyệt tài khoản.', 'error');
      }
    }
    async function rejectUser(id, btn) {
      const target = data && data.ana.pendingUsers.find((u) => u.id === id);
      const ok = await ui.confirmDialog({
        title: 'Từ chối tài khoản đăng ký?', tone: 'danger', iconName: 'close', confirmText: 'Từ chối đăng ký', cancelText: 'Giữ lại',
        message: 'Tài khoản của ' + (target ? target.name : 'người dùng') + ' sẽ chuyển sang trạng thái “Từ chối” và không thể đăng nhập vào hệ thống.',
        details: '<div class="text-sm text-muted">' + ic('info') + ' Bạn vẫn có thể kích hoạt lại tài khoản này sau tại trang Quản lý người dùng.</div>'
      });
      if (!ok) return;
      if (btn) btn.disabled = true;
      try {
        await api.users.setStatus(id, 'rejected', user);
        ui.toast('Đã từ chối tài khoản ' + (target ? target.name : '#' + id) + '.', 'info');
        await refresh();
      } catch (err) {
        if (btn) btn.disabled = false;
        ui.toast((err && err.message) || 'Không thể từ chối tài khoản.', 'error');
      }
    }
    async function onRootClick(e) {
      const approve = e.target.closest('[data-approve-user]');
      if (approve) { await approveUser(Number(approve.dataset.approveUser), approve); return; }
      const reject = e.target.closest('[data-reject-user]');
      if (reject) { await rejectUser(Number(reject.dataset.rejectUser), reject); return; }
      if (e.target.closest('#adminDashRetry')) await init();
    }
    async function init() {
      root.innerHTML = ui.loadingState('Đang tổng hợp dữ liệu quản trị…', true);
      try {
        await refresh();
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu quản trị.', 'adminDashRetry');
      }
    }
    root.addEventListener('click', onRootClick);
    await init();
  });

  /* ==========================================================================
     QUẢN TRỊ — QUẢN LÝ NGƯỜI DÙNG
     ========================================================================== */
  CL.registerPage('admin-user', async function (ctx) {
    const { root, user, api } = ctx;
    const state = { users: [], filter: { search: '', role: 'all', status: 'all', sort: 'default' } };
    const ROLES = ['student', 'teacher', 'admin'];
    const STATUSES = ['active', 'pending', 'locked', 'rejected'];
    const statusParam = ui.param('status');
    if (STATUSES.includes(statusParam)) state.filter.status = statusParam;

    function setStatusFilter(value) {
      state.filter.status = value;
      const url = new URL(location.href);
      if (value === 'all') url.searchParams.delete('status');
      else url.searchParams.set('status', value);
      history.replaceState(null, '', url);
    }

    async function reloadUsers() {
      state.users = await api.users.list();
      renderTable();
      updateCounts();
    }
    function updateCounts() {
      const total = state.users.length;
      const pending = state.users.filter((u) => u.status === 'pending').length;
      const active = state.users.filter((u) => u.status === 'active').length;
      const t1 = document.getElementById('userTotalTag'); if (t1) t1.innerHTML = ic('users') + total + ' tài khoản';
      const t2 = document.getElementById('userPendingTag'); if (t2) t2.innerHTML = ic('clock') + pending + ' chờ duyệt';
      const t3 = document.getElementById('userActiveTag'); if (t3) t3.innerHTML = ic('checkCircle') + active + ' đang hoạt động';
    }
    function filtered() {
      const q = state.filter.search.trim().toLowerCase();
      const rows = state.users.filter((u) => {
        if (state.filter.role !== 'all' && u.role !== state.filter.role) return false;
        if (state.filter.status !== 'all' && u.status !== state.filter.status) return false;
        if (!q) return true;
        return [u.name, u.email, u.code, u.className, u.phone, u.bio].join(' ').toLowerCase().includes(q);
      });
      if (state.filter.sort === 'az' || state.filter.sort === 'za') {
        const dir = state.filter.sort === 'az' ? 1 : -1;
        // Sắp xếp trên bản sao để state.users giữ nguyên thứ tự gốc cho lựa chọn "Mặc định".
        // localeCompare với 'vi' xếp đúng tên có dấu/thanh điệu tiếng Việt, không xếp theo mã Unicode thô.
        return rows.slice().sort((a, b) => {
          const byName = String(a.name || '').localeCompare(String(b.name || ''), 'vi');
          if (byName) return dir * byName;
          return dir * String(a.email || '').localeCompare(String(b.email || ''), 'vi');
        });
      }
      return rows;
    }
    function actionButtons(u) {
      const isSelf = u.id === user.id;
      const btns = [];
      if (u.status === 'pending') {
        btns.push('<button type="button" class="icon-btn" data-approve-user="' + u.id + '" title="Phê duyệt tài khoản" aria-label="Phê duyệt tài khoản ' + esc(u.name) + '" style="color:var(--green)">' + ic('checkCircle') + '</button>');
        btns.push('<button type="button" class="icon-btn icon-btn-danger" data-reject-user="' + u.id + '" title="Từ chối tài khoản" aria-label="Từ chối tài khoản ' + esc(u.name) + '">' + ic('close') + '</button>');
      } else if (u.status === 'active') {
        if (!isSelf) btns.push('<button type="button" class="icon-btn" data-lock-user="' + u.id + '" title="Tạm khóa tài khoản" aria-label="Tạm khóa tài khoản ' + esc(u.name) + '">' + ic('lock') + '</button>');
      } else if (u.status === 'locked') {
        btns.push('<button type="button" class="icon-btn" data-unlock-user="' + u.id + '" title="Mở khóa tài khoản" aria-label="Mở khóa tài khoản ' + esc(u.name) + '" style="color:var(--green)">' + ic('unlock') + '</button>');
      } else if (u.status === 'rejected') {
        btns.push('<button type="button" class="icon-btn" data-approve-user="' + u.id + '" title="Kích hoạt lại tài khoản" aria-label="Kích hoạt lại tài khoản ' + esc(u.name) + '" style="color:var(--green)">' + ic('checkCircle') + '</button>');
      }
      btns.push('<button type="button" class="icon-btn" data-edit-user="' + u.id + '" title="Chỉnh sửa tài khoản" aria-label="Chỉnh sửa tài khoản ' + esc(u.name) + '">' + ic('edit') + '</button>');
      if (!isSelf) btns.push('<button type="button" class="icon-btn icon-btn-danger" data-del-user="' + u.id + '" title="Xóa tài khoản" aria-label="Xóa tài khoản ' + esc(u.name) + '">' + ic('trash') + '</button>');
      return btns.join('');
    }
    function rowHTML(u) {
      const isSelf = u.id === user.id;
      const last = u.lastActiveAt ? ui.fmtRelative(u.lastActiveAt) : '—';
      return '<tr>' +
        '<td><div class="student-name-cell">' + ui.avatar(u, 'sm') + '<div><strong>' + esc(u.name) + (isSelf ? ' <span class="tag tag-gold" style="padding:1px 6px;font-size:.66rem">Bạn</span>' : '') + '</strong><span>' + esc(u.email) + '</span></div></div></td>' +
        '<td>' + ui.roleBadge(u.role) + '</td>' +
        '<td>' + ui.statusBadge(ui.USER_STATUS, u.status) + '</td>' +
        '<td>' + (u.code ? '<div class="cell-title">' + esc(u.code) + '</div>' : '—') + (u.className ? '<div class="cell-sub">' + esc(u.className) + '</div>' : '') + '</td>' +
        '<td>' + (u.phone ? '<div class="cell-title" style="font-weight:500">' + esc(u.phone) + '</div>' : '<span class="text-muted">—</span>') + '</td>' +
        '<td><div class="cell-title" style="font-weight:500">' + esc(last) + '</div>' + (u.joinedAt ? '<div class="cell-sub">Tham gia ' + esc(ui.fmtDate(u.joinedAt)) + '</div>' : '') + '</td>' +
        '<td class="right"><div class="cell-actions">' + actionButtons(u) + '</div></td>' +
      '</tr>';
    }
    function renderTable() {
      const body = document.getElementById('userTableBody');
      const countEl = document.getElementById('userResultCount');
      if (!body) return;
      const rows = filtered();
      if (countEl) countEl.textContent = rows.length + ' / ' + state.users.length + ' tài khoản';
      if (!state.users.length) {
        body.innerHTML = '<tr><td colspan="7">' + ui.emptyState({ iconName: 'users', title: 'Chưa có người dùng nào', text: 'Tạo tài khoản đầu tiên để bắt đầu quản lý hệ thống.', action: '<button type="button" class="btn btn-primary" data-empty-new-user>' + ic('plus') + 'Thêm người dùng</button>' }) + '</td></tr>';
        return;
      }
      if (!rows.length) {
        body.innerHTML = '<tr><td colspan="7">' + ui.emptyState({ iconName: 'search', title: 'Không tìm thấy người dùng phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc vai trò / trạng thái để xem toàn bộ tài khoản.', action: '<button type="button" class="btn btn-outline" data-clear-user-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' }) + '</td></tr>';
        return;
      }
      body.innerHTML = rows.map(rowHTML).join('');
    }

    function openUserModal(existing) {
      const isEdit = !!existing;
      const u = existing || {};
      const isSelf = isEdit && existing.id === user.id;
      const roleOptions = optionsHTML(ROLES.map((r) => [r, ui.roleLabel(r)]), isEdit ? u.role : 'student');
      const statusOptions = optionsHTML(STATUSES.map((s) => [s, (ui.USER_STATUS[s] || [s])[0]]), isEdit ? u.status : 'active');
      const body =
        '<form id="userForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="form-grid">' +
            modalField('name', 'Họ và tên <span class="req">*</span>', '<input class="input" id="name" type="text" maxlength="120" autocomplete="off" value="' + esc(u.name || '') + '" placeholder="Ví dụ: Nguyễn Văn An">', 'Tối thiểu 3 ký tự.', false) +
            modalField('email', 'Email đăng nhập <span class="req">*</span>', '<input class="input" id="email" type="email" maxlength="160" autocomplete="off" value="' + esc(u.email || '') + '" placeholder="ten@caselaw.edu.vn">', 'Mỗi email chỉ dùng cho một tài khoản.', false) +
            modalField('role', 'Vai trò <span class="req">*</span>', '<select class="select" id="role"' + (isSelf ? ' disabled' : '') + '>' + roleOptions + '</select>', isSelf ? 'Không thể tự thay đổi vai trò của chính mình tại đây.' : 'Phân quyền truy cập theo vai trò.', false) +
            modalField('status', 'Trạng thái tài khoản <span class="req">*</span>', '<select class="select" id="status"' + (isSelf ? ' disabled' : '') + '>' + statusOptions + '</select>', isSelf ? 'Không thể tự thay đổi trạng thái tài khoản đang đăng nhập.' : 'Chỉ tài khoản “Đang hoạt động” mới đăng nhập được.', false) +
            modalField('code', 'Mã sinh viên / mã cán bộ', '<input class="input" id="code" type="text" maxlength="20" autocomplete="off" value="' + esc(u.code || '') + '" placeholder="Ví dụ: 2551271166">', 'Không bắt buộc. Dùng để tra cứu và liên kết điểm số.', false) +
            modalField('className', 'Lớp', '<input class="input" id="className" type="text" maxlength="60" autocomplete="off" value="' + esc(u.className || '') + '" placeholder="Ví dụ: 67ANM1">', '', false) +
            modalField('phone', 'Số điện thoại', '<input class="input" id="phone" type="tel" maxlength="20" autocomplete="off" value="' + esc(u.phone || '') + '" placeholder="Ví dụ: 0912 345 678">', 'Không bắt buộc. Từ 8 đến 20 ký tự số, khoảng trắng, dấu + ( ) . -', false) +
            modalField('password', isEdit ? 'Mật khẩu mới (nếu đổi)' : 'Mật khẩu ban đầu <span class="req">*</span>', '<input class="input" id="password" type="password" maxlength="64" autocomplete="new-password" placeholder="' + (isEdit ? 'Để trống nếu giữ nguyên mật khẩu hiện tại' : 'Tối thiểu 8 ký tự, gồm chữ cái và chữ số') + '">', isEdit ? 'Chỉ nhập khi muốn đặt lại mật khẩu cho người dùng.' : 'Tối thiểu 8 ký tự, có ít nhất một chữ cái và một chữ số.', false) +
            modalField('bio', 'Giới thiệu ngắn', '<textarea class="textarea textarea-sm" id="bio" maxlength="400" rows="2" placeholder="Ví dụ: Sinh viên lớp 67ANM1, yêu thích luật hợp đồng…">' + esc(u.bio || '') + '</textarea>', 'Tối đa 400 ký tự.', true) +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="userSaveBtn">' + ic('save') + (isEdit ? 'Lưu thay đổi' : 'Tạo tài khoản') + '</button></div>' +
        '</form>';

      ui.openModal({
        title: isEdit ? 'Chỉnh sửa tài khoản' : 'Thêm người dùng mới',
        subtitle: isEdit ? (u.name + ' · ' + u.email) : 'Tạo tài khoản thủ công cho giảng viên, sinh viên hoặc quản trị viên',
        size: 'lg',
        body,
        onMount(el) {
          const form = el.querySelector('#userForm');
          const saveBtn = el.querySelector('#userSaveBtn');
          let saving = false;
          form.querySelectorAll('input, select, textarea').forEach((inp) => inp.addEventListener('input', () => {
            const f = inp.closest('.field'); if (f && f.dataset.field) clearFieldError(form, f.dataset.field);
          }));
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            const val = (id) => el.querySelector('#' + id).value.trim();
            const name = val('name');
            const email = val('email');
            const role = el.querySelector('#role').value;
            const status = el.querySelector('#status').value;
            const code = val('code');
            const className = val('className');
            const phone = val('phone');
            const bio = val('bio');
            const password = el.querySelector('#password').value;
            let bad = null;
            const mark = (name2, msg) => { setFieldError(form, name2, msg); if (!bad) bad = name2; };
            if (name.length < 3) mark('name', 'Họ và tên cần tối thiểu 3 ký tự.');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) mark('email', 'Địa chỉ email không đúng định dạng.');
            if (phone && !/^[0-9+\s().-]{8,20}$/.test(phone)) mark('phone', 'Số điện thoại không hợp lệ (8–20 ký tự số, khoảng trắng hoặc + ( ) . -).');
            if (bio.length > 400) mark('bio', 'Giới thiệu tối đa 400 ký tự.');
            if (!isEdit && !password) mark('password', 'Hãy nhập mật khẩu ban đầu cho tài khoản.');
            else if ((!isEdit || password) && password) {
              const issue = api.auth.passwordIssue ? api.auth.passwordIssue(password) : (password.length < 8 ? 'Mật khẩu cần tối thiểu 8 ký tự.' : '');
              if (issue) mark('password', issue);
            }
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu.');
              focusFirstError(form);
              return;
            }
            const payload = { name, email, role, status, code, className, phone, bio };
            if (!isEdit || password) payload.password = password;
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const saved = isEdit ? await api.users.update(existing.id, payload, user) : await api.users.create(payload, user);
              ui.closeModal();
              ui.toast(isEdit ? 'Đã cập nhật tài khoản ' + saved.name + '.' : 'Đã tạo tài khoản ' + saved.name + ' (' + ui.roleLabel(saved.role) + ').', 'success');
              await reloadUsers();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              const msg = (err && err.message) || 'Không thể lưu tài khoản. Vui lòng thử lại.';
              if (err && err.code === 'CONFLICT') { setFieldError(form, 'email', 'Email này đã được sử dụng cho tài khoản khác.'); focusFirstError(form); }
              showFormError(form, msg);
            }
          });
        }
      });
    }

    async function setStatusAction(u, status, btn) {
      if (btn) btn.disabled = true;
      try {
        await api.users.setStatus(u.id, status, user);
        ui.toast('Đã chuyển tài khoản ' + u.name + ' sang trạng thái “' + ((ui.USER_STATUS[status] || [status])[0]) + '”.', 'success');
        await reloadUsers();
      } catch (err) {
        if (btn) btn.disabled = false;
        ui.toast((err && err.message) || 'Không thể cập nhật trạng thái tài khoản.', 'error');
      }
    }

    async function onRootClick(e) {
      if (e.target.closest('#newUserBtn') || e.target.closest('[data-empty-new-user]')) { openUserModal(null); return; }
      if (e.target.closest('[data-clear-user-filter]')) {
        state.filter = { search: '', role: 'all', status: 'all', sort: 'default' };
        setStatusFilter('all');
        const s = document.getElementById('userSearch'); if (s) s.value = '';
        const r = document.getElementById('userRoleFilter'); if (r) r.value = 'all';
        const st = document.getElementById('userStatusFilter'); if (st) st.value = 'all';
        const so = document.getElementById('userSort'); if (so) so.value = 'default';
        renderTable();
        return;
      }
      const editBtn = e.target.closest('[data-edit-user]');
      if (editBtn) { const u = state.users.find((x) => x.id === Number(editBtn.dataset.editUser)); if (u) openUserModal(u); return; }
      const approveBtn = e.target.closest('[data-approve-user]');
      if (approveBtn) {
        const u = state.users.find((x) => x.id === Number(approveBtn.dataset.approveUser));
        if (u) await setStatusAction(u, 'active', approveBtn);
        return;
      }
      const rejectBtn = e.target.closest('[data-reject-user]');
      if (rejectBtn) {
        const u = state.users.find((x) => x.id === Number(rejectBtn.dataset.rejectUser));
        if (!u) return;
        const ok = await ui.confirmDialog({
          title: 'Từ chối tài khoản?', tone: 'danger', iconName: 'close', confirmText: 'Từ chối tài khoản', cancelText: 'Giữ lại',
          message: 'Tài khoản của ' + u.name + ' (' + u.email + ') sẽ chuyển sang trạng thái “Từ chối” và không thể đăng nhập.',
          details: '<div class="text-sm text-muted">' + ic('info') + ' Bạn vẫn có thể kích hoạt lại tài khoản này bất cứ lúc nào.</div>'
        });
        if (ok) await setStatusAction(u, 'rejected', rejectBtn);
        return;
      }
      const lockBtn = e.target.closest('[data-lock-user]');
      if (lockBtn) {
        const u = state.users.find((x) => x.id === Number(lockBtn.dataset.lockUser));
        if (!u) return;
        const ok = await ui.confirmDialog({
          title: 'Tạm khóa tài khoản?', tone: 'warning', iconName: 'lock', confirmText: 'Tạm khóa tài khoản', cancelText: 'Hủy bỏ',
          message: 'Tài khoản của ' + u.name + ' (' + u.email + ') sẽ bị tạm khóa và không thể đăng nhập cho đến khi được mở khóa.',
          details: '<div class="text-sm text-muted">' + ic('info') + ' Dữ liệu học tập, bài nộp và kết quả của người dùng vẫn được giữ nguyên.</div>'
        });
        if (ok) await setStatusAction(u, 'locked', lockBtn);
        return;
      }
      const unlockBtn = e.target.closest('[data-unlock-user]');
      if (unlockBtn) {
        const u = state.users.find((x) => x.id === Number(unlockBtn.dataset.unlockUser));
        if (u) await setStatusAction(u, 'active', unlockBtn);
        return;
      }
      const delBtn = e.target.closest('[data-del-user]');
      if (delBtn) {
        const u = state.users.find((x) => x.id === Number(delBtn.dataset.delUser));
        if (!u) return;
        const ok = await ui.confirmDialog({
          title: 'Xóa tài khoản vĩnh viễn?', tone: 'danger', iconName: 'trash', confirmText: 'Xóa tài khoản', cancelText: 'Giữ lại',
          message: 'Tài khoản ' + u.name + ' (' + u.email + ') sẽ bị xóa khỏi hệ thống. Thao tác này không thể hoàn tác.',
          details: '<div class="text-sm text-muted" style="line-height:1.65">' + ic('alert') + ' Toàn bộ dữ liệu liên quan của người dùng (bài nộp, lượt trắc nghiệm, tiến độ học, phân tích hợp đồng, thông báo cá nhân…) cũng sẽ bị xóa theo.</div>'
        });
        if (!ok) return;
        delBtn.disabled = true;
        try {
          await api.users.delete(u.id, user);
          ui.toast('Đã xóa tài khoản ' + u.name + '.', 'success');
          await reloadUsers();
        } catch (err) {
          delBtn.disabled = false;
          ui.toast((err && err.message) || 'Không thể xóa tài khoản.', 'error');
        }
        return;
      }
    }

    function renderShell() {
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Quản trị hệ thống · Người dùng</span><h1>Quản lý người dùng</h1><p>Duyệt tài khoản đăng ký mới, phân quyền, tạm khóa / mở khóa, chỉnh sửa thông tin và xóa tài khoản. Hệ thống luôn bảo vệ tài khoản đang đăng nhập và quản trị viên hoạt động cuối cùng.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-gold" id="userTotalTag"></span><span class="tag tag-amber" id="userPendingTag"></span><span class="tag tag-green" id="userActiveTag"></span><button type="button" class="btn btn-primary" id="newUserBtn">' + ic('userPlus') + 'Thêm người dùng</button></div></div>' +
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="userSearch" type="search" placeholder="Tìm theo họ tên, email, mã sinh viên, lớp, số điện thoại…" aria-label="Tìm kiếm người dùng" autocomplete="off"></div>' +
          '<select class="select" id="userRoleFilter" aria-label="Lọc theo vai trò" style="width:auto">' + optionsHTML([['all', 'Tất cả vai trò']].concat(ROLES.map((r) => [r, ui.roleLabel(r)])), 'all') + '</select>' +
          '<select class="select" id="userStatusFilter" aria-label="Lọc theo trạng thái" style="width:auto">' + optionsHTML([['all', 'Tất cả trạng thái']].concat(STATUSES.map((s) => [s, (ui.USER_STATUS[s] || [s])[0]])), 'all') + '</select>' +
          '<select class="select" id="userSort" aria-label="Sắp xếp theo tên người dùng" style="width:auto">' + optionsHTML([['default', 'Mặc định'], ['az', 'Tên A–Z'], ['za', 'Tên Z–A']], state.filter.sort) + '</select>' +
          '<span class="result-count" id="userResultCount"></span>' +
        '</div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>Người dùng</th><th>Vai trò</th><th>Trạng thái</th><th>Mã SV / Lớp</th><th>Liên hệ</th><th>Hoạt động gần nhất</th><th class="right">Thao tác</th></tr></thead><tbody id="userTableBody"></tbody></table></div>' +
        '<p class="text-xs text-muted mt-12">' + ic('info') + ' Gợi ý: tài khoản “Chờ duyệt” có nút phê duyệt / từ chối nhanh; tài khoản “Đang hoạt động” có thể tạm khóa; tài khoản “Tạm khóa” có thể mở khóa; tài khoản “Từ chối” có thể kích hoạt lại.</p>';
      const searchEl = document.getElementById('userSearch');
      searchEl.addEventListener('input', () => { state.filter.search = searchEl.value; renderTable(); });
      document.getElementById('userRoleFilter').addEventListener('change', (e) => { state.filter.role = e.target.value; renderTable(); });
      const statusSelect = document.getElementById('userStatusFilter');
      statusSelect.value = state.filter.status;
      statusSelect.addEventListener('change', (e) => { setStatusFilter(e.target.value); renderTable(); });
      document.getElementById('userSort').addEventListener('change', (e) => { state.filter.sort = e.target.value; renderTable(); });
      updateCounts();
      renderTable();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải danh sách người dùng…');
      try {
        state.users = await api.users.list();
        renderShell();
        root.addEventListener('click', onRootClick);
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải danh sách người dùng.', 'userRetry');
        const r = document.getElementById('userRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     QUẢN TRỊ — CẤU HÌNH HỆ THỐNG & KHO VĂN BẢN PHÁP LUẬT
     ========================================================================== */
  CL.registerPage('admin-config', async function (ctx) {
    const { root, user, api } = ctx;
    const state = {
      tab: 'general',
      settings: null,
      rules: [],
      branches: [],
      counts: null,
      dbsize: null,
      ruleFilter: { search: '', branchId: 'all', status: 'all' }
    };
    const branchMap = new Map();
    const RULE_STATUSES = ['active', 'inactive'];

    function setTab(tab) {
      state.tab = tab === 'rules' ? 'rules' : 'general';
      try { history.replaceState(null, '', state.tab === 'rules' ? 'admin-config.html?tab=rules' : 'admin-config.html'); } catch (err) { /* ignore */ }
      updateTabUI();
      renderActiveTab();
    }
    function updateTabUI() {
      root.querySelectorAll('[data-cfg-tab]').forEach((b) => {
        const active = b.dataset.cfgTab === state.tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const c1 = document.getElementById('cfgRuleCount'); if (c1) c1.textContent = String(state.rules.length);
      const c2 = document.getElementById('cfgGeneralBadge'); if (c2) c2.innerHTML = ic('settings') + 'Cấu hình chung';
    }
    function syncBranches() {
      branchMap.clear();
      state.branches.forEach((b) => branchMap.set(b.id, b));
    }
    function branchName(id) { const b = branchMap.get(id); return b ? b.name : '—'; }
    function optionsHTML(pairs, current) {
      return pairs.map((p) => '<option value="' + esc(String(p[0])) + '"' + (String(p[0]) === String(current == null ? '' : current) ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('');
    }
    async function reloadRules() {
      [state.rules] = await Promise.all([api.rules.list(), reloadSettings()]);
      updateTabUI();
      if (state.tab === 'rules') renderRulesTab();
    }
    async function reloadSettings() {
      const [settings, ana] = await Promise.all([api.settings.get(), api.analytics.admin()]);
      state.settings = settings;
      state.counts = ana.counts;
      state.dbsize = ana.dbsize;
    }

    /* ------------------------------ TAB 1: GENERAL ------------------------------ */
    function generalTabHTML() {
      const s = state.settings || {};
      const c = state.counts || {};
      const kb = state.dbsize ? state.dbsize.kb : 0;
      return '<div class="config-grid-2">' +
        '<form id="generalForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="config-card mb-18">' +
            '<h3>' + ic('book') + 'Thông tin khóa học &amp; học phần</h3>' +
            '<p class="cc-desc">Các thông tin này hiển thị trên trang giới thiệu, trang đăng nhập và trong không gian học tập của sinh viên, giảng viên.</p>' +
            '<div class="form-grid">' +
              modalField('siteName', 'Tên hệ thống <span class="req">*</span>', '<input class="input" id="siteName" type="text" maxlength="80" value="' + esc(s.siteName || '') + '" placeholder="Ví dụ: CaseLaw">', 'Tối đa 80 ký tự.', false) +
              modalField('tagline', 'Khẩu hiệu ngắn <span class="req">*</span>', '<input class="input" id="tagline" type="text" maxlength="120" value="' + esc(s.tagline || '') + '" placeholder="Ví dụ: Học luật bằng tư duy">', '', false) +
              modalField('courseName', 'Tên học phần <span class="req">*</span>', '<input class="input" id="courseName" type="text" maxlength="120" value="' + esc(s.courseName || '') + '" placeholder="Ví dụ: Pháp luật đại cương">', '', false) +
              modalField('courseCode', 'Mã học phần <span class="req">*</span>', '<input class="input" id="courseCode" type="text" maxlength="30" value="' + esc(s.courseCode || '') + '" placeholder="Ví dụ: LAW101">', '', false) +
              modalField('classCode', 'Mã lớp học phần <span class="req">*</span>', '<input class="input" id="classCode" type="text" maxlength="40" value="' + esc(s.classCode || '') + '" placeholder="Ví dụ: CSE122-67ANM01">', '', false) +
              modalField('term', 'Học kỳ / năm học <span class="req">*</span>', '<input class="input" id="term" type="text" maxlength="80" value="' + esc(s.term || '') + '" placeholder="Ví dụ: Học kỳ 1 · 2026–2027">', '', false) +
              modalField('passScore', 'Điểm đạt trắc nghiệm <span class="req">*</span> <span class="text-muted" style="font-weight:500">(thang 10)</span>', '<input class="input" id="passScore" type="number" min="0" max="10" step="0.1" value="' + esc(String(s.passScore == null ? 5 : s.passScore)) + '" style="max-width:180px">', 'Từ 0 đến 10, làm tròn 1 chữ số thập phân. Sinh viên cần đạt mức này để được tính là đạt bài trắc nghiệm.', true) +
            '</div>' +
          '</div>' +
          '<div class="config-card mb-18">' +
            '<h3>' + ic('users') + 'Đăng ký &amp; phê duyệt tài khoản</h3>' +
            '<p class="cc-desc">Kiểm soát việc sinh viên tự đăng ký và quy trình duyệt tài khoản mới.</p>' +
            '<div class="pref-list-plain">' +
              '<div class="pref-row"><div class="pref-info"><strong>Cho phép đăng ký tài khoản mới</strong><span>Khi tắt, trang đăng ký sẽ thông báo tạm đóng và không nhận hồ sơ mới.</span></div><label class="switch"><input type="checkbox" id="allowRegistration"' + (s.allowRegistration ? ' checked' : '') + ' aria-label="Cho phép đăng ký tài khoản mới"><span class="switch-track"></span></label></div>' +
              '<div class="pref-row"><div class="pref-info"><strong>Yêu cầu quản trị viên phê duyệt</strong><span>Khi bật, tài khoản đăng ký mới ở trạng thái “Chờ duyệt” và chưa thể đăng nhập cho tới khi được duyệt.</span></div><label class="switch"><input type="checkbox" id="requireApproval"' + (s.requireApproval ? ' checked' : '') + ' aria-label="Yêu cầu phê duyệt tài khoản mới"><span class="switch-track"></span></label></div>' +
            '</div>' +
            '<div class="inline-note blue mt-12">' + ic('info') + '<span>Nếu tắt “Yêu cầu phê duyệt”, sinh viên đăng ký mới sẽ được kích hoạt ngay và đăng nhập được luôn. Khuyến nghị bật để kiểm soát lớp học.</span></div>' +
          '</div>' +
          '<div class="config-card mb-18">' +
            '<h3>' + ic('lock') + 'Chế độ bảo trì</h3>' +
            '<p class="cc-desc">Khi bật bảo trì, sinh viên và giảng viên sẽ thấy màn hình thông báo bảo trì thay vì nội dung học tập; chỉ quản trị viên tiếp tục truy cập được.</p>' +
            '<div class="pref-list-plain" style="margin-bottom:12px">' +
              '<div class="pref-row"><div class="pref-info"><strong>Bật chế độ bảo trì</strong><span>Áp dụng cho mọi trang yêu cầu đăng nhập của sinh viên và giảng viên.</span></div><label class="switch"><input type="checkbox" id="maintenanceMode"' + (s.maintenanceMode ? ' checked' : '') + ' aria-label="Bật chế độ bảo trì"><span class="switch-track"></span></label></div>' +
            '</div>' +
            modalField('maintenanceMessage', 'Thông báo hiển thị khi bảo trì', '<textarea class="textarea textarea-sm" id="maintenanceMessage" maxlength="200" rows="2" placeholder="Ví dụ: CaseLaw đang nâng cấp hệ thống, vui lòng quay lại sau ít phút…">' + esc(s.maintenanceMessage || '') + '</textarea>', 'Tối đa 200 ký tự. Hiển thị trên màn hình bảo trì.', false) +
          '</div>' +
          '<div class="form-actions" style="position:static"><button type="button" class="btn btn-ghost" id="generalResetBtn">' + ic('refresh') + 'Hoàn tác thay đổi</button><button type="submit" class="btn btn-primary" id="generalSaveBtn">' + ic('save') + 'Lưu cấu hình</button></div>' +
        '</form>' +
        '<div class="stack">' +
          '<div class="config-card">' +
            '<h3>' + ic('database') + 'Dữ liệu &amp; sao lưu</h3>' +
            '<p class="cc-desc">Toàn bộ dữ liệu CaseLaw được lưu trong LocalStorage của trình duyệt. Xuất tệp JSON để sao lưu hoặc kiểm tra dữ liệu.</p>' +
            '<div class="data-summary-grid">' +
              '<div class="data-summary-item"><span>Người dùng</span><strong>' + (c.users || 0) + '</strong></div>' +
              '<div class="data-summary-item"><span>Chương lý thuyết</span><strong>' + (c.publishedTopics || 0) + '</strong></div>' +
              '<div class="data-summary-item"><span>Tình huống</span><strong>' + ((c.publishedCases || 0) + (c.draftCases || 0)) + '</strong></div>' +
              '<div class="data-summary-item"><span>Điều luật</span><strong>' + (c.allRules || 0) + '</strong></div>' +
              '<div class="data-summary-item"><span>Bài tập</span><strong>' + (c.exercises || 0) + '</strong></div>' +
              '<div class="data-summary-item"><span>Dung lượng</span><strong>' + kb + ' KB</strong></div>' +
            '</div>' +
            '<div class="backup-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" id="exportJsonBtn">' + ic('download') + 'Xuất JSON</button>' +
              '<button type="button" class="btn btn-danger-soft btn-sm" id="resetDemoBtn">' + ic('refresh') + 'Khôi phục mẫu</button>' +
            '</div>' +
            '<div class="inline-note amber mt-12">' + ic('warning') + '<span><strong>Khôi phục dữ liệu mẫu</strong> sẽ xóa toàn bộ thay đổi của bạn (nội dung, người dùng, bài nộp, cấu hình…) và đưa hệ thống về bộ dữ liệu minh họa ban đầu. Hãy xuất JSON trước nếu cần giữ lại.</span></div>' +
          '</div>' +
          '<div class="config-card">' +
            '<h3>' + ic('shield') + 'Lưu ý vận hành</h3>' +
            '<div class="kv-grid" style="margin-top:10px">' +
              '<div class="kv-item"><span class="kv-label">Cập nhật gần nhất</span><span class="kv-value">' + esc(ui.fmtDateTime(s.updatedAt)) + '</span></div>' +
              '<div class="kv-item"><span class="kv-label">Phiên bản dữ liệu</span><span class="kv-value">' + esc(api.constants.DB_VERSION) + '</span></div>' +
              '<div class="kv-item"><span class="kv-label">Đăng ký mới</span><span class="kv-value">' + (s.allowRegistration ? 'Đang mở' : 'Đang đóng') + '</span></div>' +
              '<div class="kv-item"><span class="kv-label">Phê duyệt</span><span class="kv-value">' + (s.requireApproval ? 'Bắt buộc' : 'Tự động') + '</span></div>' +
            '</div>' +
            '<p class="text-xs text-muted mt-12" style="line-height:1.65">' + ic('info') + ' Thay đổi cấu hình có hiệu lực ngay sau khi lưu và được ghi vào nhật ký hoạt động với tư cách người thực hiện.</p>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function bindGeneral() {
      const form = document.getElementById('generalForm');
      if (!form) return;
      const saveBtn = document.getElementById('generalSaveBtn');
      let saving = false;
      form.querySelectorAll('input, textarea, select').forEach((inp) => inp.addEventListener('input', () => {
        const f = inp.closest('.field'); if (f && f.dataset.field) clearFieldError(form, f.dataset.field);
      }));
      const resetBtn = document.getElementById('generalResetBtn');
      if (resetBtn) resetBtn.addEventListener('click', async () => {
        try { await reloadSettings(); } catch (err) { /* ignore */ }
        renderGeneralTab();
        ui.toast('Đã hoàn tác các thay đổi chưa lưu về cấu hình hiện tại.', 'info');
      });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (saving) return;
        clearFormErrors(form);
        const val = (id) => document.getElementById(id).value.trim();
        const payload = {
          siteName: val('siteName'), tagline: val('tagline'), courseName: val('courseName'),
          courseCode: val('courseCode'), classCode: val('classCode'), term: val('term'),
          passScore: document.getElementById('passScore').valueAsNumber,
          maintenanceMessage: val('maintenanceMessage'),
          allowRegistration: document.getElementById('allowRegistration').checked,
          requireApproval: document.getElementById('requireApproval').checked,
          maintenanceMode: document.getElementById('maintenanceMode').checked
        };
        let bad = null;
        const mark = (name, msg) => { setFieldError(form, name, msg); if (!bad) bad = name; };
        [['siteName', 'Tên hệ thống'], ['tagline', 'Khẩu hiệu'], ['courseName', 'Tên học phần'], ['courseCode', 'Mã học phần'], ['classCode', 'Mã lớp học phần'], ['term', 'Học kỳ / năm học'], ['maintenanceMessage', 'Thông báo bảo trì']].forEach(([key, label]) => {
          if (!payload[key]) mark(key, label + ' không được để trống.');
          else if (payload[key].length > 200) mark(key, label + ' tối đa 200 ký tự.');
        });
        if (!Number.isFinite(payload.passScore) || payload.passScore < 0 || payload.passScore > 10) mark('passScore', 'Điểm đạt phải nằm trong khoảng 0 đến 10.');
        if (bad) { showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu cấu hình.'); focusFirstError(form); return; }
        saving = true;
        saveBtn.disabled = true; saveBtn.classList.add('is-loading');
        try {
          const saved = await api.settings.update(payload, user);
          state.settings = saved;
          window.__CL_SETTINGS__ = saved;
          ui.updateBrand(saved);
          ui.toast('Đã lưu cấu hình hệ thống. Thay đổi có hiệu lực ngay lập tức.', 'success');
          renderGeneralTab();
        } catch (err) {
          saving = false;
          saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
          showFormError(form, (err && err.message) || 'Không thể lưu cấu hình. Vui lòng thử lại.');
        }
      });
      document.getElementById('exportJsonBtn').addEventListener('click', async () => {
        try {
          const json = await api.system.exportJson();
          const date = new Date().toISOString().slice(0, 10);
          ui.downloadFile('caselaw-backup-' + date + '.json', json, 'application/json;charset=utf-8');
          ui.toast('Đã xuất tệp sao lưu JSON của hệ thống.', 'success');
        } catch (err) { ui.toast((err && err.message) || 'Không thể xuất dữ liệu.', 'error'); }
      });
      document.getElementById('resetDemoBtn').addEventListener('click', async () => {
        const ok = await ui.confirmDialog({
          title: 'Khôi phục toàn bộ dữ liệu mẫu?', tone: 'danger', iconName: 'refresh', confirmText: 'Xóa hết & khôi phục mẫu', cancelText: 'Hủy bỏ',
          message: 'Toàn bộ thay đổi bạn đã thực hiện (nội dung, người dùng, bài nộp, cấu hình, nhật ký…) sẽ bị xóa và thay bằng bộ dữ liệu minh họa ban đầu.',
          details: '<div class="text-sm text-muted" style="line-height:1.65">' + ic('alert') + ' Hành động này không thể hoàn tác. Bạn sẽ được đăng xuất và chuyển về trang đăng nhập sau khi khôi phục.</div>'
        });
        if (!ok) return;
        const btn = document.getElementById('resetDemoBtn'); if (btn) btn.disabled = true;
        try {
          await api.system.resetDemo();
          try { await api.auth.logout(); } catch (err) { /* ignore */ }
          window.location.href = 'login.html?loggedout=1';
        } catch (err) {
          if (btn) btn.disabled = false;
          ui.toast((err && err.message) || 'Không thể khôi phục dữ liệu mẫu.', 'error');
        }
      });
    }
    function renderGeneralTab() {
      const box = document.getElementById('cfgContent');
      if (!box) return;
      box.innerHTML = generalTabHTML();
      bindGeneral();
    }

    /* ------------------------------ TAB 2: RULES ------------------------------ */
    function filteredRules() {
      const q = state.ruleFilter.search.trim().toLowerCase();
      return state.rules.filter((r) => {
        if (state.ruleFilter.branchId !== 'all' && r.branchId !== state.ruleFilter.branchId) return false;
        if (state.ruleFilter.status !== 'all' && r.status !== state.ruleFilter.status) return false;
        if (!q) return true;
        return [r.article, r.title, r.document, r.content, (r.keywords || []).join(' '), branchName(r.branchId)].join(' ').toLowerCase().includes(q);
      });
    }
    function ruleCardHTML(r) {
      const st = ui.RULE_STATUS[r.status] || [r.status, 'slate'];
      const refs = Number(r.referenceCount) || 0;
      return '<article class="rule-card" data-rule-card="' + r.id + '">' +
        '<div class="rule-card-head">' +
          '<div><h3><span class="code-chip">' + esc(r.article) + '</span>' + esc(r.title) + '</h3>' +
            '<div class="rc-doc">' + ic('fileText') + ' ' + esc(r.document) + '<span>·</span>' + ic('scale') + ' ' + esc(branchName(r.branchId)) + '</div></div>' +
          '<div class="pill-row">' + ui.statusBadge(ui.RULE_STATUS, r.status) + (refs > 0 ? '<span class="badge badge-blue">' + ic('link') + ' ' + refs + ' dẫn chiếu</span>' : '<span class="badge badge-slate">Chưa dẫn chiếu</span>') + '</div>' +
        '</div>' +
        '<div class="rule-card-body">' + esc(r.content) + '</div>' +
        ((r.keywords || []).length ? '<div class="pill-row" style="margin-top:10px">' + r.keywords.map((k) => '<span class="tag">' + esc(k) + '</span>').join('') + '</div>' : '') +
        '<div class="rule-card-foot">' +
          '<span class="rule-usage">' + ic('refresh') + ' Cập nhật ' + esc(ui.fmtRelative(r.updatedAt)) + ' · <span class="rule-usage" data-usage-count="' + r.id + '">' + (refs > 0 ? refs + ' dẫn chiếu trong học liệu' : 'Có thể xóa an toàn') + '</span></span>' +
          '<div class="rule-card-actions">' +
            '<button type="button" class="icon-btn" data-edit-rule="' + r.id + '" title="Chỉnh sửa điều luật" aria-label="Chỉnh sửa điều luật ' + esc(r.article + ' ' + r.title) + '">' + ic('edit') + '</button>' +
            '<button type="button" class="icon-btn icon-btn-danger" data-del-rule="' + r.id + '" title="Xóa điều luật" aria-label="Xóa điều luật ' + esc(r.article + ' ' + r.title) + '">' + ic('trash') + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }
    function renderRuleList() {
      const listEl = document.getElementById('ruleList');
      const countEl = document.getElementById('ruleResultCount');
      if (!listEl) return;
      const rows = filteredRules();
      if (countEl) countEl.textContent = rows.length + ' / ' + state.rules.length + ' điều luật';
      if (!state.rules.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'scale', title: 'Kho văn bản pháp luật đang trống', text: 'Bổ sung các điều luật thường dùng (BLDS 2015, Luật Thương mại 2005, Bộ luật Lao động 2019…) để giảng viên có thể dẫn chiếu khi thiết kế tình huống hợp đồng.', action: '<button type="button" class="btn btn-primary" data-empty-new-rule>' + ic('plus') + 'Thêm điều luật đầu tiên</button>' });
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'search', title: 'Không tìm thấy điều luật phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc ngành luật / trạng thái để xem toàn bộ kho văn bản.', action: '<button type="button" class="btn btn-outline" data-clear-rule-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' });
        return;
      }
      listEl.innerHTML = rows.map(ruleCardHTML).join('');
    }
    function renderRulesTab() {
      const box = document.getElementById('cfgContent');
      if (!box) return;
      const f = state.ruleFilter;
      box.innerHTML =
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="ruleSearch" type="search" placeholder="Tìm theo số hiệu, tên điều luật, văn bản, nội dung, từ khóa…" aria-label="Tìm kiếm điều luật" value="' + esc(f.search) + '" autocomplete="off"></div>' +
          '<select class="select" id="ruleBranchFilter" aria-label="Lọc theo ngành luật" style="width:auto;max-width:250px">' + optionsHTML([['all', 'Tất cả ngành luật']].concat(state.branches.map((b) => [b.id, b.name])), f.branchId) + '</select>' +
          '<select class="select" id="ruleStatusFilter" aria-label="Lọc theo trạng thái" style="width:auto">' + optionsHTML([['all', 'Tất cả trạng thái'], ['active', 'Đang áp dụng'], ['inactive', 'Ngừng áp dụng']], f.status) + '</select>' +
          '<span class="result-count" id="ruleResultCount"></span>' +
          '<button type="button" class="btn btn-primary" id="newRuleBtn" style="margin-left:auto">' + ic('plus') + 'Thêm điều luật</button>' +
        '</div>' +
        '<div id="ruleList"></div>';
      const searchEl = document.getElementById('ruleSearch');
      searchEl.addEventListener('input', () => { f.search = searchEl.value; renderRuleList(); });
      document.getElementById('ruleBranchFilter').addEventListener('change', (e) => { f.branchId = e.target.value; renderRuleList(); });
      document.getElementById('ruleStatusFilter').addEventListener('change', (e) => { f.status = e.target.value; renderRuleList(); });
      renderRuleList();
    }

    function openRuleModal(existing) {
      const isEdit = !!existing;
      const r = existing || {};
      const branchOptions = '<option value="">— Chọn ngành luật —</option>' + state.branches.map((b) => '<option value="' + esc(b.id) + '"' + (r.branchId === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('');
      const body =
        '<form id="ruleForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="form-grid">' +
            modalField('article', 'Số hiệu điều luật <span class="req">*</span>', '<input class="input" id="ruleArticle" type="text" maxlength="40" value="' + esc(r.article || '') + '" placeholder="Ví dụ: Điều 351">', 'Ví dụ: Điều 351, Khoản 2 Điều 418…', false) +
            modalField('status', 'Trạng thái áp dụng', '<select class="select" id="ruleStatus">' + optionsHTML([['active', 'Đang áp dụng'], ['inactive', 'Ngừng áp dụng']], isEdit ? r.status : 'active') + '</select>', 'Điều luật “Ngừng áp dụng” vẫn giữ dẫn chiếu cũ nhưng không nên dùng cho tình huống mới.', false) +
            modalField('title', 'Tên điều luật <span class="req">*</span>', '<input class="input" id="ruleTitle" type="text" maxlength="160" value="' + esc(r.title || '') + '" placeholder="Ví dụ: Bồi thường thiệt hại do vi phạm hợp đồng">', '', true) +
            modalField('document', 'Tên văn bản pháp luật <span class="req">*</span>', '<input class="input" id="ruleDocument" type="text" maxlength="160" value="' + esc(r.document || '') + '" placeholder="Ví dụ: Bộ luật Dân sự 2015">', '', false) +
            modalField('branchId', 'Ngành luật <span class="req">*</span>', '<select class="select" id="ruleBranch">' + branchOptions + '</select>', '', false) +
            modalField('keywords', 'Từ khóa tra cứu', '<input class="input" id="ruleKeywords" type="text" maxlength="240" value="' + esc((r.keywords || []).join(', ')) + '" placeholder="Ví dụ: bồi thường, thiệt hại, vi phạm hợp đồng">', 'Phân tách bằng dấu phẩy, tối đa 12 từ khóa.', true) +
            modalField('content', 'Nội dung điều luật <span class="req">*</span>', '<textarea class="textarea" id="ruleContent" maxlength="4000" rows="5" placeholder="Trích nội dung điều luật (tối thiểu 20 ký tự)…">' + esc(r.content || '') + '</textarea>', 'Tối thiểu 20 ký tự. Nên trích súc tích, giữ nguyên tinh thần điều luật.', true) +
          '</div>' +
          (isEdit && Number(r.referenceCount) > 0 ? '<div class="inline-note blue mt-12">' + ic('info') + '<span>Học liệu có <strong>' + r.referenceCount + '</strong> dẫn chiếu đến điều luật này. Bạn có thể sửa hoặc chuyển sang “Ngừng áp dụng” để giữ các dẫn chiếu cũ.</span></div>' : '') +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="ruleSaveBtn">' + ic('save') + (isEdit ? 'Lưu thay đổi' : 'Thêm điều luật') + '</button></div>' +
        '</form>';
      ui.openModal({
        title: isEdit ? 'Chỉnh sửa điều luật' : 'Thêm điều luật vào kho văn bản',
        subtitle: isEdit ? (r.article + ' — ' + r.title) : 'Bổ sung điều luật để giảng viên dẫn chiếu khi thiết kế tình huống hợp đồng',
        size: 'lg',
        body,
        onMount(el) {
          const form = el.querySelector('#ruleForm');
          const saveBtn = el.querySelector('#ruleSaveBtn');
          let saving = false;
          form.querySelectorAll('input, select, textarea').forEach((inp) => inp.addEventListener('input', () => {
            const f = inp.closest('.field'); if (f && f.dataset.field) clearFieldError(form, f.dataset.field);
          }));
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            const val = (id) => el.querySelector('#' + id).value.trim();
            const article = val('ruleArticle');
            const title = val('ruleTitle');
            const documentName = val('ruleDocument');
            const branchId = el.querySelector('#ruleBranch').value;
            const status = el.querySelector('#ruleStatus').value;
            const content = val('ruleContent');
            const keywordsRaw = val('ruleKeywords');
            let bad = null;
            const mark = (name, msg) => { setFieldError(form, name, msg); if (!bad) bad = name; };
            if (!article) mark('article', 'Số hiệu điều luật không được để trống (ví dụ: Điều 351).');
            if (!title) mark('title', 'Tên điều luật không được để trống.');
            if (!documentName) mark('document', 'Tên văn bản pháp luật không được để trống.');
            if (!branchId) mark('branchId', 'Hãy chọn ngành luật áp dụng.');
            if (content.length < 20) mark('content', 'Nội dung điều luật cần tối thiểu 20 ký tự (hiện có ' + content.length + ').');
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu.');
              focusFirstError(form);
              return;
            }
            const keywords = Array.from(new Set(keywordsRaw.split(',').map((k) => k.trim()).filter(Boolean))).slice(0, 12);
            const payload = { article, title, document: documentName, branchId, status, content, keywords };
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const saved = isEdit ? await api.rules.update(existing.id, payload, user) : await api.rules.create(payload, user);
              ui.closeModal();
              ui.toast(isEdit ? 'Đã cập nhật điều luật ' + saved.article + '.' : 'Đã thêm ' + saved.article + ' vào kho văn bản.', 'success');
              await reloadRules();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              showFormError(form, (err && err.message) || 'Không thể lưu điều luật. Vui lòng thử lại.');
            }
          });
        }
      });
    }

    async function deleteRule(rule) {
      const refs = Number(rule.referenceCount) || 0;
      if (refs > 0) {
        const ok = await ui.confirmDialog({
          title: 'Không thể xóa điều luật đang được dẫn chiếu', tone: 'warning', iconName: 'lock', confirmText: 'Chuyển sang Ngừng áp dụng', cancelText: 'Giữ nguyên',
          message: rule.article + ' — ' + rule.title + ' có ' + refs + ' dẫn chiếu trong các chương, điều khoản hợp đồng hoặc câu hỏi trắc nghiệm. Hệ thống giữ lại điều luật để bảo toàn các dẫn chiếu này.',
          details: '<div class="text-sm text-muted" style="line-height:1.65">' + ic('info') + ' Bạn có muốn chuyển điều luật này sang trạng thái “Ngừng áp dụng” để không dùng cho tình huống mới mà vẫn giữ nguyên các dẫn chiếu cũ không?</div>'
        });
        if (!ok) return;
        try {
          await api.rules.update(rule.id, { status: 'inactive' }, user);
          ui.toast('Đã chuyển ' + rule.article + ' sang trạng thái “Ngừng áp dụng”.', 'success');
          await reloadRules();
        } catch (err) { ui.toast((err && err.message) || 'Không thể cập nhật điều luật.', 'error'); }
        return;
      }
      const ok = await ui.confirmDialog({
        title: 'Xóa điều luật khỏi kho văn bản?', tone: 'danger', iconName: 'trash', confirmText: 'Xóa vĩnh viễn', cancelText: 'Giữ lại',
        message: 'Điều luật ' + rule.article + ' — ' + rule.title + ' (' + rule.document + ') sẽ bị xóa khỏi kho văn bản. Thao tác này không thể hoàn tác.',
        details: '<div class="text-sm text-muted">' + ic('checkCircle') + ' Học liệu hiện chưa dẫn chiếu đến điều luật này.</div>'
      });
      if (!ok) return;
      try {
        await api.rules.delete(rule.id, user);
        ui.toast('Đã xóa ' + rule.article + ' khỏi kho văn bản.', 'success');
        await reloadRules();
      } catch (err) {
        if (err && err.code === 'IN_USE') { await reloadRules(); ui.toast(err.message || 'Điều luật đang được dẫn chiếu, không thể xóa.', 'warning'); }
        else ui.toast((err && err.message) || 'Không thể xóa điều luật.', 'error');
      }
    }

    function resetRuleFilter() {
      state.ruleFilter = { search: '', branchId: 'all', status: 'all' };
      renderRulesTab();
    }
    function onRootClick(e) {
      const tabBtn = e.target.closest('[data-cfg-tab]');
      if (tabBtn) { setTab(tabBtn.dataset.cfgTab); return; }
      if (e.target.closest('#newRuleBtn') || e.target.closest('[data-empty-new-rule]')) { openRuleModal(null); return; }
      if (e.target.closest('[data-clear-rule-filter]')) { resetRuleFilter(); return; }
      const editBtn = e.target.closest('[data-edit-rule]');
      if (editBtn) { const r = state.rules.find((x) => x.id === Number(editBtn.dataset.editRule)); if (r) openRuleModal(r); return; }
      const delBtn = e.target.closest('[data-del-rule]');
      if (delBtn) { const r = state.rules.find((x) => x.id === Number(delBtn.dataset.delRule)); if (r) deleteRule(r); return; }
    }
    function renderActiveTab() {
      if (state.tab === 'rules') renderRulesTab(); else renderGeneralTab();
    }

    function renderShell() {
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Quản trị hệ thống · Cấu hình &amp; kho văn bản</span><h1>Cấu hình &amp; kho văn bản pháp luật</h1><p>Điều chỉnh thông tin học phần, chính sách đăng ký, chế độ bảo trì và quản lý kho điều luật dùng để dẫn chiếu trong các tình huống hợp đồng.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-green" id="cfgGeneralBadge"></span><button type="button" class="btn btn-outline" id="cfgExportQuick">' + ic('download') + 'Sao lưu JSON</button></div></div>' +
        '<div class="tabs" role="tablist" aria-label="Khu vực cấu hình" style="margin-bottom:18px">' +
          '<button type="button" class="tab-btn" role="tab" data-cfg-tab="general" aria-selected="false">' + ic('settings') + 'Cấu hình chung</button>' +
          '<button type="button" class="tab-btn" role="tab" data-cfg-tab="rules" aria-selected="false">' + ic('scale') + 'Kho điều luật <span class="count-pill" id="cfgRuleCount">0</span></button>' +
        '</div>' +
        '<div id="cfgContent"></div>';
      const quick = document.getElementById('cfgExportQuick');
      if (quick) quick.addEventListener('click', async () => {
        try {
          const json = await api.system.exportJson();
          const date = new Date().toISOString().slice(0, 10);
          ui.downloadFile('caselaw-backup-' + date + '.json', json, 'application/json;charset=utf-8');
          ui.toast('Đã xuất tệp sao lưu JSON của hệ thống.', 'success');
        } catch (err) { ui.toast((err && err.message) || 'Không thể xuất dữ liệu.', 'error'); }
      });
      updateTabUI();
      renderActiveTab();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải cấu hình hệ thống và kho văn bản…', true);
      try {
        const [settings, rules, branches, ana] = await Promise.all([
          api.settings.get(), api.rules.list(), api.lawBranches.list(), api.analytics.admin()
        ]);
        state.settings = settings;
        state.rules = rules;
        state.branches = branches.filter((b) => b.kind === 'branch');
        state.counts = ana.counts;
        state.dbsize = ana.dbsize;
        state.tab = ui.param('tab') === 'rules' ? 'rules' : 'general';
        syncBranches();
        renderShell();
        root.addEventListener('click', onRootClick);
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải cấu hình hệ thống.', 'configRetry');
        const r = document.getElementById('configRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });
})();
