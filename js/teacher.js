/* CaseLaw — Không gian giảng viên: tổng quan, nội dung, bài tập, chấm bài & phân tích lớp */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;
  const esc = ui.esc;
  const ic = ui.icon;

  /* ------------------------------ Shared helpers ------------------------------ */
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
    const el = form.querySelector('.field.has-error input, .field.has-error textarea, .field.has-error select');
    if (el) { try { el.focus(); } catch (err) { /* ignore */ } }
  }
  function barChart(segments) {
    const max = Math.max(1, ...segments.map((s) => Number(s.count) || 0));
    return '<div class="bar-chart" role="img" aria-label="Biểu đồ phân bố">' + segments.map((s) => {
      const h = Math.round((Number(s.count) || 0) * 100 / max);
      return '<div class="bar-col"><span class="bar-value">' + (Number(s.count) || 0) + '</span><div class="bar-track"><div class="bar-fill ' + (s.tone || 'blue') + '" style="height:' + h + '%"></div></div><span class="bar-label">' + esc(s.label) + '</span></div>';
    }).join('') + '</div>';
  }
  function optionsHTML(pairs, current) {
    return pairs.map((p) => '<option value="' + esc(String(p[0])) + '"' + (String(p[0]) === String(current == null ? '' : current) ? ' selected' : '') + '>' + esc(p[1]) + '</option>').join('');
  }
  function stamp(value) {
    const d = ui.toDate(value);
    return d ? d.getTime() : 0;
  }

  /* ==========================================================================
     GIẢNG VIÊN — TỔNG QUAN LỚP HỌC
     ========================================================================== */
  CL.registerPage('teacher-dashboard', async function (ctx) {
    const { root, user, api, settings } = ctx;

    function subStatusBadge(r) {
      return ui.statusBadge(ui.SUBMISSION_STATUS, r.status);
    }

    function recentSubsHTML(rows) {
      if (!rows.length) return '<p class="text-sm text-muted" style="line-height:1.7">Chưa có bài nộp nào. Khi sinh viên nộp bài tập tình huống, danh sách sẽ hiển thị tại đây để bạn chấm điểm và gửi nhận xét.</p>';
      return rows.map((r) => {
        const label = r.status === 'submitted' ? 'Chấm bài' : 'Xem bài';
        return '<div class="mini-sub-row">' +
          ui.avatar(r.studentName, 'sm') +
          '<div class="ms-body"><strong>' + esc(r.studentName) + ' · ' + esc(r.exerciseTitle) + '</strong><span>' + (r.score != null && r.status === 'graded' ? 'Điểm ' + ui.fmtScore(r.score) + '/' + ui.fmtScore(r.maxScore) + ' · ' : '') + esc(ui.fmtDateTime(r.updatedAt || r.submittedAt)) + '</span></div>' +
          '<div class="pill-row">' + subStatusBadge(r) + '</div>' +
          '<a class="btn btn-ghost btn-sm" href="teacher-exercise-build.html?tab=grading&submission=' + r.id + '">' + label + ic('arrowRight') + '</a>' +
        '</div>';
      }).join('');
    }

    function topicBarsHTML(rows) {
      if (!rows.length) return '<p class="text-sm text-muted">Chưa có chương lý thuyết nào được xuất bản.</p>';
      return '<div class="hbars">' + rows.map((t) => {
        const pct = Math.max(0, Math.min(100, Math.round(Number(t.avgPercent) || 0)));
        return '<div class="hbar-row">' +
          '<div class="hbar-label"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(t.title) + '">' + esc(t.title) + '</div><div class="text-xs text-muted" style="font-weight:500">' + t.completedCount + '/' + t.total + ' sinh viên hoàn thành</div></div>' +
          ui.progressBar(pct, pct >= 80 ? 'green' : pct >= 50 ? 'blue' : pct > 0 ? 'gold' : 'slate') +
          '<span class="hbar-val">' + pct + '%</span>' +
        '</div>';
      }).join('') + '</div>';
    }

    function shortcutsHTML(s) {
      const rows = [
        { label: 'Quản lý tình huống hợp đồng', value: s.publishedCases + ' tình huống đã xuất bản', icon: 'briefcase', href: 'teacher-case-manage.html' },
        { label: 'Quản lý chương lý thuyết', value: s.publishedTopics + ' chương đã xuất bản', icon: 'book', href: 'teacher-topic-manage.html' },
        { label: 'Thiết kế & chấm bài tập', value: s.publishedExercises + ' bài đang mở · ' + s.pendingGrading + ' bài chờ chấm', icon: 'exercise', href: 'teacher-exercise-build.html' },
        { label: 'Phân tích lớp học', value: s.completedAnalyses + ' lượt phân tích hợp đồng đã hoàn thành', icon: 'barChart', href: 'teacher-analysis.html' }
      ];
      return rows.map((r) => '<a class="mini-sub-row" href="' + r.href + '" style="color:inherit"><span class="card-icon sm">' + ic(r.icon) + '</span><div class="ms-body"><strong>' + esc(r.label) + '</strong><span>' + esc(r.value) + '</span></div>' + ic('chevronRight') + '</a>').join('');
    }

    function activityHTML(acts) {
      if (!acts.length) return '<p class="text-sm text-muted">Chưa có hoạt động nào được ghi nhận.</p>';
      return '<div class="timeline">' + acts.map((a) => '<div class="timeline-item"><div class="timeline-avatar">' + ui.avatar(a.actorName || 'CaseLaw', 'sm') + '</div><div class="timeline-body"><p><strong>' + esc(a.actorName || 'Hệ thống') + '</strong> ' + esc(a.action) + '</p><time>' + esc(ui.fmtRelative(a.createdAt)) + '</time></div></div>').join('') + '</div>';
    }

    function attentionHTML(students) {
      const list = students.filter((st) => st.pendingCount > 0 || st.progressPct < 45).sort((a, b) => a.progressPct - b.progressPct).slice(0, 5);
      if (!list.length) return '<div class="inline-note green">' + ic('checkCircle') + '<span>Tất cả sinh viên đang bám sát tiến độ và không có bài nộp nào tồn đọng.</span></div>';
      return list.map((st) => '<div class="mini-sub-row">' + ui.avatar(st, 'sm') + '<div class="ms-body"><strong>' + esc(st.name) + '</strong><span>Tiến độ ' + st.progressPct + '% · ' + st.topicsCompleted + '/' + st.topicsTotal + ' chương' + (st.pendingCount ? ' · ' + st.pendingCount + ' bài chờ chấm' : '') + '</span></div><a class="btn btn-ghost btn-sm" href="teacher-analysis.html">Chi tiết' + ic('arrowRight') + '</a></div>').join('');
    }

    function render(data) {
      const { ana, acts } = data;
      const s = ana.summary;
      const classCode = settings.classCode || 'CSE122';
      const pending = Number(s.pendingGrading) || 0;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Không gian giảng viên · ' + esc(settings.courseName || 'Pháp luật đại cương') + '</span><h1>Xin chào, ' + esc(user.name) + '</h1><p>Tổng quan hoạt động dạy và học của lớp ' + esc(classCode) + ' — ' + esc(settings.term || 'Học kỳ hiện tại') + '. Theo dõi tiến độ, chấm bài và điều chỉnh nội dung kịp thời.</p></div>' +
          '<div class="page-head-actions"><a class="btn ' + (pending ? 'btn-primary' : 'btn-outline') + '" href="teacher-exercise-build.html?tab=grading">' + ic('edit') + (pending ? 'Chấm ' + pending + ' bài chờ' : 'Xem bài nộp') + '</a><a class="btn btn-outline" href="teacher-analysis.html">' + ic('barChart') + 'Phân tích lớp học</a></div></div>' +
        (pending ? '<div class="pending-strip"><div class="ps-left"><span class="ps-ico">' + ic('clock') + '</span><div><strong>Có ' + pending + ' bài nộp đang chờ chấm điểm</strong><span>Sinh viên sẽ nhận được thông báo ngay khi bạn chấm điểm và gửi nhận xét. Hãy xử lý sớm để các em kịp điều chỉnh.</span></div></div><a class="btn btn-primary btn-sm" href="teacher-exercise-build.html?tab=grading">' + ic('edit') + 'Vào trang chấm bài' + ic('arrowRight') + '</a></div>' : '') +
        '<div class="grid grid-4 mb-20">' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Sinh viên đang hoạt động</span><span class="card-icon sm">' + ic('cap') + '</span></div><div class="stat-value">' + s.activeStudents + '</div><div class="stat-meta">Theo dõi tiến độ học tập và điểm số</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tiến độ lý thuyết trung bình</span><span class="card-icon sm blue">' + ic('book') + '</span></div><div class="stat-value">' + s.classProgressPct + '<small>%</small></div><div class="stat-meta">' + s.publishedTopics + ' chương đang xuất bản</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm trắc nghiệm trung bình</span><span class="card-icon sm gold">' + ic('quiz') + '</span></div><div class="stat-value">' + ui.fmtScore(s.avgQuiz) + '<small>/10</small></div><div class="stat-meta">' + s.quizAttempts + ' lượt làm · ' + s.quizPassRate + '% lượt đạt</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm bài tập trung bình</span><span class="card-icon sm green">' + ic('exercise') + '</span></div><div class="stat-value">' + (s.avgExercise == null ? '—' : ui.fmtScore(s.avgExercise)) + '<small>/10</small></div><div class="stat-meta">' + s.gradedCount + ' bài đã chấm · ' + pending + ' bài chờ chấm</div></div>' +
        '</div>' +
        '<div class="dash-grid mb-20">' +
          '<div class="stack">' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('exercise') + ' Bài nộp gần đây</h3><p>Cập nhật mới nhất từ hoạt động nộp bài của sinh viên</p></div><a class="btn btn-ghost btn-sm" href="teacher-exercise-build.html?tab=grading">Tất cả bài nộp' + ic('arrowRight') + '</a></div>' + recentSubsHTML(ana.recentSubs) + '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('book') + ' Tiến độ theo chương lý thuyết</h3><p>Tỷ lệ đọc trung bình của ' + s.activeStudents + ' sinh viên đang hoạt động</p></div><span class="tag tag-blue">' + s.publishedTopics + ' chương</span></div>' + topicBarsHTML(ana.topicProgress) + '</div>' +
          '</div>' +
          '<div class="stack">' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('zap') + ' Truy cập nhanh</h3><p>Quản lý nội dung giảng dạy và đánh giá</p></div></div>' + shortcutsHTML(s) + '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('alert') + ' Sinh viên cần chú ý</h3><p>Tiến độ dưới 45% hoặc còn bài chờ chấm</p></div></div>' + attentionHTML(ana.students) + '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('clock') + ' Hoạt động gần đây</h3><p>Nhật ký thao tác trên hệ thống</p></div></div>' + activityHTML(acts) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-2">' +
          '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('barChart') + ' Phân bố điểm bài tập tình huống</h3><p>' + s.gradedCount + ' bài đã chấm · điểm trung bình ' + (s.avgExercise == null ? '—' : ui.fmtScore(s.avgExercise)) + '/10</p></div><span class="tag tag-green">' + ic('award') + 'Đã chấm</span></div>' + barChart(ana.submissionBands) + '</div>' +
          '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('quiz') + ' Phân bố điểm trắc nghiệm</h3><p>' + s.quizAttempts + ' lượt làm · tỷ lệ đạt ' + s.quizPassRate + '%</p></div><span class="tag tag-gold">' + ic('flag') + 'Điểm đạt ' + esc(String(settings.passScore)) + '/10</span></div>' + barChart(ana.quizBands) + '</div>' +
        '</div>';
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tổng hợp dữ liệu lớp học…', true);
      try {
        const [ana, acts] = await Promise.all([api.analytics.teacher(), api.activity.list(8)]);
        render({ ana, acts });
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải tổng quan lớp học.', 'tDashRetry');
        const retry = document.getElementById('tDashRetry');
        if (retry) retry.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     GIẢNG VIÊN — QUẢN LÝ CHƯƠNG LÝ THUYẾT
     ========================================================================== */
  CL.registerPage('teacher-topic-manage', async function (ctx) {
    const { root, user, api } = ctx;
    const state = { topics: [], rules: [], filter: { search: '', status: 'all' } };
    const ruleMap = new Map();

    function toastError(err, fallback) { ui.toast((err && err.message) || fallback, 'error'); }

    async function reloadTopics() {
      state.topics = await api.topics.list();
      renderList();
    }

    function filtered() {
      const q = state.filter.search.trim().toLowerCase();
      return state.topics.filter((t) => {
        if (state.filter.status !== 'all' && t.status !== state.filter.status) return false;
        if (!q) return true;
        return [t.title, t.summary, t.content, String(t.order)].join(' ').toLowerCase().includes(q);
      }).sort((a, b) => (a.order || 0) - (b.order || 0));
    }

    function statusOf(t) { return ui.TOPIC_STATUS[t.status] || [t.status, 'slate']; }

    function cardHTML(t) {
      const st = statusOf(t);
      const ruleNames = (t.ruleIds || []).map((id) => ruleMap.get(id)).filter(Boolean).map((r) => r.article);
      return '<article class="manage-card">' +
        '<span class="topic-num">' + String(t.order || 0).padStart(2, '0') + '</span>' +
        '<div class="manage-card-main">' +
          '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h3>' + esc(t.title) + '</h3><span class="badge badge-' + st[1] + '">' + esc(st[0]) + '</span><span class="tag">' + ic('clock') + ' ' + esc(String(t.duration || 2)) + ' giờ</span>' + (t.updatedAt ? '<span class="tag">' + ic('refresh') + ' ' + esc(ui.fmtRelative(t.updatedAt)) + '</span>' : '') + '</div>' +
          '<p class="mc-summary">' + esc(t.summary || '') + '</p>' +
          '<div class="meta-row"><span>' + ic('target') + ' ' + (t.objectives || []).length + ' mục tiêu</span><span>' + ic('lightbulb') + ' ' + (t.keyPoints || []).length + ' ý chính</span><span>' + ic('scale') + ' ' + (t.ruleIds || []).length + ' điều luật liên kết</span>' + (ruleNames.length ? '<span title="' + esc(ruleNames.join(', ')) + '">' + esc(ui.truncate(ruleNames.join(', '), 48)) + '</span>' : '') + '</div>' +
          '<div class="status-select-row"><label class="text-xs text-muted" for="topicStatus' + t.id + '">Trạng thái hiển thị:</label><select class="select topic-status-select" id="topicStatus' + t.id + '" data-status-topic="' + t.id + '" aria-label="Đổi trạng thái chương ' + esc(t.title) + '">' + optionsHTML([['draft', 'Bản nháp'], ['published', 'Đã xuất bản'], ['archived', 'Lưu trữ']], t.status) + '</select><span class="field-hint">Học kỳ công khai chương “Đã xuất bản” cho sinh viên.</span></div>' +
        '</div>' +
        '<div class="mc-actions">' +
          '<button type="button" class="icon-btn" data-edit-topic="' + t.id + '" aria-label="Chỉnh sửa chương ' + esc(t.title) + '" title="Chỉnh sửa">' + ic('edit') + '</button>' +
          '<button type="button" class="icon-btn icon-btn-danger" data-del-topic="' + t.id + '" aria-label="Xóa chương ' + esc(t.title) + '" title="Xóa">' + ic('trash') + '</button>' +
        '</div>' +
      '</article>';
    }

    function renderList() {
      const listEl = document.getElementById('topicList');
      const countEl = document.getElementById('topicCount');
      const totalEl = document.getElementById('topicTotal');
      const publishedEl = document.getElementById('topicPublished');
      if (totalEl) totalEl.textContent = state.topics.length + ' chương';
      if (publishedEl) publishedEl.textContent = state.topics.filter((t) => t.status === 'published').length + ' đã xuất bản';
      if (!listEl) return;
      const rows = filtered();
      if (countEl) countEl.textContent = rows.length + ' / ' + state.topics.length + ' chương';
      if (!state.topics.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'book', title: 'Chưa có chương lý thuyết nào', text: 'Bắt đầu xây dựng lộ trình học tập bằng chương lý thuyết đầu tiên: tóm tắt, mục tiêu, nội dung cốt lõi và điều luật dẫn chiếu.', action: '<button type="button" class="btn btn-primary" id="emptyNewTopicBtn">' + ic('plus') + 'Tạo chương đầu tiên</button>' });
        const b = document.getElementById('emptyNewTopicBtn');
        if (b) b.addEventListener('click', () => openTopicModal(null));
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'search', title: 'Không tìm thấy chương phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc trạng thái để xem toàn bộ chương lý thuyết.', action: '<button type="button" class="btn btn-outline" data-clear-topic-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' });
        return;
      }
      listEl.innerHTML = '<div class="item-card-list">' + rows.map(cardHTML).join('') + '</div>';
    }

    function syncArrayInputs(el, selector) {
      return Array.from(el.querySelectorAll(selector + ' [data-arr-val]')).map((x) => x.value);
    }

    function openTopicModal(existing) {
      const isEdit = !!existing;
      let objectives = isEdit ? (existing.objectives || []).slice() : [''];
      let keyPoints = isEdit ? (existing.keyPoints || []).slice() : [''];
      if (!objectives.length) objectives = [''];
      if (!keyPoints.length) keyPoints = [''];
      const allRules = state.rules.slice().sort((a, b) => (a.article || '').localeCompare(b.article || '', 'vi'));
      const selectedRules = new Set(isEdit ? (existing.ruleIds || []).map(Number) : []);
      const formBody =
        '<form id="topicForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="form-grid">' +
            '<div class="field span-2" data-field="title"><label class="label" for="tfTitle">Tên chương <span class="req">*</span></label><input class="input" id="tfTitle" type="text" maxlength="120" autocomplete="off" value="' + esc(isEdit ? existing.title : '') + '" placeholder="Ví dụ: Chế tài trong hợp đồng"><span class="field-error"></span></div>' +
            '<div class="field" data-field="order"><label class="label" for="tfOrder">Thứ tự hiển thị</label><input class="input" id="tfOrder" type="number" min="0" step="1" value="' + esc(isEdit ? String(existing.order) : '') + '" placeholder="Tự động"><span class="field-hint">Để trống để hệ thống tự xếp vào cuối lộ trình.</span><span class="field-error"></span></div>' +
            '<div class="field" data-field="duration"><label class="label" for="tfDuration">Thời lượng (giờ) <span class="req">*</span></label><input class="input" id="tfDuration" type="number" min="1" max="12" step="0.5" value="' + esc(isEdit ? String(existing.duration || 2) : '2') + '"><span class="field-hint">Từ 1 đến 12 giờ.</span><span class="field-error"></span></div>' +
            '<div class="field" data-field="status"><label class="label" for="tfStatus">Trạng thái xuất bản</label><select class="select" id="tfStatus">' + optionsHTML([['draft', 'Bản nháp — chỉ giảng viên thấy'], ['published', 'Đã xuất bản — sinh viên có thể học'], ['archived', 'Lưu trữ — ẩn khỏi sinh viên']], isEdit ? existing.status : 'draft') + '</select><span class="field-error"></span></div>' +
            '<div class="field span-2" data-field="summary"><label class="label" for="tfSummary">Tóm tắt chương <span class="req">*</span></label><textarea class="textarea textarea-sm" id="tfSummary" maxlength="320" placeholder="Tóm tắt ngắn gọn nội dung trọng tâm của chương (tối thiểu 10 ký tự)…">' + esc(isEdit ? existing.summary : '') + '</textarea><span class="field-error"></span></div>' +
            '<div class="field span-2" data-field="content"><label class="label" for="tfContent">Nội dung lý thuyết <span class="req">*</span></label><textarea class="textarea" id="tfContent" rows="6" maxlength="6000" placeholder="Trình bày nội dung lý thuyết cốt lõi (tối thiểu 40 ký tự)…">' + esc(isEdit ? existing.content : '') + '</textarea><span class="field-error"></span></div>' +
            '<div class="field span-2" data-field="objectives"><span class="label">Mục tiêu học tập <span class="req">*</span></span><div class="field-array" id="objArray"></div><div><button type="button" class="btn btn-ghost btn-sm array-add" id="addObjBtn">' + ic('plus') + 'Thêm mục tiêu</button></div><span class="field-error"></span><span class="field-hint">Mỗi dòng là một mục tiêu học tập (tối thiểu 1 mục tiêu).</span></div>' +
            '<div class="field span-2" data-field="keyPoints"><span class="label">Ý chính cần ghi nhớ <span class="req">*</span></span><div class="field-array" id="kpArray"></div><div><button type="button" class="btn btn-ghost btn-sm array-add" id="addKpBtn">' + ic('plus') + 'Thêm ý chính</button></div><span class="field-error"></span><span class="field-hint">Mỗi dòng là một ý chính sinh viên cần nắm (tối thiểu 1 ý).</span></div>' +
            '<div class="field span-2" data-field="ruleIds"><span class="label">Điều luật dẫn chiếu trong chương</span>' +
              (allRules.length ? '<div class="rule-check-list">' + allRules.map((r) => '<label class="check" style="display:flex;padding:5px 0;border-bottom:1px dashed var(--line)"><input type="checkbox" data-rule-check value="' + r.id + '"' + (selectedRules.has(r.id) ? ' checked' : '') + '><span><strong>' + esc(r.article) + '</strong> — ' + esc(r.title) + (r.status === 'inactive' ? ' <em class="text-xs text-muted">(ngừng áp dụng)</em>' : '') + '</span></label>').join('') + '</div>' : '<div class="inline-note amber">' + ic('info') + '<span>Kho điều luật đang trống. Quản trị viên có thể bổ sung tại mục Cấu hình &amp; kho văn bản.</span></div>') +
              '<span class="field-hint">Các điều luật được chọn sẽ hiển thị kèm nội dung khi sinh viên mở chương lý thuyết.</span><span class="field-error"></span></div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="topicSaveBtn">' + ic('save') + (isEdit ? 'Lưu thay đổi' : 'Tạo chương lý thuyết') + '</button></div>' +
        '</form>';

      ui.openModal({
        title: isEdit ? 'Chỉnh sửa chương lý thuyết' : 'Tạo chương lý thuyết mới',
        subtitle: isEdit ? 'Cập nhật nội dung, mục tiêu và điều luật dẫn chiếu' : 'Thiết kế một chương trong lộ trình học tập của lớp',
        size: 'xl',
        body: formBody,
        onMount(el) {
          const form = el.querySelector('#topicForm');
          const objWrap = el.querySelector('#objArray');
          const kpWrap = el.querySelector('#kpArray');
          const saveBtn = el.querySelector('#topicSaveBtn');
          let saving = false;

          function arrRow(val, kind, idx) {
            const label = (kind === 'obj' ? 'Mục tiêu ' : 'Ý chính ') + (idx + 1);
            return '<div class="array-row"><input class="input input-sm" type="text" data-arr-val="' + kind + '" data-idx="' + idx + '" aria-label="' + label + '" maxlength="320" placeholder="' + (kind === 'obj' ? 'Ví dụ: Phân biệt được các loại chế tài trong hợp đồng' : 'Ví dụ: Phạt vi phạm và bồi thường thiệt hại có thể áp dụng đồng thời nếu có thỏa thuận') + '" value="' + esc(val || '') + '"><button type="button" class="icon-btn" data-arr-del="' + kind + '" data-idx="' + idx + '" aria-label="Xóa ' + label + '" title="Xóa dòng">' + ic('close') + '</button></div>';
          }
          function paintArrays() {
            objWrap.innerHTML = objectives.map((v, i) => arrRow(v, 'obj', i)).join('');
            kpWrap.innerHTML = keyPoints.map((v, i) => arrRow(v, 'kp', i)).join('');
          }
          function syncArrays() {
            objectives = syncArrayInputs(el, '#objArray');
            keyPoints = syncArrayInputs(el, '#kpArray');
          }
          paintArrays();

          el.querySelector('#addObjBtn').addEventListener('click', () => {
            syncArrays();
            objectives.push('');
            paintArrays();
            const inputs = objWrap.querySelectorAll('[data-arr-val]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          });
          el.querySelector('#addKpBtn').addEventListener('click', () => {
            syncArrays();
            keyPoints.push('');
            paintArrays();
            const inputs = kpWrap.querySelectorAll('[data-arr-val]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          });
          [objWrap, kpWrap].forEach((wrap) => wrap.addEventListener('click', (e) => {
            const del = e.target.closest('[data-arr-del]');
            if (!del) return;
            const kind = del.dataset.arrDel;
            syncArrays();
            if (kind === 'obj') {
              if (objectives.length <= 1) { ui.toast('Cần ít nhất một mục tiêu học tập.', 'warning'); return; }
              objectives.splice(Number(del.dataset.idx), 1);
            } else {
              if (keyPoints.length <= 1) { ui.toast('Cần ít nhất một ý chính cần ghi nhớ.', 'warning'); return; }
              keyPoints.splice(Number(del.dataset.idx), 1);
            }
            paintArrays();
          }));

          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            syncArrays();
            const title = el.querySelector('#tfTitle').value.trim();
            const orderRaw = el.querySelector('#tfOrder').value.trim();
            const durationRaw = el.querySelector('#tfDuration').value.trim();
            const summary = el.querySelector('#tfSummary').value.trim();
            const content = el.querySelector('#tfContent').value.trim();
            const duration = Number(durationRaw);
            const order = orderRaw === '' ? null : Number(orderRaw);
            const cleanObj = objectives.map((s) => s.trim()).filter(Boolean);
            const cleanKp = keyPoints.map((s) => s.trim()).filter(Boolean);
            let bad = null;
            if (title.length < 5) { setFieldError(form, 'title', 'Tên chương cần tối thiểu 5 ký tự.'); bad = bad || 'title'; }
            if (order !== null && (!Number.isFinite(order) || order < 0 || Math.round(order) !== order)) { setFieldError(form, 'order', 'Thứ tự phải là số nguyên không âm.'); bad = bad || 'order'; }
            if (!Number.isFinite(duration) || duration < 1 || duration > 12) { setFieldError(form, 'duration', 'Thời lượng chương phải từ 1 đến 12 giờ.'); bad = bad || 'duration'; }
            if (summary.length < 10) { setFieldError(form, 'summary', 'Tóm tắt chương cần tối thiểu 10 ký tự.'); bad = bad || 'summary'; }
            if (content.length < 40) { setFieldError(form, 'content', 'Nội dung lý thuyết cần tối thiểu 40 ký tự.'); bad = bad || 'content'; }
            if (cleanObj.length < 1) { setFieldError(form, 'objectives', 'Cần ít nhất một mục tiêu học tập (không để trống dòng).'); bad = bad || 'objectives'; }
            if (cleanKp.length < 1) { setFieldError(form, 'keyPoints', 'Cần ít nhất một ý chính cần ghi nhớ.'); bad = bad || 'keyPoints'; }
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu.');
              if (['objectives', 'keyPoints'].includes(bad)) {
                const target = el.querySelector(bad === 'objectives' ? '#objArray input' : '#kpArray input');
                if (target) { target.focus(); return; }
              }
              focusFirstError(form);
              return;
            }
            const ruleIds = Array.from(el.querySelectorAll('[data-rule-check]:checked')).map((x) => Number(x.value));
            const payload = { title, summary, content, status: el.querySelector('#tfStatus').value, duration, objectives: cleanObj, keyPoints: cleanKp, ruleIds };
            if (order !== null) payload.order = order;
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const saved = isEdit ? await api.topics.update(existing.id, payload, user) : await api.topics.create(payload, user);
              ui.closeModal();
              ui.toast(isEdit ? 'Đã cập nhật chương “' + saved.title + '”.' : 'Đã tạo chương “' + saved.title + '”.', 'success');
              state.topics = await api.topics.list();
              renderList();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              showFormError(form, (err && err.message) || 'Không thể lưu chương lý thuyết. Vui lòng thử lại.');
            }
          });
        }
      });
    }

    async function changeStatus(topic, select) {
      const next = select.value;
      const prev = topic.status;
      if (next === prev) return;
      select.disabled = true;
      try {
        const updated = await api.topics.update(topic.id, { status: next }, user);
        const idx = state.topics.findIndex((t) => t.id === topic.id);
        if (idx >= 0) state.topics[idx] = updated;
        ui.toast('Đã chuyển chương “' + updated.title + '” sang trạng thái ' + (ui.TOPIC_STATUS[next] ? ui.TOPIC_STATUS[next][0] : next) + '.', 'success');
      } catch (err) {
        select.value = prev;
        toastError(err, 'Không thể cập nhật trạng thái chương.');
      }
      select.disabled = false;
      renderList();
    }

    async function deleteTopic(topic) {
      const ok = await ui.confirmDialog({
        title: 'Xóa chương lý thuyết?', tone: 'danger', confirmText: 'Xóa vĩnh viễn', cancelText: 'Giữ lại',
        message: 'Chương “' + topic.title + '” sẽ bị xóa khỏi kho nội dung. Thao tác này không thể hoàn tác.',
        details: '<div class="text-sm text-muted">' + ic('info') + ' Chương đang được bài tập, tình huống hoặc sinh viên sử dụng sẽ không thể xóa — hãy chuyển sang “Lưu trữ”.</div>'
      });
      if (!ok) return;
      try {
        await api.topics.delete(topic.id, user);
        state.topics = state.topics.filter((t) => t.id !== topic.id);
        ui.toast('Đã xóa chương “' + topic.title + '”.', 'success');
        renderList();
      } catch (err) {
        if (err && err.code === 'IN_USE') {
          const archive = await ui.confirmDialog({
            title: 'Không thể xóa — chuyển sang Lưu trữ?', tone: 'warning', iconName: 'lock', confirmText: 'Chuyển sang Lưu trữ', cancelText: 'Giữ nguyên',
            message: (err.message || 'Chương đang được sử dụng.') + ' Bạn có muốn chuyển chương này sang trạng thái “Lưu trữ” để ẩn khỏi sinh viên mà vẫn bảo toàn dữ liệu không?'
          });
          if (archive) {
            try {
              await api.topics.update(topic.id, { status: 'archived' }, user);
              ui.toast('Đã chuyển chương “' + topic.title + '” sang Lưu trữ.', 'success');
              state.topics = await api.topics.list();
              renderList();
            } catch (e2) { toastError(e2, 'Không thể lưu trữ chương.'); }
          }
        } else {
          toastError(err, 'Không thể xóa chương lý thuyết.');
        }
      }
    }

    function onRootClick(e) {
      if (e.target.closest('#newTopicBtn')) { openTopicModal(null); return; }
      const editBtn = e.target.closest('[data-edit-topic]');
      if (editBtn) {
        const t = state.topics.find((x) => x.id === Number(editBtn.dataset.editTopic));
        if (t) openTopicModal(t);
        return;
      }
      const delBtn = e.target.closest('[data-del-topic]');
      if (delBtn) {
        const t = state.topics.find((x) => x.id === Number(delBtn.dataset.delTopic));
        if (t) deleteTopic(t);
        return;
      }
      if (e.target.closest('[data-clear-topic-filter]')) {
        state.filter.search = ''; state.filter.status = 'all';
        const s = document.getElementById('topicSearch'); if (s) s.value = '';
        const f = document.getElementById('topicStatusFilter'); if (f) f.value = 'all';
        renderList();
      }
    }
    function onRootChange(e) {
      const sel = e.target.closest('[data-status-topic]');
      if (!sel) return;
      const t = state.topics.find((x) => x.id === Number(sel.dataset.statusTopic));
      if (t) changeStatus(t, sel);
    }
    function onSearchInput(e) { state.filter.search = e.target.value; renderList(); }

    function renderShell() {
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Nội dung giảng dạy · Lý thuyết</span><h1>Quản lý chương lý thuyết</h1><p>Biên soạn lộ trình lý thuyết theo chương: mục tiêu học tập, nội dung cốt lõi, ý chính cần ghi nhớ và điều luật dẫn chiếu. Chương “Đã xuất bản” sẽ hiển thị trong không gian học tập của sinh viên.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-gold">' + ic('book') + '<span id="topicTotal"></span></span><span class="tag tag-green">' + ic('checkCircle') + '<span id="topicPublished"></span></span><button type="button" class="btn btn-primary" id="newTopicBtn">' + ic('plus') + 'Tạo chương mới</button></div></div>' +
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="topicSearch" type="search" placeholder="Tìm theo tên chương, tóm tắt hoặc nội dung…" aria-label="Tìm kiếm chương lý thuyết" value="' + esc(state.filter.search) + '"></div>' +
          '<select class="select" id="topicStatusFilter" aria-label="Lọc chương theo trạng thái" style="width:auto">' + optionsHTML([['all', 'Tất cả trạng thái'], ['published', 'Đã xuất bản'], ['draft', 'Bản nháp'], ['archived', 'Lưu trữ']], state.filter.status) + '</select>' +
          '<span class="result-count" id="topicCount"></span>' +
        '</div>' +
        '<div id="topicList"></div>';
      const searchEl = document.getElementById('topicSearch');
      if (searchEl) searchEl.addEventListener('input', onSearchInput);
      const filterEl = document.getElementById('topicStatusFilter');
      if (filterEl) filterEl.addEventListener('change', () => { state.filter.status = filterEl.value; renderList(); });
      renderList();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải chương lý thuyết…');
      try {
        const [topics, rules] = await Promise.all([api.topics.list(), api.rules.list()]);
        state.topics = topics;
        state.rules = rules;
        ruleMap.clear();
        rules.forEach((r) => ruleMap.set(r.id, r));
        renderShell();
        root.addEventListener('click', onRootClick);
        root.addEventListener('change', onRootChange);
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu chương lý thuyết.', 'topicRetry');
        const r = document.getElementById('topicRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     GIẢNG VIÊN — QUẢN LÝ TÌNH HUỐNG HỢP ĐỒNG
     ========================================================================== */
  CL.registerPage('teacher-case-manage', async function (ctx) {
    const { root, user, api } = ctx;
    const LIB = (api.constants && api.constants.CASE_LIABILITY_OPTIONS) || [];
    const TYPES = ['Hợp đồng dân sự', 'Hợp đồng thương mại', 'Hợp đồng dịch vụ', 'Hợp đồng lao động'];
    const DIFFICULTIES = ['Cơ bản', 'Trung bình', 'Nâng cao'];
    const RISKS = ['Thấp', 'Trung bình', 'Cao'];
    const state = { cases: [], topics: [], branches: [], rules: [], filter: { search: '', status: 'all', type: 'all' } };
    const topicMap = new Map();
    const branchMap = new Map();
    const ruleMap = new Map();

    function syncMaps() {
      topicMap.clear(); state.topics.forEach((t) => topicMap.set(t.id, t));
      branchMap.clear(); state.branches.forEach((b) => branchMap.set(b.id, b));
      ruleMap.clear(); state.rules.forEach((r) => ruleMap.set(r.id, r));
    }
    function idxName(map, id, fallback) {
      const item = map.get(id) || map.get(Number(id));
      if (!item) return fallback || '—';
      return item.title || item.name || item.article || fallback || '—';
    }
    function ruleLabel(r) { return r.article + ' — ' + r.title; }
    function clauseRuleCount(c) {
      const ids = new Set();
      (c.clauses || []).forEach((cl) => { if (cl.ruleId) ids.add(Number(cl.ruleId)); (cl.extraRuleIds || []).forEach((x) => ids.add(Number(x))); });
      return ids.size;
    }

    async function reloadCases() {
      state.cases = await api.cases.list();
      renderList();
      updateCounts();
    }
    function updateCounts() {
      const total = state.cases.length;
      const pub = state.cases.filter((c) => c.status === 'published').length;
      const t1 = document.getElementById('caseCountTag'); if (t1) t1.innerHTML = ic('briefcase') + total + ' tình huống';
      const t2 = document.getElementById('casePubTag'); if (t2) t2.innerHTML = ic('checkCircle') + pub + ' đã xuất bản';
    }

    function filtered() {
      const q = state.filter.search.trim().toLowerCase();
      return state.cases.filter((c) => {
        if (state.filter.status !== 'all' && c.status !== state.filter.status) return false;
        if (state.filter.type !== 'all' && c.type !== state.filter.type) return false;
        if (!q) return true;
        return [c.title, c.contractTitle, c.summary, c.type, c.difficulty, (c.parties || {}).partyA, (c.parties || {}).partyB, (c.clauses || []).map((cl) => cl.title + ' ' + cl.text).join(' ')].join(' ').toLowerCase().includes(q);
      });
    }

    function caseCardHTML(c) {
      const st = ui.CASE_STATUS[c.status] || [c.status, 'slate'];
      return '<article class="manage-card">' +
        '<span class="card-icon sm">' + ic('briefcase') + '</span>' +
        '<div class="manage-card-main">' +
          '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h3>' + esc(c.title) + '</h3><span class="badge badge-' + st[1] + '">' + esc(st[0]) + '</span><span class="tag tag-blue">' + esc(c.type || 'Hợp đồng') + '</span><span class="tag">' + esc(c.difficulty || 'Cơ bản') + '</span></div>' +
          '<p class="mc-summary">' + esc(c.summary || '') + '</p>' +
          '<div class="meta-row"><span>' + ic('book') + ' ' + esc(idxName(topicMap, c.topicId, 'Chưa chọn chương')) + '</span><span>' + ic('scale') + ' ' + esc(idxName(branchMap, c.branchId, 'Ngành luật')) + '</span><span>' + ic('layers') + ' ' + (c.clauses || []).length + ' điều khoản · ' + clauseRuleCount(c) + ' điều luật</span><span>' + ic('users') + ' ' + esc((c.parties || {}).partyA || '—') + ' ↔ ' + esc((c.parties || {}).partyB || '—') + '</span>' + (c.updatedAt ? '<span>' + ic('refresh') + ' ' + esc(ui.fmtRelative(c.updatedAt)) + '</span>' : '') + '</div>' +
          '<div class="status-select-row"><label class="text-xs text-muted" for="caseStatus' + c.id + '">Trạng thái hiển thị:</label><select class="select" id="caseStatus' + c.id + '" data-status-case="' + c.id + '" aria-label="Đổi trạng thái tình huống ' + esc(c.title) + '">' + optionsHTML([['draft', 'Bản nháp'], ['published', 'Đã xuất bản'], ['archived', 'Lưu trữ']], c.status) + '</select><span class="field-hint">Sinh viên chỉ thấy tình huống “Đã xuất bản”.</span></div>' +
        '</div>' +
        '<div class="mc-actions">' +
          '<button type="button" class="icon-btn" data-preview-case="' + c.id + '" aria-label="Xem trước tình huống ' + esc(c.title) + '" title="Xem trước">' + ic('eye') + '</button>' +
          '<button type="button" class="icon-btn" data-edit-case="' + c.id + '" aria-label="Chỉnh sửa tình huống ' + esc(c.title) + '" title="Chỉnh sửa">' + ic('edit') + '</button>' +
          '<button type="button" class="icon-btn icon-btn-danger" data-del-case="' + c.id + '" aria-label="Xóa tình huống ' + esc(c.title) + '" title="Xóa">' + ic('trash') + '</button>' +
        '</div>' +
      '</article>';
    }

    function renderList() {
      const listEl = document.getElementById('caseList');
      const countEl = document.getElementById('caseResultCount');
      if (!listEl) return;
      const rows = filtered();
      if (countEl) countEl.textContent = rows.length + ' / ' + state.cases.length + ' tình huống';
      if (!state.cases.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'briefcase', title: 'Chưa có tình huống hợp đồng nào', text: 'Tạo tình huống đầu tiên để sinh viên được đọc hợp đồng, gắn nhãn hành vi vi phạm, chọn bên vi phạm và trách nhiệm pháp lý dự kiến.', action: '<button type="button" class="btn btn-primary" data-empty-new-case>' + ic('plus') + 'Tạo tình huống đầu tiên</button>' });
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'search', title: 'Không tìm thấy tình huống phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc trạng thái / loại hợp đồng để xem toàn bộ tình huống.', action: '<button type="button" class="btn btn-outline" data-clear-case-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' });
        return;
      }
      listEl.innerHTML = '<div class="item-card-list">' + rows.map(caseCardHTML).join('') + '</div>';
    }

    /* ---------------------------- Preview ---------------------------- */
    function openPreview(c) {
      const st = ui.CASE_STATUS[c.status] || [c.status, 'slate'];
      const clauses = c.clauses || [];
      const body =
        '<div class="preview-panel mb-16">' +
          '<div class="pp-meta"><span class="tag tag-blue">' + esc(c.type) + '</span><span class="tag">' + ic('layers') + ' ' + esc(c.difficulty || 'Cơ bản') + '</span><span class="badge badge-' + st[1] + '">' + esc(st[0]) + '</span></div>' +
          '<h4>' + esc(c.contractTitle || c.title) + '</h4>' +
          '<p><strong>Bên A:</strong> ' + esc((c.parties || {}).partyA || '—') + '\n<strong>Bên B:</strong> ' + esc((c.parties || {}).partyB || '—') + '\n\n' + esc(c.scenario || '') + '</p>' +
        '</div>' +
        '<div class="section-head"><div><h2>' + ic('contract') + 'Điều khoản &amp; đáp án mẫu</h2><p>' + clauses.length + ' điều khoản — đây là góc nhìn của giảng viên, sinh viên không thấy phần đáp án mẫu.</p></div></div>' +
        clauses.map((cl, i) => {
          const sug = cl.suggested || {};
          const rule = ruleMap.get(Number(cl.ruleId));
          const extras = (cl.extraRuleIds || []).map((id) => ruleMap.get(Number(id))).filter(Boolean);
          return '<div class="preview-clause" style="padding:12px 0;border-bottom:1px solid var(--line)">' +
            '<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:5px"><span class="code-chip">' + esc(cl.code || ('Điều ' + (i + 1))) + '</span><strong>' + esc(cl.title || '') + '</strong><span class="badge badge-' + (sug.violated ? 'red' : 'green') + '">' + (sug.violated ? 'Có vi phạm' : 'Không vi phạm') + '</span>' + (sug.violated ? '<span class="tag">' + (sug.party === 'partyB' ? 'Bên B' : 'Bên A') + ' vi phạm</span>' : '') + '</div>' +
            '<span>' + esc(cl.text || '') + '</span>' +
            '<span style="margin-top:6px"><em>Đáp án mẫu:</em> ' + esc(sug.explanation || '—') + '</span>' +
            ((sug.liabilities || []).length ? '<div class="pill-row" style="margin-top:7px">' + sug.liabilities.map((l) => '<span class="tag tag-gold">' + ic('scale') + esc(l) + '</span>').join('') + '</div>' : '') +
            (rule || extras.length ? '<div class="text-xs text-muted" style="margin-top:6px">' + ic('scale') + ' ' + esc([rule].concat(extras).filter(Boolean).map(ruleLabel).join('; ')) + '</div>' : '') +
          '</div>';
        }).join('');
      ui.openModal({ title: c.title, subtitle: 'Xem trước tình huống · ' + (c.type || 'Hợp đồng'), size: 'lg', body });
    }

    /* ---------------------------- Create / Edit ---------------------------- */
    function blankClause(n) {
      return { id: '', code: 'Điều ' + n, title: '', text: '', ruleId: '', extraRuleIds: [], risk: 'Thấp', liabilities: [], suggested: { violated: false, party: 'none', explanation: '', liabilities: [] } };
    }
    function normalizeLocalClause(cl, idx) {
      const sug = cl.suggested || {};
      return {
        id: cl.id || '',
        code: cl.code || ('Điều ' + (idx + 1)),
        title: cl.title || '',
        text: cl.text || '',
        ruleId: cl.ruleId ? Number(cl.ruleId) : '',
        extraRuleIds: Array.isArray(cl.extraRuleIds) ? cl.extraRuleIds.map(Number) : [],
        risk: RISKS.includes(cl.risk) ? cl.risk : 'Thấp',
        liabilities: Array.isArray(cl.liabilities) ? cl.liabilities.slice() : [],
        suggested: {
          violated: !!sug.violated,
          party: ['partyA', 'partyB'].includes(sug.party) ? sug.party : 'none',
          explanation: sug.explanation || '',
          liabilities: Array.isArray(sug.liabilities) ? sug.liabilities.slice() : []
        }
      };
    }
    function ruleSelectOptions(current, allowEmpty) {
      const sorted = state.rules.slice().sort((a, b) => (a.article || '').localeCompare(b.article || '', 'vi'));
      return (allowEmpty ? '<option value="">— Không dẫn chiếu —</option>' : '') + sorted.map((r) => '<option value="' + r.id + '"' + (Number(current) === r.id ? ' selected' : '') + '>' + esc(ruleLabel(r)) + (r.status === 'inactive' ? ' (ngừng áp dụng)' : '') + '</option>').join('');
    }
    function clauseCardHTML(cl, idx, total) {
      const sug = cl.suggested;
      const violated = !!sug.violated;
      const partyVal = violated ? (sug.party === 'partyB' ? 'partyB' : 'partyA') : 'none';
      return '<div class="clause-editor-card" data-clause-card data-clause-id="' + esc(cl.id || '') + '" data-clause-index="' + idx + '">' +
        '<div class="clause-editor-head"><strong><span>' + (idx + 1) + '</span>Điều khoản thứ ' + (idx + 1) + (cl.id ? ' · ' + esc(cl.id) : '') + '</strong>' +
          '<button type="button" class="icon-btn remove-clause-btn" data-remove-clause="' + idx + '" aria-label="Xóa điều khoản thứ ' + (idx + 1) + '" title="Xóa điều khoản"' + (total <= 1 ? ' disabled' : '') + '>' + ic('trash') + '</button></div>' +
        '<div class="form-grid">' +
          '<div class="field"><label class="label">Tên điều khoản <span class="req">*</span></label><input class="input" type="text" data-cl="title" maxlength="140" value="' + esc(cl.title) + '" placeholder="Ví dụ: Nghĩa vụ thanh toán"></div>' +
          '<div class="field"><label class="label">Mã hiển thị</label><input class="input" type="text" data-cl="code" maxlength="24" value="' + esc(cl.code) + '" placeholder="Điều 1"></div>' +
          '<div class="field span-2"><label class="label">Nội dung điều khoản <span class="req">*</span></label><textarea class="textarea textarea-sm" data-cl="text" rows="3" maxlength="2000" placeholder="Nguyên văn điều khoản trong hợp đồng (tối thiểu 10 ký tự)…">' + esc(cl.text) + '</textarea></div>' +
          '<div class="field"><label class="label">Điều luật dẫn chiếu chính</label><select class="select" data-cl="ruleId">' + ruleSelectOptions(cl.ruleId, true) + '</select></div>' +
          '<div class="field"><label class="label">Mức rủi ro pháp lý</label><select class="select" data-cl="risk">' + optionsHTML(RISKS.map((r) => [r, r]), cl.risk) + '</select></div>' +
          '<div class="field span-2"><span class="label">Trách nhiệm pháp lý có thể áp dụng <span class="req">*</span></span>' +
            '<div class="check-grid">' + LIB.map((o) => '<label class="check-pill"><input type="checkbox" data-cl="liability" value="' + esc(o) + '"' + (cl.liabilities.includes(o) ? ' checked' : '') + '><span>' + esc(o) + '</span></label>').join('') + '</div>' +
            '<span class="field-hint">Là các phương án trách nhiệm sinh viên được phép chọn khi phân tích điều khoản này. Nên chọn cả các phương án nhiễu hợp lý.</span></div>' +
        '</div>' +
        '<div class="clause-subbox">' +
          '<div class="clause-subbox-title">' + ic('target') + 'Đáp án mẫu &amp; dẫn chiếu bổ sung</div>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="label">Đánh giá điều khoản</label><select class="select" data-cl="violated">' + optionsHTML([['0', 'Không vi phạm'], ['1', 'Có vi phạm']], violated ? '1' : '0') + '</select></div>' +
            '<div class="field"><label class="label">Bên vi phạm (đáp án)</label><select class="select" data-cl="party"' + (violated ? '' : ' disabled') + '>' + optionsHTML([['none', 'Không có'], ['partyA', 'Bên A'], ['partyB', 'Bên B']], partyVal) + '</select></div>' +
            '<div class="field span-2"><label class="label">Giải thích đáp án mẫu</label><textarea class="textarea textarea-sm" data-cl="explanation" rows="2" maxlength="1200" placeholder="Lý giải căn cứ pháp lý và hướng phân tích đúng…">' + esc(sug.explanation || '') + '</textarea></div>' +
            '<div class="field span-2"><span class="label">Trách nhiệm pháp lý đúng (đáp án mẫu)</span>' +
              '<div class="check-grid">' + LIB.map((o) => '<label class="check-pill"><input type="checkbox" data-sug-liability value="' + esc(o) + '"' + (sug.liabilities.includes(o) ? ' checked' : '') + (violated ? '' : ' disabled') + '><span>' + esc(o) + '</span></label>').join('') + '</div>' +
              '<span class="field-hint">Chỉ tính khi điều khoản được đánh giá “Có vi phạm”.</span></div>' +
            '<div class="field span-2"><span class="label">Điều luật dẫn chiếu bổ sung</span>' +
              (state.rules.length ? '<div class="rule-check-list rule-check-list" style="max-height:130px">' + state.rules.slice().sort((a, b) => (a.article || '').localeCompare(b.article || '', 'vi')).map((r) => '<label class="check" style="display:flex;padding:4px 0"><input type="checkbox" data-extra-rule value="' + r.id + '"' + (cl.extraRuleIds.includes(r.id) ? ' checked' : '') + '><span>' + esc(ruleLabel(r)) + '</span></label>').join('') + '</div>' : '<span class="field-hint">Kho điều luật trống.</span>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function fieldHTML(name, label, control, hint, span) {
      return '<div class="field' + (span ? ' span-2' : '') + '" data-field="' + name + '"><label class="label" for="' + name + '">' + label + '</label>' + control + (hint ? '<span class="field-hint">' + hint + '</span>' : '') + '<span class="field-error"></span></div>';
    }

    function openCaseModal(existing) {
      const isEdit = !!existing;
      const c = existing || {};
      let clauses = isEdit ? (c.clauses || []).map(normalizeLocalClause) : [];
      if (!clauses.length) clauses.push(blankClause(1));
      const topicOptions = '<option value="">— Chọn chương lý thuyết —</option>' + state.topics.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((t) => '<option value="' + t.id + '"' + (Number(c.topicId) === t.id ? ' selected' : '') + '>' + esc('Chương ' + t.order + ' · ' + t.title) + (t.status !== 'published' ? ' (' + (ui.TOPIC_STATUS[t.status] ? ui.TOPIC_STATUS[t.status][0] : t.status) + ')' : '') + '</option>').join('');
      const branchOptions = state.branches.map((b) => '<option value="' + esc(b.id) + '"' + ((c.branchId || 'luat-dan-su') === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('');
      const body =
        '<form id="caseForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="form-grid">' +
            fieldHTML('title', 'Tên tình huống <span class="req">*</span>', '<input class="input" id="title" type="text" maxlength="140" value="' + esc(c.title || '') + '" placeholder="Ví dụ: Tranh chấp phạt vi phạm và bồi thường trong hợp đồng mua bán">', 'Tối thiểu 5 ký tự, hiển thị trên thẻ tình huống của sinh viên.', true) +
            fieldHTML('type', 'Loại hợp đồng', '<select class="select" id="type">' + optionsHTML(TYPES.map((t) => [t, t]), c.type || 'Hợp đồng dân sự') + '</select>') +
            fieldHTML('difficulty', 'Độ khó', '<select class="select" id="difficulty">' + optionsHTML(DIFFICULTIES.map((t) => [t, t]), c.difficulty || 'Cơ bản') + '</select>') +
            fieldHTML('topicId', 'Chương lý thuyết liên kết <span class="req">*</span>', '<select class="select" id="topicId">' + topicOptions + '</select>') +
            fieldHTML('branchId', 'Ngành luật <span class="req">*</span>', '<select class="select" id="branchId">' + branchOptions + '</select>') +
            fieldHTML('contractTitle', 'Tên hợp đồng <span class="req">*</span>', '<input class="input" id="contractTitle" type="text" maxlength="160" value="' + esc(c.contractTitle || '') + '" placeholder="Ví dụ: Hợp đồng mua bán hàng hóa số 15/2026/HĐMB">', 'Tối thiểu 5 ký tự, hiển thị ở đầu văn bản hợp đồng.', true) +
            fieldHTML('partyA', 'Bên A <span class="req">*</span>', '<input class="input" id="partyA" type="text" maxlength="120" value="' + esc((c.parties || {}).partyA || '') + '" placeholder="Ví dụ: Công ty TNHH Thương mại An Phát">', 'Tối thiểu 3 ký tự.') +
            fieldHTML('partyB', 'Bên B <span class="req">*</span>', '<input class="input" id="partyB" type="text" maxlength="120" value="' + esc((c.parties || {}).partyB || '') + '" placeholder="Ví dụ: Công ty CP Chế biến Hạt Điều Bình Phước">', 'Tối thiểu 3 ký tự.') +
            fieldHTML('summary', 'Tóm tắt tình huống <span class="req">*</span>', '<textarea class="textarea textarea-sm" id="summary" maxlength="500" placeholder="Tóm tắt ngắn gọn bối cảnh và mâu thuẫn chính (tối thiểu 20 ký tự)…">' + esc(c.summary || '') + '</textarea>', 'Tối thiểu 20 ký tự.', true) +
            fieldHTML('scenario', 'Diễn biến tình huống <span class="req">*</span>', '<textarea class="textarea" id="scenario" maxlength="4000" placeholder="Mô tả diễn biến thực tế: các bên đã làm gì, vi phạm điều khoản nào, thiệt hại ra sao (tối thiểu 50 ký tự)…">' + esc(c.scenario || '') + '</textarea>', 'Tối thiểu 50 ký tự. Phần này hiển thị ở đầu văn bản hợp đồng của sinh viên.', true) +
          '</div>' +
          '<div class="section-head mt-24"><div><h2>' + ic('contract') + 'Các điều khoản hợp đồng <span class="count-pill" id="clauseCount">' + clauses.length + ' điều khoản</span></h2><p>Mỗi điều khoản cần tên, nội dung, điều luật dẫn chiếu và đáp án mẫu (có vi phạm hay không, bên nào, trách nhiệm pháp lý nào).</p></div><button type="button" class="btn btn-outline btn-sm" id="addClauseBtn">' + ic('plus') + 'Thêm điều khoản</button></div>' +
          '<div class="clause-editor-list" id="clauseList"></div>' +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="caseSaveBtn">' + ic('save') + (isEdit ? 'Lưu thay đổi' : 'Tạo tình huống') + '</button></div>' +
        '</form>';

      ui.openModal({
        title: isEdit ? 'Chỉnh sửa tình huống hợp đồng' : 'Tạo tình huống hợp đồng mới',
        subtitle: isEdit ? 'Cập nhật nội dung hợp đồng, điều khoản và đáp án mẫu' : 'Thiết kế một tình huống để sinh viên rèn kỹ năng phân tích hợp đồng',
        size: 'xl',
        body,
        onMount(el) {
          const form = el.querySelector('#caseForm');
          const listEl = el.querySelector('#clauseList');
          const countEl = el.querySelector('#clauseCount');
          const saveBtn = el.querySelector('#caseSaveBtn');
          let saving = false;

          function paintClauses() {
            listEl.innerHTML = clauses.map((cl, i) => clauseCardHTML(cl, i, clauses.length)).join('');
            listEl.querySelectorAll('[data-clause-card]').forEach((card, index) => {
              card.querySelectorAll('.field > label.label').forEach((label) => {
                const control = label.nextElementSibling;
                control.id = 'clause-' + index + '-' + control.dataset.cl;
                label.htmlFor = control.id;
              });
            });
            if (countEl) countEl.textContent = clauses.length + ' điều khoản';
          }
          function syncClauses() {
            clauses = Array.from(listEl.querySelectorAll('[data-clause-card]')).map((card) => {
              const get = (name) => card.querySelector('[data-cl="' + name + '"]');
              const violated = get('violated').value === '1';
              const partyRaw = get('party').value;
              return {
                id: card.dataset.clauseId || '',
                code: get('code').value.trim(),
                title: get('title').value.trim(),
                text: get('text').value.trim(),
                ruleId: get('ruleId').value ? Number(get('ruleId').value) : null,
                risk: get('risk').value,
                extraRuleIds: Array.from(card.querySelectorAll('[data-extra-rule]:checked')).map((x) => Number(x.value)),
                liabilities: Array.from(card.querySelectorAll('[data-cl="liability"]:checked')).map((x) => x.value),
                suggested: {
                  violated,
                  party: violated ? (partyRaw === 'partyB' ? 'partyB' : 'partyA') : 'none',
                  explanation: get('explanation').value.trim(),
                  liabilities: violated ? Array.from(card.querySelectorAll('[data-sug-liability]:checked')).map((x) => x.value) : []
                }
              };
            });
            return clauses;
          }
          paintClauses();

          el.querySelector('#addClauseBtn').addEventListener('click', () => {
            syncClauses();
            clauses.push(blankClause(clauses.length + 1));
            paintClauses();
            const cards = listEl.querySelectorAll('[data-clause-card]');
            const last = cards[cards.length - 1];
            if (last) { const input = last.querySelector('[data-cl="title"]'); if (input) input.focus(); last.scrollIntoView({ block: 'nearest' }); }
          });
          listEl.addEventListener('click', (e) => {
            const rm = e.target.closest('[data-remove-clause]');
            if (!rm) return;
            syncClauses();
            if (clauses.length <= 1) { ui.toast('Cần ít nhất một điều khoản hợp đồng.', 'warning'); return; }
            clauses.splice(Number(rm.dataset.removeClause), 1);
            paintClauses();
          });
          listEl.addEventListener('change', (e) => {
            const sel = e.target.closest('[data-cl="violated"]');
            if (!sel) return;
            const card = sel.closest('[data-clause-card]');
            const violated = sel.value === '1';
            const partySel = card.querySelector('[data-cl="party"]');
            if (violated) {
              if (!partySel.value || partySel.value === 'none') partySel.value = 'partyA';
            } else {
              partySel.value = 'none';
            }
            partySel.disabled = !violated;
            card.querySelectorAll('[data-sug-liability]').forEach((cb) => {
              cb.disabled = !violated;
              if (!violated) cb.checked = false;
            });
          });

          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            form.querySelectorAll('[data-clause-card]').forEach((card) => { card.style.borderColor = ''; });
            syncClauses();
            const val = (id) => el.querySelector('#' + id).value.trim();
            const title = val('title');
            const contractTitle = val('contractTitle');
            const partyA = val('partyA');
            const partyB = val('partyB');
            const summary = val('summary');
            const scenario = val('scenario');
            const type = el.querySelector('#type').value;
            const difficulty = el.querySelector('#difficulty').value;
            const topicId = el.querySelector('#topicId').value;
            const branchId = el.querySelector('#branchId').value;
            let bad = null;
            const mark = (name, msg) => { setFieldError(form, name, msg); if (!bad) bad = name; };
            if (title.length < 5) mark('title', 'Tên tình huống cần tối thiểu 5 ký tự.');
            if (contractTitle.length < 5) mark('contractTitle', 'Tên hợp đồng cần tối thiểu 5 ký tự.');
            if (partyA.length < 3) mark('partyA', 'Tên Bên A cần tối thiểu 3 ký tự.');
            if (partyB.length < 3) mark('partyB', 'Tên Bên B cần tối thiểu 3 ký tự.');
            if (!topicId) mark('topicId', 'Hãy chọn chương lý thuyết liên kết.');
            if (!branchId) mark('branchId', 'Hãy chọn ngành luật áp dụng.');
            if (summary.length < 20) mark('summary', 'Tóm tắt tình huống cần tối thiểu 20 ký tự.');
            if (scenario.length < 50) mark('scenario', 'Diễn biến tình huống cần tối thiểu 50 ký tự.');
            let clauseError = '';
            for (let i = 0; i < clauses.length; i += 1) {
              const cl = clauses[i];
              if (!cl.title) { clauseError = 'Điều khoản thứ ' + (i + 1) + ': hãy nhập tên điều khoản.'; break; }
              if (cl.text.length < 10) { clauseError = 'Điều khoản thứ ' + (i + 1) + ' (“' + cl.title + '”): nội dung cần tối thiểu 10 ký tự.'; break; }
              if (cl.suggested.violated && !cl.suggested.liabilities.length) {
                clauseError = 'Điều khoản thứ ' + (i + 1) + ': chọn ít nhất một trách nhiệm pháp lý đúng trong đáp án mẫu.';
                break;
              }
            }
            if (clauseError) {
              showFormError(form, clauseError + ' Vui lòng kiểm tra lại phần điều khoản hợp đồng.');
              const firstClauseBad = clauses.findIndex((cl) => !cl.title || cl.text.length < 10 || (cl.suggested.violated && !cl.suggested.liabilities.length));
              const card = listEl.querySelectorAll('[data-clause-card]')[firstClauseBad];
              if (card) {
                card.style.borderColor = 'var(--red)';
                card.scrollIntoView({ block: 'center', behavior: 'smooth' });
                const cl = clauses[firstClauseBad];
                const target = card.querySelector(!cl.title ? '[data-cl="title"]' : cl.text.length < 10 ? '[data-cl="text"]' : '[data-sug-liability]');
                if (target) target.focus();
              }
              return;
            }
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu.');
              focusFirstError(form);
              return;
            }
            const payload = {
              title, type, topicId: Number(topicId), branchId, difficulty,
              status: isEdit ? existing.status : 'draft',
              contractTitle, parties: { partyA, partyB }, summary, scenario, clauses
            };
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const saved = isEdit ? await api.cases.update(existing.id, payload, user) : await api.cases.create(payload, user);
              ui.closeModal();
              ui.toast(isEdit ? 'Đã cập nhật tình huống “' + saved.title + '”.' : 'Đã tạo tình huống “' + saved.title + '” ở trạng thái Bản nháp.', 'success');
              if (!isEdit && saved.status === 'draft') {
                // giữ nguyên trạng thái nháp để giảng viên rà soát trước khi xuất bản
              }
              await reloadCases();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              showFormError(form, (err && err.message) || 'Không thể lưu tình huống. Vui lòng thử lại.');
            }
          });
        }
      });
    }

    async function changeStatus(item, select) {
      const next = select.value;
      const prev = item.status;
      if (next === prev) return;
      select.disabled = true;
      try {
        const updated = await api.cases.update(item.id, { status: next }, user);
        const idx = state.cases.findIndex((x) => x.id === item.id);
        if (idx >= 0) state.cases[idx] = updated;
        ui.toast('Đã chuyển tình huống “' + updated.title + '” sang trạng thái ' + ((ui.CASE_STATUS[next] || [next])[0]) + '.', 'success');
        renderList();
        updateCounts();
      } catch (err) {
        select.value = prev;
        select.disabled = false;
        ui.toast((err && err.message) || 'Không thể cập nhật trạng thái tình huống.', 'error');
      }
    }

    async function deleteCase(item) {
      const ok = await ui.confirmDialog({
        title: 'Xóa tình huống hợp đồng?', tone: 'danger', iconName: 'trash', confirmText: 'Xóa vĩnh viễn', cancelText: 'Giữ lại',
        message: 'Tình huống “' + item.title + '” cùng toàn bộ điều khoản và đáp án mẫu sẽ bị xóa khỏi kho nội dung. Thao tác này không thể hoàn tác.',
        details: '<div class="text-sm text-muted">' + ic('info') + ' Tình huống đang được bài tập, cây quyết định hoặc sinh viên sử dụng sẽ không thể xóa — hãy chuyển sang “Lưu trữ”.</div>'
      });
      if (!ok) return;
      try {
        await api.cases.delete(item.id, user);
        state.cases = state.cases.filter((x) => x.id !== item.id);
        ui.toast('Đã xóa tình huống “' + item.title + '”.', 'success');
        renderList();
        updateCounts();
      } catch (err) {
        if (err && err.code === 'IN_USE') {
          const archive = await ui.confirmDialog({
            title: 'Không thể xóa — chuyển sang Lưu trữ?', tone: 'warning', iconName: 'lock', confirmText: 'Chuyển sang Lưu trữ', cancelText: 'Giữ nguyên',
            message: (err.message || 'Tình huống đang được sử dụng.') + ' Bạn có muốn chuyển tình huống này sang trạng thái “Lưu trữ” để ẩn khỏi sinh viên mà vẫn bảo toàn dữ liệu liên quan không?'
          });
          if (archive) {
            try {
              await api.cases.update(item.id, { status: 'archived' }, user);
              ui.toast('Đã chuyển tình huống “' + item.title + '” sang Lưu trữ.', 'success');
              await reloadCases();
            } catch (e2) { ui.toast((e2 && e2.message) || 'Không thể lưu trữ tình huống.', 'error'); }
          }
        } else {
          ui.toast((err && err.message) || 'Không thể xóa tình huống.', 'error');
        }
      }
    }

    function resetFilter() {
      state.filter.search = ''; state.filter.status = 'all'; state.filter.type = 'all';
      const s = document.getElementById('caseSearch'); if (s) s.value = '';
      const st = document.getElementById('caseStatusFilter'); if (st) st.value = 'all';
      const ty = document.getElementById('caseTypeFilter'); if (ty) ty.value = 'all';
      renderList();
    }

    function onRootClick(e) {
      if (e.target.closest('#newCaseBtn') || e.target.closest('[data-empty-new-case]')) { openCaseModal(null); return; }
      if (e.target.closest('[data-clear-case-filter]')) { resetFilter(); return; }
      const editBtn = e.target.closest('[data-edit-case]');
      if (editBtn) { const c = state.cases.find((x) => x.id === Number(editBtn.dataset.editCase)); if (c) openCaseModal(c); return; }
      const delBtn = e.target.closest('[data-del-case]');
      if (delBtn) { const c = state.cases.find((x) => x.id === Number(delBtn.dataset.delCase)); if (c) deleteCase(c); return; }
      const prevBtn = e.target.closest('[data-preview-case]');
      if (prevBtn) { const c = state.cases.find((x) => x.id === Number(prevBtn.dataset.previewCase)); if (c) openPreview(c); return; }
    }
    function onRootChange(e) {
      const sel = e.target.closest('[data-status-case]');
      if (!sel) return;
      const c = state.cases.find((x) => x.id === Number(sel.dataset.statusCase));
      if (c) changeStatus(c, sel);
    }
    function renderShell() {
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Nội dung giảng dạy · Tình huống hợp đồng</span><h1>Quản lý tình huống hợp đồng</h1><p>Thiết kế hợp đồng mẫu kèm điều khoản, điều luật dẫn chiếu và đáp án mẫu. Sinh viên sẽ đọc từng điều khoản, xác định hành vi vi phạm, bên vi phạm và trách nhiệm pháp lý dự kiến.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-gold" id="caseCountTag"></span><span class="tag tag-green" id="casePubTag"></span><button type="button" class="btn btn-primary" id="newCaseBtn">' + ic('plus') + 'Tạo tình huống mới</button></div></div>' +
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="caseSearch" type="search" placeholder="Tìm theo tên tình huống, hợp đồng, các bên, điều khoản…" aria-label="Tìm kiếm tình huống hợp đồng" value="' + esc(state.filter.search) + '"></div>' +
          '<select class="select" id="caseStatusFilter" aria-label="Lọc theo trạng thái" style="width:auto">' + optionsHTML([['all', 'Tất cả trạng thái'], ['published', 'Đã xuất bản'], ['draft', 'Bản nháp'], ['archived', 'Lưu trữ']], state.filter.status) + '</select>' +
          '<select class="select" id="caseTypeFilter" aria-label="Lọc theo loại hợp đồng" style="width:auto">' + optionsHTML([['all', 'Tất cả loại hợp đồng']].concat(TYPES.map((t) => [t, t])), state.filter.type) + '</select>' +
          '<span class="result-count" id="caseResultCount"></span>' +
        '</div>' +
        '<div id="caseList"></div>';
      const searchEl = document.getElementById('caseSearch');
      searchEl.addEventListener('input', () => { state.filter.search = searchEl.value; renderList(); });
      document.getElementById('caseStatusFilter').addEventListener('change', (e) => { state.filter.status = e.target.value; renderList(); });
      document.getElementById('caseTypeFilter').addEventListener('change', (e) => { state.filter.type = e.target.value; renderList(); });
      updateCounts();
      renderList();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải danh sách tình huống hợp đồng…');
      try {
        const [cases, topics, branches, rules] = await Promise.all([
          api.cases.list(), api.topics.list(), api.lawBranches.list(), api.rules.list()
        ]);
        state.cases = cases;
        state.topics = topics;
        state.branches = branches.filter((b) => b.kind === 'branch');
        state.rules = rules;
        syncMaps();
        renderShell();
        root.addEventListener('click', onRootClick);
        root.addEventListener('change', onRootChange);
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải danh sách tình huống.', 'caseRetry');
        const r = document.getElementById('caseRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     GIẢNG VIÊN — THIẾT KẾ BÀI TẬP & CHẤM BÀI
     ========================================================================== */
  CL.registerPage('teacher-exercise-build', async function (ctx) {
    const { root, user, api } = ctx;
    const state = {
      tab: 'exercises',
      exercises: [], submissions: [], cases: [], topics: [], users: [],
      filter: { search: '', status: 'all' },
      subFilter: { search: '', exerciseId: 'all', status: 'all', late: 'all' }
    };
    const caseMap = new Map(), topicMap = new Map(), userMap = new Map(), exMap = new Map();
    let deepSubId = null;

    function syncMaps() {
      caseMap.clear(); state.cases.forEach((c) => caseMap.set(c.id, c));
      topicMap.clear(); state.topics.forEach((t) => topicMap.set(t.id, t));
      userMap.clear(); state.users.forEach((u) => userMap.set(u.id, u));
      exMap.clear(); state.exercises.forEach((e) => exMap.set(e.id, e));
    }
    function gradable(s) { return ['submitted', 'graded', 'returned'].includes(s.status); }
    function pendingCount() { return state.submissions.filter((s) => s.status === 'submitted').length; }
    function studentOf(id) { return userMap.get(Number(id)) || { name: 'Sinh viên #' + id, code: '', email: '', className: '' }; }
    function exerciseTitle(id) { const ex = exMap.get(Number(id)); return ex ? ex.title : 'Bài tập không xác định'; }
    function caseTitle(id) { const c = caseMap.get(Number(id)); return c ? c.title : '—'; }
    function topicTitle(id) { const t = topicMap.get(Number(id)); return t ? ('Chương ' + t.order + ' · ' + t.title) : '—'; }
    function clearDeepSubParam() {
      try { history.replaceState(null, '', 'teacher-exercise-build.html?tab=grading'); } catch (err) { /* ignore */ }
    }

    function updateTabUI() {
      root.querySelectorAll('[data-ex-tab]').forEach((b) => {
        const active = b.dataset.exTab === state.tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const c1 = document.getElementById('tabExCount'); if (c1) c1.textContent = String(state.exercises.length);
      const c2 = document.getElementById('tabGradeCount'); if (c2) c2.textContent = String(pendingCount());
      const h1 = document.getElementById('exHeadCount'); if (h1) h1.innerHTML = ic('exercise') + state.exercises.length + ' bài tập';
      const h2 = document.getElementById('exHeadPending'); if (h2) h2.innerHTML = ic('clock') + pendingCount() + ' bài chờ chấm';
    }
    function setTab(tab) {
      if (tab !== 'grading') tab = 'exercises';
      state.tab = tab;
      try { history.replaceState(null, '', tab === 'grading' ? 'teacher-exercise-build.html?tab=grading' : 'teacher-exercise-build.html'); } catch (err) { /* ignore */ }
      updateTabUI();
      renderActiveTab();
    }
    function renderActiveTab() {
      if (state.tab === 'grading') renderGradingTab(); else renderExTab();
    }

    /* ------------------------------ TAB 1: EXERCISES ------------------------------ */
    function filteredExercises() {
      const q = state.filter.search.trim().toLowerCase();
      return state.exercises.filter((ex) => {
        if (state.filter.status !== 'all' && ex.status !== state.filter.status) return false;
        if (!q) return true;
        return [ex.title, ex.description, caseTitle(ex.caseId), topicTitle(ex.topicId), (ex.requirements || []).join(' ')].join(' ').toLowerCase().includes(q);
      });
    }
    function exCardHTML(ex) {
      const st = ui.EXERCISE_STATUS[ex.status] || [ex.status, 'slate'];
      const subs = state.submissions.filter((s) => s.exerciseId === ex.id);
      const submittedCount = subs.filter(gradable).length;
      const pend = subs.filter((s) => s.status === 'submitted').length;
      const due = ui.dueInfo(ex.dueDate, ex.status);
      return '<article class="manage-card">' +
        '<span class="card-icon sm ' + (ex.status === 'published' ? 'green' : ex.status === 'closed' ? 'amber' : '') + '">' + ic('exercise') + '</span>' +
        '<div class="manage-card-main">' +
          '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h3>' + esc(ex.title) + '</h3><span class="badge badge-' + st[1] + '">' + esc(st[0]) + '</span><span class="tag tag-' + due.tone + '">' + ic('clock') + ' ' + esc(due.text) + '</span>' + (ex.allowLate ? '<span class="tag">' + ic('checkCircle') + ' Cho phép nộp muộn</span>' : '<span class="tag">' + ic('lock') + ' Không nộp muộn</span>') + (pend ? '<span class="tag tag-blue">' + ic('send') + ' ' + pend + ' chờ chấm</span>' : '') + '</div>' +
          '<p class="mc-summary">' + esc(ex.description || '') + '</p>' +
          '<div class="meta-row"><span>' + ic('briefcase') + ' ' + esc(caseTitle(ex.caseId)) + '</span><span>' + ic('book') + ' ' + esc(topicTitle(ex.topicId)) + '</span><span>' + ic('calendar') + ' Hạn nộp: ' + esc(ui.fmtDateTime(ex.dueDate)) + '</span><span>' + ic('award') + ' Thang điểm ' + esc(ui.fmtScore(ex.maxScore)) + '</span><span>' + ic('list') + ' ' + (ex.requirements || []).length + ' yêu cầu</span><span>' + ic('send') + ' ' + submittedCount + ' bài đã nộp</span></div>' +
          '<div class="status-select-row"><label class="text-xs text-muted" for="exStatus' + ex.id + '">Trạng thái bài tập:</label><select class="select" id="exStatus' + ex.id + '" data-status-ex="' + ex.id + '" aria-label="Đổi trạng thái bài tập ' + esc(ex.title) + '">' + optionsHTML([['draft', 'Bản nháp — chỉ giảng viên thấy'], ['published', 'Đang mở — sinh viên có thể làm bài'], ['closed', 'Đã đóng — khóa nộp bài'], ['archived', 'Lưu trữ — ẩn khỏi sinh viên']], ex.status) + '</select><span class="field-hint">Sinh viên chỉ thấy và làm được bài tập “Đang mở”.</span></div>' +
        '</div>' +
        '<div class="mc-actions">' +
          '<button type="button" class="icon-btn" data-grade-ex="' + ex.id + '" aria-label="Chấm bài nộp của bài tập ' + esc(ex.title) + '" title="Chấm bài / xem bài nộp">' + ic('award') + '</button>' +
          '<button type="button" class="icon-btn" data-edit-ex="' + ex.id + '" aria-label="Chỉnh sửa bài tập ' + esc(ex.title) + '" title="Chỉnh sửa">' + ic('edit') + '</button>' +
          '<button type="button" class="icon-btn icon-btn-danger" data-del-ex="' + ex.id + '" aria-label="Xóa bài tập ' + esc(ex.title) + '" title="Xóa">' + ic('trash') + '</button>' +
        '</div>' +
      '</article>';
    }
    function renderExList() {
      const listEl = document.getElementById('exList');
      const countEl = document.getElementById('exResultCount');
      if (!listEl) return;
      const rows = filteredExercises();
      if (countEl) countEl.textContent = rows.length + ' / ' + state.exercises.length + ' bài tập';
      if (!state.exercises.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'exercise', title: 'Chưa có bài tập tình huống nào', text: 'Thiết kế bài tập đầu tiên: chọn tình huống hợp đồng và chương lý thuyết, đặt hạn nộp, thang điểm, yêu cầu và tiêu chí chấm điểm để sinh viên thực hành phân tích.', action: '<button type="button" class="btn btn-primary" data-empty-new-ex>' + ic('plus') + 'Tạo bài tập đầu tiên</button>' });
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'search', title: 'Không tìm thấy bài tập phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc trạng thái để xem toàn bộ bài tập.', action: '<button type="button" class="btn btn-outline" data-clear-ex-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' });
        return;
      }
      listEl.innerHTML = '<div class="item-card-list">' + rows.map(exCardHTML).join('') + '</div>';
    }
    function renderExTab() {
      const content = document.getElementById('tbContent');
      if (!content) return;
      content.innerHTML =
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="exSearch" type="search" placeholder="Tìm theo tên bài tập, đề bài, tình huống, yêu cầu…" aria-label="Tìm kiếm bài tập" value="' + esc(state.filter.search) + '"></div>' +
          '<select class="select" id="exStatusFilter" aria-label="Lọc bài tập theo trạng thái" style="width:auto">' + optionsHTML([['all', 'Tất cả trạng thái'], ['published', 'Đang mở'], ['draft', 'Bản nháp'], ['closed', 'Đã đóng'], ['archived', 'Lưu trữ']], state.filter.status) + '</select>' +
          '<span class="result-count" id="exResultCount"></span>' +
        '</div>' +
        '<div id="exList"></div>';
      const searchEl = document.getElementById('exSearch');
      if (searchEl) searchEl.addEventListener('input', () => { state.filter.search = searchEl.value; renderExList(); });
      const statusEl = document.getElementById('exStatusFilter');
      if (statusEl) statusEl.addEventListener('change', () => { state.filter.status = statusEl.value; renderExList(); });
      renderExList();
    }

    function blankExerciseDefaults() {
      const d = new Date(Date.now() + 7 * 86400000);
      d.setHours(23, 59, 0, 0);
      return ui.fmtInputDateTime(d.toISOString());
    }
    function fieldHTML(name, label, control, hint, span) {
      return '<div class="field' + (span ? ' span-2' : '') + '" data-field="' + name + '"><label class="label" for="' + name + '">' + label + '</label>' + control + (hint ? '<span class="field-hint">' + hint + '</span>' : '') + '<span class="field-error"></span></div>';
    }

    function openExerciseModal(existing) {
      const isEdit = !!existing;
      const ex = existing || {};
      let requirements = isEdit ? (ex.requirements || []).slice() : [''];
      let rubric = isEdit ? (ex.rubric || []).map((r) => ({ criterion: r.criterion || '', points: r.points != null ? String(r.points) : '' })) : [];
      if (!requirements.length) requirements = [''];
      const caseOptions = '<option value="">— Chọn tình huống hợp đồng —</option>' + state.cases.map((c) => '<option value="' + c.id + '"' + (Number(ex.caseId) === c.id ? ' selected' : '') + '>' + esc(c.title) + ' (' + esc((ui.CASE_STATUS[c.status] || [c.status])[0]) + ')</option>').join('');
      const topicOptions = '<option value="">— Chọn chương lý thuyết —</option>' + state.topics.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((t) => '<option value="' + t.id + '"' + (Number(ex.topicId) === t.id ? ' selected' : '') + '>' + esc('Chương ' + t.order + ' · ' + t.title) + '</option>').join('');
      const body =
        '<form id="exerciseForm" novalidate>' +
          '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
          '<div class="form-grid">' +
            fieldHTML('title', 'Tên bài tập <span class="req">*</span>', '<input class="input" id="title" type="text" maxlength="140" value="' + esc(ex.title || '') + '" placeholder="Ví dụ: Phân tích trách nhiệm do giao hàng chậm trong hợp đồng mua bán hạt điều">', 'Tối thiểu 5 ký tự.', true) +
            fieldHTML('caseId', 'Tình huống hợp đồng <span class="req">*</span>', '<select class="select" id="caseId">' + caseOptions + '</select>', 'Sinh viên sẽ đọc lại hợp đồng của tình huống này khi làm bài.', false) +
            fieldHTML('topicId', 'Chương lý thuyết liên kết <span class="req">*</span>', '<select class="select" id="topicId">' + topicOptions + '</select>', 'Giúp định vị kiến thức nền cho bài tập.', false) +
            fieldHTML('status', 'Trạng thái phát hành', '<select class="select" id="status">' + optionsHTML([['draft', 'Bản nháp — chỉ giảng viên thấy'], ['published', 'Đang mở — sinh viên có thể làm bài'], ['closed', 'Đã đóng — khóa nộp bài'], ['archived', 'Lưu trữ — ẩn khỏi sinh viên']], isEdit ? ex.status : 'draft') + '</select>', 'Có thể đổi trạng thái nhanh ở danh sách bài tập.', false) +
            fieldHTML('dueDate', 'Hạn nộp <span class="req">*</span>', '<input class="input" id="dueDate" type="datetime-local" value="' + esc(isEdit ? ui.fmtInputDateTime(ex.dueDate) : blankExerciseDefaults()) + '">', 'Tính theo giờ Việt Nam (UTC+7).', false) +
            fieldHTML('maxScore', 'Thang điểm <span class="req">*</span>', '<input class="input" id="maxScore" type="number" min="1" max="100" step="0.5" value="' + esc(isEdit ? String(ex.maxScore) : '10') + '" placeholder="Ví dụ: 10">', 'Từ 1 đến 100 điểm.', false) +
            '<div class="field"><span class="label">Cho phép nộp muộn</span><label class="check" style="margin-top:4px"><input type="checkbox" id="allowLate"' + (isEdit && ex.allowLate ? ' checked' : '') + '><span>Chấp nhận bài nộp sau hạn và đánh dấu “Nộp muộn”</span></label><span class="field-hint">Nếu bỏ trống, bài làm sẽ bị khóa ngay khi hết hạn.</span></div>' +
            fieldHTML('description', 'Đề bài / hướng dẫn làm bài <span class="req">*</span>', '<textarea class="textarea" id="description" maxlength="3000" placeholder="Mô tả yêu cầu tổng quát của bài tập (tối thiểu 20 ký tự)…">' + esc(ex.description || '') + '</textarea>', 'Tối thiểu 20 ký tự. Nêu rõ nhiệm vụ phân tích sinh viên cần thực hiện.', true) +
            '<div class="field span-2" data-field="requirements"><span class="label">Yêu cầu của đề bài <span class="req">*</span></span><div class="field-array" id="reqArray"></div><div><button type="button" class="btn btn-ghost btn-sm array-add" id="addReqBtn">' + ic('plus') + 'Thêm yêu cầu</button></div><span class="field-error"></span><span class="field-hint">Mỗi dòng là một yêu cầu cụ thể (tối thiểu 1 yêu cầu).</span></div>' +
            '<div class="field span-2" data-field="rubric"><span class="label">Tiêu chí chấm điểm (thang điểm chi tiết)</span><div class="field-array" id="rubArray"></div><div><button type="button" class="btn btn-ghost btn-sm array-add" id="addRubBtn">' + ic('plus') + 'Thêm tiêu chí</button></div><span class="field-hint" id="rubHint"></span><span class="field-error"></span></div>' +
          '</div>' +
          '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="exSaveBtn">' + ic('save') + (isEdit ? 'Lưu thay đổi' : 'Tạo bài tập') + '</button></div>' +
        '</form>';

      ui.openModal({
        title: isEdit ? 'Chỉnh sửa bài tập tình huống' : 'Tạo bài tập tình huống mới',
        subtitle: isEdit ? 'Cập nhật đề bài, hạn nộp, yêu cầu và tiêu chí chấm điểm' : 'Thiết kế bài tập dựa trên tình huống hợp đồng và chương lý thuyết',
        size: 'xl',
        body,
        onMount(el) {
          const form = el.querySelector('#exerciseForm');
          const reqWrap = el.querySelector('#reqArray');
          const rubWrap = el.querySelector('#rubArray');
          const rubHint = el.querySelector('#rubHint');
          const saveBtn = el.querySelector('#exSaveBtn');
          let saving = false;

          function paintReqs() {
            reqWrap.innerHTML = requirements.map((v, i) => '<div class="array-row"><input class="input" type="text" data-req-val aria-label="Yêu cầu thứ ' + (i + 1) + '" maxlength="300" value="' + esc(v || '') + '" placeholder="Ví dụ: Xác định điều khoản bị vi phạm, bên vi phạm và căn cứ pháp lý"><button type="button" class="icon-btn" data-del-req="' + i + '" aria-label="Xóa yêu cầu thứ ' + (i + 1) + '" title="Xóa yêu cầu">' + ic('close') + '</button></div>').join('');
          }
          function paintRubs() {
            rubWrap.innerHTML = rubric.map((r, i) => '<div class="array-row" data-rub-row="' + i + '"><input class="input" type="text" data-rub-criterion aria-label="Tiêu chí ' + (i + 1) + '" maxlength="160" value="' + esc(r.criterion || '') + '" placeholder="Tiêu chí (ví dụ: Xác định đúng hành vi vi phạm)"><input class="input" type="number" data-rub-points aria-label="Điểm tiêu chí ' + (i + 1) + '" min="0" max="100" step="0.1" style="flex:0 0 96px;max-width:96px" placeholder="Điểm" value="' + esc(r.points == null ? '' : String(r.points)) + '"><button type="button" class="icon-btn" data-del-rub="' + i + '" aria-label="Xóa tiêu chí thứ ' + (i + 1) + '" title="Xóa tiêu chí">' + ic('close') + '</button></div>').join('');
            updateRubHint();
          }
          function syncArrays() {
            requirements = Array.from(reqWrap.querySelectorAll('[data-req-val]')).map((x) => x.value);
            rubric = Array.from(rubWrap.querySelectorAll('[data-rub-row]')).map((row) => ({
              criterion: row.querySelector('[data-rub-criterion]').value,
              points: row.querySelector('[data-rub-points]').value
            }));
          }
          function updateRubHint() {
            const max = Number(el.querySelector('#maxScore').value) || 0;
            const total = rubric.reduce((s, r) => s + (Number(r.points) || 0), 0);
            if (!rubric.length) { rubHint.textContent = 'Không bắt buộc. Thêm tiêu chí để sinh viên biết bài làm được đánh giá theo những khía cạnh nào.'; rubHint.style.color = ''; return; }
            const over = total > max && max > 0;
            rubHint.textContent = 'Tổng điểm các tiêu chí: ' + ui.fmtScore(total) + ' / thang điểm ' + ui.fmtScore(max) + (over ? ' — tổng tiêu chí vượt quá thang điểm, hãy điều chỉnh lại.' : (Math.abs(total - max) < 0.001 ? ' — khớp thang điểm.' : ' — có thể để tổng nhỏ hơn hoặc bằng thang điểm.'));
            rubHint.style.color = over ? 'var(--red)' : '';
          }
          paintReqs();
          paintRubs();

          el.querySelector('#addReqBtn').addEventListener('click', () => {
            syncArrays(); requirements.push(''); paintReqs();
            const inputs = reqWrap.querySelectorAll('[data-req-val]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          });
          el.querySelector('#addRubBtn').addEventListener('click', () => {
            syncArrays(); rubric.push({ criterion: '', points: '' }); paintRubs();
            const inputs = rubWrap.querySelectorAll('[data-rub-criterion]');
            if (inputs.length) inputs[inputs.length - 1].focus();
          });
          reqWrap.addEventListener('click', (e) => {
            const del = e.target.closest('[data-del-req]');
            if (!del) return;
            syncArrays();
            if (requirements.length <= 1) { ui.toast('Cần ít nhất một yêu cầu của đề bài.', 'warning'); return; }
            requirements.splice(Number(del.dataset.delReq), 1);
            paintReqs();
          });
          rubWrap.addEventListener('click', (e) => {
            const del = e.target.closest('[data-del-rub]');
            if (!del) return;
            syncArrays();
            rubric.splice(Number(del.dataset.delRub), 1);
            paintRubs();
          });
          rubWrap.addEventListener('input', () => { syncArrays(); updateRubHint(); });
          el.querySelector('#maxScore').addEventListener('input', () => { syncArrays(); updateRubHint(); });

          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            syncArrays();
            const val = (id) => el.querySelector('#' + id).value.trim();
            const title = val('title');
            const description = val('description');
            const caseId = el.querySelector('#caseId').value;
            const topicId = el.querySelector('#topicId').value;
            const status = el.querySelector('#status').value;
            const dueRaw = el.querySelector('#dueDate').value;
            const dueIso = ui.fromVnInput(dueRaw);
            const maxScore = Number(el.querySelector('#maxScore').value);
            const allowLate = el.querySelector('#allowLate').checked;
            let bad = null;
            const mark = (name, msg) => { setFieldError(form, name, msg); if (!bad) bad = name; };
            if (title.length < 5) mark('title', 'Tên bài tập cần tối thiểu 5 ký tự.');
            if (description.length < 20) mark('description', 'Đề bài cần tối thiểu 20 ký tự.');
            if (!caseId) mark('caseId', 'Hãy chọn tình huống hợp đồng cho bài tập.');
            if (!topicId) mark('topicId', 'Hãy chọn chương lý thuyết liên kết.');
            if (!dueRaw || !dueIso) mark('dueDate', 'Hãy nhập hạn nộp hợp lệ.');
            if (!Number.isFinite(maxScore) || maxScore < 1 || maxScore > 100) mark('maxScore', 'Thang điểm phải nằm trong khoảng 1 đến 100.');
            const cleanReqs = requirements.map((s) => s.trim()).filter(Boolean);
            if (cleanReqs.length < 1) mark('requirements', 'Cần ít nhất một yêu cầu của đề bài (không để trống dòng).');
            const rubricOut = [];
            let rubErr = '';
            rubric.forEach((r, i) => {
              const c = String(r.criterion || '').trim();
              const pRaw = String(r.points == null ? '' : r.points).trim();
              if (!c && !pRaw) return;
              if (!c) { rubErr = 'Tiêu chí thứ ' + (i + 1) + ': hãy nhập tên tiêu chí.'; return; }
              const p = Number(pRaw);
              if (pRaw === '' || !Number.isFinite(p) || p <= 0) { rubErr = 'Tiêu chí “' + c + '”: điểm phải là số lớn hơn 0.'; return; }
              rubricOut.push({ criterion: c, points: p });
            });
            if (!rubErr && rubricOut.length) {
              const total = rubricOut.reduce((s, r) => s + r.points, 0);
              if (Number.isFinite(maxScore) && total > maxScore + 0.0001) rubErr = 'Tổng điểm các tiêu chí (' + ui.fmtScore(total) + ') không được vượt quá thang điểm (' + ui.fmtScore(maxScore) + ').';
            }
            if (rubErr) mark('rubric', rubErr);
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại các trường được đánh dấu đỏ trước khi lưu.');
              if (bad === 'requirements') { const t = el.querySelector('#reqArray [data-req-val]'); if (t) { t.focus(); return; } }
              focusFirstError(form);
              return;
            }
            const payload = {
              title, description, status, caseId: Number(caseId), topicId: Number(topicId),
              dueDate: dueIso, maxScore, allowLate, requirements: cleanReqs, rubric: rubricOut
            };
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const saved = isEdit ? await api.exercises.update(existing.id, payload, user) : await api.exercises.create(payload, user);
              ui.closeModal();
              ui.toast(isEdit ? 'Đã cập nhật bài tập “' + saved.title + '”.' : 'Đã tạo bài tập “' + saved.title + '”.', 'success');
              await reloadExercises();
              renderActiveTab();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              showFormError(form, (err && err.message) || 'Không thể lưu bài tập. Vui lòng thử lại.');
            }
          });
        }
      });
    }

    async function reloadExercises() {
      state.exercises = await api.exercises.list();
      syncMaps();
      updateTabUI();
    }

    async function changeExStatus(item, select) {
      const next = select.value;
      const prev = item.status;
      if (next === prev) return;
      select.disabled = true;
      try {
        const updated = await api.exercises.update(item.id, { status: next }, user);
        const idx = state.exercises.findIndex((x) => x.id === item.id);
        if (idx >= 0) state.exercises[idx] = updated;
        syncMaps();
        ui.toast('Đã chuyển bài tập “' + updated.title + '” sang trạng thái ' + ((ui.EXERCISE_STATUS[next] || [next])[0]) + '.', 'success');
        updateTabUI();
        renderExList();
      } catch (err) {
        select.value = prev;
        select.disabled = false;
        ui.toast((err && err.message) || 'Không thể cập nhật trạng thái bài tập.', 'error');
      }
    }

    async function deleteExercise(item) {
      const ok = await ui.confirmDialog({
        title: 'Xóa bài tập tình huống?', tone: 'danger', iconName: 'trash', confirmText: 'Xóa vĩnh viễn', cancelText: 'Giữ lại',
        message: 'Bài tập “' + item.title + '” cùng đề bài, yêu cầu và tiêu chí chấm điểm sẽ bị xóa khỏi hệ thống. Thao tác này không thể hoàn tác.',
        details: '<div class="text-sm text-muted">' + ic('info') + ' Bài tập đã có bài nộp của sinh viên sẽ không thể xóa — hãy chuyển sang trạng thái “Lưu trữ”.</div>'
      });
      if (!ok) return;
      try {
        await api.exercises.delete(item.id, user);
        state.exercises = state.exercises.filter((x) => x.id !== item.id);
        ui.toast('Đã xóa bài tập “' + item.title + '”.', 'success');
        await reloadExercises();
        renderExList();
      } catch (err) {
        if (err && err.code === 'IN_USE') {
          const archive = await ui.confirmDialog({
            title: 'Không thể xóa — chuyển sang Lưu trữ?', tone: 'warning', iconName: 'lock', confirmText: 'Chuyển sang Lưu trữ', cancelText: 'Giữ nguyên',
            message: (err.message || 'Bài tập đã có bài nộp của sinh viên.') + ' Bạn có muốn chuyển bài tập này sang trạng thái “Lưu trữ” để ẩn khỏi sinh viên mà vẫn bảo toàn bài nộp và điểm số không?'
          });
          if (archive) {
            try {
              await api.exercises.update(item.id, { status: 'archived' }, user);
              ui.toast('Đã chuyển bài tập “' + item.title + '” sang Lưu trữ.', 'success');
              await reloadExercises();
              renderExList();
            } catch (e2) { ui.toast((e2 && e2.message) || 'Không thể lưu trữ bài tập.', 'error'); }
          }
        } else {
          ui.toast((err && err.message) || 'Không thể xóa bài tập.', 'error');
        }
      }
    }

    /* ------------------------------ TAB 2: GRADING ------------------------------ */
    function filteredSubs() {
      const q = state.subFilter.search.trim().toLowerCase();
      let rows = state.submissions.filter(gradable);
      if (state.subFilter.exerciseId !== 'all') rows = rows.filter((s) => s.exerciseId === Number(state.subFilter.exerciseId));
      if (state.subFilter.status !== 'all') rows = rows.filter((s) => s.status === state.subFilter.status);
      if (state.subFilter.late === 'ontime') rows = rows.filter((s) => !s.late);
      else if (state.subFilter.late === 'late') rows = rows.filter((s) => !!s.late);
      if (q) {
        rows = rows.filter((s) => {
          const u = studentOf(s.studentId);
          return [u.name, u.code, u.email, u.className, exerciseTitle(s.exerciseId)].join(' ').toLowerCase().includes(q);
        });
      }
      return rows.sort((a, b) => {
        const pa = a.status === 'submitted' ? 0 : 1;
        const pb = b.status === 'submitted' ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return stamp(b.updatedAt || b.submittedAt) - stamp(a.updatedAt || a.submittedAt);
      });
    }
    function subScoreBadge(s, ex) {
      if (s.score == null) return '';
      if (s.status === 'graded') return ui.badge(ui.fmtScore(s.score) + '/' + ui.fmtScore(ex ? ex.maxScore : 10) + ' điểm', ui.scoreTone(api.scoreOnTen(s)));
      if (s.status === 'returned') return ui.badge('Điểm tạm: ' + ui.fmtScore(s.score), 'amber');
      return '';
    }
    function subCardHTML(s) {
      const stu = studentOf(s.studentId);
      const ex = exMap.get(s.exerciseId);
      const pending = s.status === 'submitted';
      return '<article class="submission-card' + (pending ? ' is-pending' : '') + '">' +
        '<div class="submission-card-head">' +
          '<div class="sc-user">' + ui.avatar(stu, 'sm') + '<div><strong>' + esc(stu.name) + '</strong><span>' + esc([stu.code || stu.email || '', exerciseTitle(s.exerciseId)].filter(Boolean).join(' · ')) + '</span></div></div>' +
          '<div class="pill-row">' + ui.statusBadge(ui.SUBMISSION_STATUS, s.status) + (s.late ? ui.badge('Nộp muộn', 'amber') : ui.badge('Đúng hạn', 'green')) + subScoreBadge(s, ex) + '</div>' +
        '</div>' +
        '<div class="sc-meta"><span class="tag">' + ic('send') + ' Nộp: ' + esc(ui.fmtDateTime(s.submittedAt)) + '</span>' + (s.gradedAt ? '<span class="tag">' + ic('edit') + ' Chấm: ' + esc(ui.fmtDateTime(s.gradedAt)) + '</span>' : '') + '<span class="tag">' + ic('clock') + ' Cập nhật ' + esc(ui.fmtRelative(s.updatedAt || s.submittedAt)) + '</span>' + (ex ? '<span class="tag">' + ic('award') + ' Thang ' + esc(ui.fmtScore(ex.maxScore)) + ' điểm</span>' : '') + '</div>' +
        '<p class="sc-excerpt">' + esc(ui.truncate(s.content || '', 240)) + '</p>' +
        '<div class="sc-actions"><button type="button" class="btn ' + (pending ? 'btn-primary' : 'btn-outline') + ' btn-sm" data-grade-sub="' + s.id + '">' + ic(pending ? 'edit' : 'eye') + (pending ? 'Chấm bài' : 'Xem bài &amp; sửa điểm') + '</button></div>' +
      '</article>';
    }
    function renderSubList() {
      const listEl = document.getElementById('subList');
      const countEl = document.getElementById('subResultCount');
      if (!listEl) return;
      const total = state.submissions.filter(gradable).length;
      const rows = filteredSubs();
      if (countEl) countEl.textContent = rows.length + ' / ' + total + ' bài nộp';
      if (!total) {
        listEl.innerHTML = ui.emptyState({ iconName: 'edit', title: 'Chưa có bài nộp nào cần chấm', text: 'Khi sinh viên nộp bài tập tình huống, bài làm sẽ xuất hiện tại đây. Bạn có thể chấm điểm, gửi nhận xét chi tiết hoặc trả bài để sinh viên chỉnh sửa và nộp lại.' });
        return;
      }
      if (!rows.length) {
        listEl.innerHTML = ui.emptyState({ iconName: 'search', title: 'Không tìm thấy bài nộp phù hợp', text: 'Thử từ khóa khác hoặc xóa bộ lọc bài tập, trạng thái và hạn nộp để xem toàn bộ bài nộp.', action: '<button type="button" class="btn btn-outline" data-clear-sub-filter>' + ic('refresh') + 'Xóa bộ lọc</button>' });
        return;
      }
      listEl.innerHTML = rows.map(subCardHTML).join('');
    }
    function renderGradingTab() {
      const content = document.getElementById('tbContent');
      if (!content) return;
      content.innerHTML =
        '<div class="manage-toolbar">' +
          '<div class="search-box"><span class="icon">' + ic('search') + '</span><input class="input" id="subSearch" type="search" placeholder="Tìm theo tên sinh viên, mã số, email hoặc tên bài tập…" aria-label="Tìm kiếm bài nộp" value="' + esc(state.subFilter.search) + '"></div>' +
          '<select class="select" id="subExerciseFilter" aria-label="Lọc bài nộp theo bài tập">' + optionsHTML([['all', 'Tất cả bài tập']].concat(state.exercises.map((ex) => [String(ex.id), ex.title])), state.subFilter.exerciseId) + '</select>' +
          '<select class="select" id="subStatusFilter" aria-label="Lọc bài nộp theo trạng thái">' + optionsHTML([['all', 'Tất cả trạng thái'], ['submitted', 'Chờ chấm'], ['graded', 'Đã chấm'], ['returned', 'Cần chỉnh sửa']], state.subFilter.status) + '</select>' +
          '<span class="result-count" id="subResultCount"></span>' +
        '</div>' +
        '<div id="subList" class="submission-list"></div>';
      const lateTpl = document.getElementById('subLateFilterTpl');
      const countEl = document.getElementById('subResultCount');
      if (lateTpl && countEl) countEl.before(lateTpl.content.cloneNode(true));
      const searchEl = document.getElementById('subSearch');
      if (searchEl) searchEl.addEventListener('input', () => { state.subFilter.search = searchEl.value; renderSubList(); });
      const exEl = document.getElementById('subExerciseFilter');
      if (exEl) exEl.addEventListener('change', () => { state.subFilter.exerciseId = exEl.value; renderSubList(); });
      const stEl = document.getElementById('subStatusFilter');
      if (stEl) stEl.addEventListener('change', () => { state.subFilter.status = stEl.value; renderSubList(); });
      const lateEl = document.getElementById('subLateFilter');
      if (lateEl) {
        lateEl.value = state.subFilter.late;
        lateEl.addEventListener('change', () => { state.subFilter.late = lateEl.value; renderSubList(); });
      }
      renderSubList();
    }

    function openGradeModal(sub) {
      const ex = exMap.get(sub.exerciseId);
      if (!ex) { ui.toast('Không tìm thấy bài tập của bài nộp này.', 'error'); return; }
      if (!gradable(sub)) { ui.toast('Bài làm chưa được nộp nên không thể chấm điểm.', 'warning'); return; }
      const stu = studentOf(sub.studentId);
      const rubric = ex.rubric || [];
      const content = sub.content || '';
      const currentScore = sub.score != null ? String(sub.score) : '';
      const quickVals = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(ex.maxScore * f * 10) / 10).filter((v, i, arr) => arr.indexOf(v) === i);
      const body =
        '<div class="grade-view-grid">' +
          '<div class="grade-paper">' +
            '<div class="gp-ex"><strong>Đề bài:</strong> ' + esc(ex.description) + '</div>' +
            ((ex.requirements || []).length ? '<div class="gp-ex"><strong>Yêu cầu:</strong><ol class="exercise-req-list" style="margin-top:6px">' + ex.requirements.map((r, i) => '<li><span class="req-num">' + (i + 1) + '</span><span>' + esc(r) + '</span></li>').join('') + '</ol></div>' : '') +
            (rubric.length ? '<div class="gp-ex"><strong>Tiêu chí chấm điểm:</strong><ul class="rubric-ref" style="margin-top:6px">' + rubric.map((r) => '<li><span>' + esc(r.criterion) + '</span><strong>' + ui.fmtScore(r.points) + ' điểm</strong></li>').join('') + '</ul></div>' : '') +
            '<h4>' + ic('edit') + ' Bài làm của ' + esc(stu.name) + ' · ' + content.length + ' ký tự</h4>' +
            '<div class="gp-content">' + esc(content || '—') + '</div>' +
            '<div class="pill-row" style="margin-top:12px">' + ui.statusBadge(ui.SUBMISSION_STATUS, sub.status) + (sub.late ? ui.badge('Nộp muộn', 'amber') : ui.badge('Đúng hạn', 'green')) + '<span class="tag">' + ic('send') + ' ' + esc(ui.fmtDateTime(sub.submittedAt)) + '</span>' + (stu.code ? '<span class="tag">' + esc(stu.code) + '</span>' : '') + '</div>' +
          '</div>' +
          '<form id="gradeForm" class="grade-form" novalidate>' +
            '<div class="form-error-box" role="alert" hidden>' + ic('alert') + '<span></span></div>' +
            '<div class="field" data-field="score"><label class="label" for="gradeScore">Điểm số <span class="req">*</span> <span class="text-muted" style="font-weight:500">(0 – ' + esc(ui.fmtScore(ex.maxScore)) + ')</span></label>' +
              '<div class="score-input-row"><input class="input" id="gradeScore" type="number" min="0" max="' + ex.maxScore + '" step="0.1" value="' + esc(currentScore) + '" placeholder="0 – ' + esc(ui.fmtScore(ex.maxScore)) + '"><span class="text-sm text-muted">/ ' + esc(ui.fmtScore(ex.maxScore)) + ' điểm</span></div>' +
              '<div class="grade-quick">' + quickVals.map((v) => '<button type="button" data-quick-score="' + v + '">' + ui.fmtScore(v) + ' điểm</button>').join('') + '</div>' +
              '<span class="field-error"></span><span class="field-hint">Có thể nhập điểm lẻ đến 0.1 (ví dụ 8.5).</span></div>' +
            '<div class="field" data-field="feedback"><label class="label" for="gradeFeedback">Nhận xét cho sinh viên <span class="req">*</span></label><textarea class="textarea" id="gradeFeedback" maxlength="1500" placeholder="Nêu rõ điểm mạnh, phần còn thiếu và hướng cải thiện cụ thể (tối thiểu 10 ký tự)…">' + esc(sub.feedback || '') + '</textarea><span class="field-error"></span><span class="field-hint">Nhận xét được gửi kèm thông báo và hiển thị trong trang bài tập của sinh viên.</span></div>' +
            '<div class="field"><span class="label">Hình thức xử lý</span><div class="seg-radio"><input type="radio" name="gradeOutcome" id="gradeOutGraded" value="graded"' + (sub.status === 'returned' ? '' : ' checked') + '><label for="gradeOutGraded">' + ic('checkCircle') + 'Chấm điểm &amp; hoàn tất</label><input type="radio" name="gradeOutcome" id="gradeOutReturned" value="returned"' + (sub.status === 'returned' ? ' checked' : '') + '><label for="gradeOutReturned">' + ic('refresh') + 'Trả lại để chỉnh sửa</label></div><span class="field-hint">“Trả lại để chỉnh sửa” gửi nhận xét để sinh viên nộp lại; điểm vẫn được lưu tạm.</span></div>' +
            '<div class="form-actions"><button type="button" class="btn btn-ghost" data-modal-close>' + ic('close') + 'Hủy bỏ</button><button type="submit" class="btn btn-primary" id="gradeSaveBtn">' + ic('save') + 'Gửi kết quả chấm</button></div>' +
          '</form>' +
        '</div>';

      ui.openModal({
        title: 'Chấm bài nộp · ' + stu.name,
        subtitle: ex.title + ' · ' + ((ui.SUBMISSION_STATUS[sub.status] || [sub.status])[0]),
        size: 'xl',
        body,
        onClose() { clearDeepSubParam(); },
        onMount(el) {
          const form = el.querySelector('#gradeForm');
          const scoreInput = el.querySelector('#gradeScore');
          const fbInput = el.querySelector('#gradeFeedback');
          const saveBtn = el.querySelector('#gradeSaveBtn');
          let saving = false;
          el.querySelectorAll('[data-quick-score]').forEach((b) => b.addEventListener('click', () => { scoreInput.value = b.dataset.quickScore; clearFieldError(form, 'score'); }));
          [scoreInput, fbInput].forEach((inp) => inp.addEventListener('input', () => {
            const field = inp.closest('.field'); if (field && field.dataset.field) clearFieldError(form, field.dataset.field);
          }));
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (saving) return;
            clearFormErrors(form);
            const raw = scoreInput.value.trim();
            const score = Number(raw);
            const feedback = fbInput.value.trim();
            const outcomeEl = form.querySelector('input[name="gradeOutcome"]:checked');
            const outcome = outcomeEl ? outcomeEl.value : 'graded';
            let bad = false;
            if (raw === '' || !Number.isFinite(score) || score < 0 || score > ex.maxScore) {
              setFieldError(form, 'score', 'Điểm số phải nằm trong khoảng 0 đến ' + ex.maxScore + '.');
              bad = true;
            }
            if (feedback.length < 10) {
              setFieldError(form, 'feedback', 'Vui lòng nhập nhận xét chi tiết tối thiểu 10 ký tự để sinh viên biết cần cải thiện điều gì' + (outcome === 'returned' ? ' trước khi nộp lại.' : '.'));
              bad = true;
            }
            if (bad) {
              showFormError(form, 'Vui lòng kiểm tra lại điểm số và nhận xét trước khi gửi kết quả.');
              if (raw === '' || !Number.isFinite(score) || score < 0 || score > ex.maxScore) scoreInput.focus(); else fbInput.focus();
              return;
            }
            saving = true;
            saveBtn.disabled = true; saveBtn.classList.add('is-loading');
            try {
              const updated = await api.submissions.grade(sub.id, { score, feedback, status: outcome }, user);
              const idx = state.submissions.findIndex((x) => x.id === sub.id);
              if (idx >= 0) state.submissions[idx] = updated;
              ui.closeModal();
              ui.toast(outcome === 'returned' ? 'Đã trả bài cho ' + stu.name + ' kèm nhận xét để chỉnh sửa và nộp lại.' : 'Đã chấm bài của ' + stu.name + ': ' + ui.fmtScore(updated.score) + '/' + ui.fmtScore(ex.maxScore) + ' điểm.', 'success');
              updateTabUI();
              if (state.tab === 'grading') renderSubList(); else renderExList();
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; saveBtn.classList.remove('is-loading');
              showFormError(form, (err && err.message) || 'Không thể gửi kết quả chấm. Vui lòng thử lại.');
            }
          });
        }
      });
    }

    /* ------------------------------ Events & Shell ------------------------------ */
    function resetExFilter() {
      state.filter.search = ''; state.filter.status = 'all';
      renderExTab();
    }
    function resetSubFilter() {
      state.subFilter.search = ''; state.subFilter.exerciseId = 'all'; state.subFilter.status = 'all'; state.subFilter.late = 'all';
      renderGradingTab();
    }
    async function onRootClick(e) {
      const tabBtn = e.target.closest('[data-ex-tab]');
      if (tabBtn) { setTab(tabBtn.dataset.exTab); return; }
      if (e.target.closest('#newExerciseBtn') || e.target.closest('[data-empty-new-ex]')) { openExerciseModal(null); return; }
      if (e.target.closest('[data-clear-ex-filter]')) { resetExFilter(); return; }
      if (e.target.closest('[data-clear-sub-filter]')) { resetSubFilter(); return; }
      const editBtn = e.target.closest('[data-edit-ex]');
      if (editBtn) { const ex = state.exercises.find((x) => x.id === Number(editBtn.dataset.editEx)); if (ex) openExerciseModal(ex); return; }
      const delBtn = e.target.closest('[data-del-ex]');
      if (delBtn) { const ex = state.exercises.find((x) => x.id === Number(delBtn.dataset.delEx)); if (ex) deleteExercise(ex); return; }
      const gradeEx = e.target.closest('[data-grade-ex]');
      if (gradeEx) {
        state.subFilter = { search: '', exerciseId: String(gradeEx.dataset.gradeEx), status: 'all', late: 'all' };
        setTab('grading');
        return;
      }
      const gradeSub = e.target.closest('[data-grade-sub]');
      if (gradeSub) {
        const sub = state.submissions.find((x) => x.id === Number(gradeSub.dataset.gradeSub));
        if (sub) openGradeModal(sub);
        return;
      }
    }
    async function onRootChange(e) {
      const sel = e.target.closest('[data-status-ex]');
      if (!sel) return;
      const ex = state.exercises.find((x) => x.id === Number(sel.dataset.statusEx));
      if (ex) changeExStatus(ex, sel);
    }

    function renderShell() {
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Đánh giá năng lực · Thiết kế &amp; chấm bài</span><h1>Bài tập tình huống &amp; chấm bài</h1><p>Thiết kế đề bài theo tình huống hợp đồng, quy định hạn nộp, thang điểm, yêu cầu và tiêu chí chấm. Theo dõi bài nộp, chấm điểm và gửi nhận xét chi tiết cho từng sinh viên.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-blue" id="exHeadCount"></span><span class="tag tag-amber" id="exHeadPending"></span><button type="button" class="btn btn-primary" id="newExerciseBtn">' + ic('plus') + 'Tạo bài tập mới</button></div></div>' +
        '<div class="tabs" role="tablist" aria-label="Khu vực bài tập và chấm bài" style="margin-bottom:18px">' +
          '<button type="button" class="tab-btn" role="tab" data-ex-tab="exercises" aria-selected="true">' + ic('exercise') + 'Ngân hàng bài tập <span class="count-pill" id="tabExCount">0</span></button>' +
          '<button type="button" class="tab-btn" role="tab" data-ex-tab="grading" aria-selected="false">' + ic('edit') + 'Chấm bài &amp; phản hồi <span class="count-pill" id="tabGradeCount">0</span></button>' +
        '</div>' +
        '<div id="tbContent"></div>';
      updateTabUI();
      renderActiveTab();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải bài tập và bài nộp…', true);
      try {
        const [exercises, submissions, users, cases, topics] = await Promise.all([
          api.exercises.list(), api.submissions.list(), api.users.list(), api.cases.list(), api.topics.list()
        ]);
        state.exercises = exercises;
        state.submissions = submissions;
        state.users = users;
        state.cases = cases;
        state.topics = topics;
        syncMaps();
        state.tab = ui.param('tab') === 'grading' ? 'grading' : 'exercises';
        const subParam = Number(ui.param('submission'));
        deepSubId = subParam && state.tab === 'grading' ? subParam : null;
        renderShell();
        root.addEventListener('click', onRootClick);
        root.addEventListener('change', onRootChange);
        if (deepSubId) {
          const sub = state.submissions.find((x) => x.id === deepSubId);
          deepSubId = null;
          if (sub && gradable(sub)) openGradeModal(sub);
          else if (sub) ui.toast('Bài nộp này chưa được nộp nên không thể chấm điểm.', 'info');
          else ui.toast('Không tìm thấy bài nộp cần chấm.', 'error');
          clearDeepSubParam();
        }
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu bài tập.', 'exBuildRetry');
        const r = document.getElementById('exBuildRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     GIẢNG VIÊN — PHÂN TÍCH LỚP HỌC
     ========================================================================== */
  CL.registerPage('teacher-analysis', async function (ctx) {
    const { root, api } = ctx;
    let ana = null;
    let search = '';
    let focusStudentId = null;

    function csvCell(v) {
      const s = v == null ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    }
    function buildCsv(students) {
      const header = ['Họ và tên', 'Email', 'Mã sinh viên', 'Lớp', 'Tiến độ lý thuyết (%)', 'Chương hoàn thành', 'Tổng chương xuất bản', 'Điểm trắc nghiệm TB', 'Số lượt quiz', 'Số lượt quiz đạt', 'Điểm bài tập TB', 'Bài đã chấm', 'Bài chờ chấm', 'Phân tích hoàn thành', 'Điểm phân tích TB'];
      const lines = [header.map(csvCell).join(',')];
      students.forEach((s) => {
        lines.push([
          s.name, s.email, s.code || '', s.className || '',
          s.progressPct, s.topicsCompleted, s.topicsTotal,
          s.quizAvg == null ? '' : s.quizAvg, s.quizAttemptsCount, s.quizPassed,
          s.exerciseAvg == null ? '' : s.exerciseAvg, s.gradedCount, s.pendingCount,
          s.analysisCompleted, s.analysisAvg == null ? '' : s.analysisAvg
        ].map(csvCell).join(','));
      });
      return '\uFEFF' + lines.join('\r\n');
    }

    function filteredStudents() {
      if (focusStudentId != null) return ana.students.filter((s) => s.id === focusStudentId);
      const q = search.trim().toLowerCase();
      if (!q) return ana.students;
      return ana.students.filter((s) => [s.name, s.email, s.code, s.className].join(' ').toLowerCase().includes(q));
    }
    function noteBadges(s) {
      const out = [];
      if (s.progressPct < 30) out.push('<span class="badge badge-amber">Tiến độ thấp</span>');
      if (s.pendingCount > 0) out.push('<span class="badge badge-blue">' + s.pendingCount + ' bài chờ chấm</span>');
      if (s.quizAttemptsCount === 0) out.push('<span class="badge badge-slate">Chưa làm quiz</span>');
      if (s.progressPct >= 80 && s.quizAttemptsCount > 0 && (s.quizAvg || 0) >= 7 && s.gradedCount > 0 && (s.exerciseAvg || 0) >= 7) out.push('<span class="badge badge-green">Tiến bộ tốt</span>');
      return out.length ? out.join(' ') : '<span class="text-muted">—</span>';
    }
    function studentRowHTML(s) {
      const pTone = s.progressPct >= 80 ? 'green' : s.progressPct >= 50 ? 'blue' : s.progressPct > 0 ? 'gold' : 'slate';
      const quizCell = s.quizAttemptsCount
        ? '<strong>' + ui.fmtScore(s.quizAvg) + '</strong>/10<span class="text-xs text-muted"> · ' + s.quizAttemptsCount + ' lượt · ' + s.quizPassed + ' đạt</span>'
        : '<span class="text-muted">Chưa làm</span>';
      let exCell = '<span class="text-muted">Chưa chấm</span>';
      if (s.gradedCount) exCell = '<strong>' + ui.fmtScore(s.exerciseAvg) + '</strong>/10<span class="text-xs text-muted"> · ' + s.gradedCount + ' bài</span>' + (s.pendingCount ? ' <span class="badge badge-blue">' + s.pendingCount + ' chờ chấm</span>' : '');
      else if (s.pendingCount) exCell = '<span class="badge badge-blue">' + s.pendingCount + ' bài chờ chấm</span>';
      const anaCell = s.analysisCompleted
        ? '<strong>' + s.analysisCompleted + '</strong> tình huống' + (s.analysisAvg != null ? '<span class="text-xs text-muted"> · TB ' + Math.round(s.analysisAvg) + '/100</span>' : '')
        : '<span class="text-muted">Chưa làm</span>';
      return '<tr>' +
        '<td><div class="student-name-cell">' + ui.avatar(s, 'sm') + '<div><strong>' + esc(s.name) + '</strong><span>' + esc([s.code || '', s.email].filter(Boolean).join(' · ')) + '</span></div></div></td>' +
        '<td><div class="progress-row" style="min-width:130px"><div class="progress-row-head"><span>' + s.topicsCompleted + '/' + s.topicsTotal + ' chương</span><strong>' + s.progressPct + '%</strong></div>' + ui.progressBar(s.progressPct, pTone) + '</div></td>' +
        '<td>' + quizCell + '</td>' +
        '<td>' + exCell + '</td>' +
        '<td>' + anaCell + '</td>' +
        '<td>' + noteBadges(s) + '</td>' +
      '</tr>';
    }
    function renderStudentRows() {
      const tbody = document.getElementById('studentTbody');
      const countEl = document.getElementById('studentRowCount');
      if (!tbody) return;
      const rows = filteredStudents();
      if (countEl) countEl.textContent = rows.length + ' / ' + ana.students.length + ' sinh viên';
      if (!ana.students.length) {
        tbody.innerHTML = '<tr><td colspan="6">' + ui.emptyState({ iconName: 'users', title: 'Chưa có sinh viên đang hoạt động', text: 'Khi tài khoản sinh viên được kích hoạt, tiến độ học tập và kết quả đánh giá sẽ được tổng hợp tại đây.' }) + '</td></tr>';
        return;
      }
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="6">' + ui.emptyState({ iconName: 'search', title: 'Không tìm thấy sinh viên phù hợp', text: 'Thử tìm theo họ tên, email, mã sinh viên hoặc lớp khác.', action: '<button type="button" class="btn btn-outline btn-sm" data-clear-student-search>' + ic('refresh') + 'Xóa tìm kiếm</button>' }) + '</td></tr>';
        return;
      }
      tbody.innerHTML = rows.map(studentRowHTML).join('');
    }

    function caseStatsHTML(rows) {
      if (!rows.length) return '<p class="text-sm text-muted" style="line-height:1.7">Chưa có tình huống hợp đồng nào được xuất bản. Khi sinh viên hoàn thành phân tích, điểm trung bình từng tình huống sẽ hiển thị tại đây.</p>';
      return '<div class="hbars">' + rows.map((c) => {
        const avg = c.avgScore == null ? '—' : Math.round(c.avgScore) + '/100';
        const pct = c.avgScore == null ? 0 : Math.max(0, Math.min(100, Math.round(c.avgScore)));
        const tone = c.avgScore == null ? 'slate' : pct >= 80 ? 'green' : pct >= 65 ? 'blue' : 'amber';
        return '<div class="hbar-row" style="grid-template-columns:minmax(120px,1.25fr) minmax(0,1.5fr) 82px">' +
          '<div class="hbar-label"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(c.title) + '">' + esc(c.title) + '</div><div class="text-xs text-muted" style="font-weight:500">' + c.completed + ' sinh viên hoàn thành</div></div>' +
          ui.progressBar(pct, tone) +
          '<span class="hbar-val">' + avg + '</span>' +
        '</div>';
      }).join('') + '</div>';
    }

    function attentionHTML(students) {
      const list = students.filter((s) => s.progressPct < 50 || s.pendingCount > 0).sort((a, b) => a.progressPct - b.progressPct || b.pendingCount - a.pendingCount).slice(0, 6);
      if (!list.length) return '<div class="inline-note green">' + ic('checkCircle') + '<span>Tất cả sinh viên đều đã học trên 50% lý thuyết và không còn bài nộp nào tồn đọng. Tiếp tục duy trì nhịp học tập tốt này!</span></div>';
      return list.map((s) => '<div class="mini-sub-row">' + ui.avatar(s, 'sm') +
        '<div class="ms-body"><strong>' + esc(s.name) + '</strong><span>Tiến độ ' + s.progressPct + '% · ' + s.topicsCompleted + '/' + s.topicsTotal + ' chương' + (s.pendingCount ? ' · ' + s.pendingCount + ' bài chờ chấm' : '') + '</span></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-focus-student="' + s.id + '">Xem trong bảng' + ic('arrowRight') + '</button></div>').join('');
    }

    function render() {
      const s = ana.summary;
      const pending = Number(s.pendingGrading) || 0;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Phân tích &amp; đánh giá · Dữ liệu lớp học</span><h1>Phân tích lớp học</h1><p>Bức tranh tổng thể về tiến độ học lý thuyết, kết quả trắc nghiệm, bài tập tình huống và mức độ hoàn thành phân tích hợp đồng của từng sinh viên. Dữ liệu được tổng hợp trực tiếp từ hoạt động học tập trên hệ thống.</p></div>' +
          '<div class="page-head-actions"><button type="button" class="btn btn-outline" id="reloadAnalysisBtn">' + ic('refresh') + 'Làm mới số liệu</button><button type="button" class="btn btn-primary" id="exportCsvBtn">' + ic('download') + 'Xuất báo cáo CSV</button></div></div>' +
        '<div class="grid grid-4 mb-20">' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Sinh viên đang hoạt động</span><span class="card-icon sm">' + ic('cap') + '</span></div><div class="stat-value">' + s.activeStudents + '</div><div class="stat-meta">' + s.publishedTopics + ' chương đang xuất bản · ' + s.publishedExercises + ' bài tập đang mở</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tiến độ lý thuyết trung bình</span><span class="card-icon sm blue">' + ic('book') + '</span></div><div class="stat-value">' + s.classProgressPct + '<small>%</small></div><div class="stat-meta">' + s.publishedTopics + ' chương · ' + s.completedAnalyses + ' lượt phân tích đã xong</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm trắc nghiệm trung bình</span><span class="card-icon sm gold">' + ic('quiz') + '</span></div><div class="stat-value">' + ui.fmtScore(s.avgQuiz) + '<small>/10</small></div><div class="stat-meta">' + s.quizAttempts + ' lượt làm · ' + s.quizPassRate + '% lượt đạt (' + s.quizPassed + ')</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm bài tập trung bình</span><span class="card-icon sm ' + (pending ? 'amber' : 'green') + '">' + ic('exercise') + '</span></div><div class="stat-value">' + (s.avgExercise == null ? '—' : ui.fmtScore(s.avgExercise)) + '<small>/10</small></div><div class="stat-meta">' + s.gradedCount + ' bài đã chấm · ' + (pending ? pending + ' bài chờ chấm' : 'không còn bài tồn') + '</div></div>' +
        '</div>' +
        '<div class="analysis-grid mb-20">' +
          '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('book') + ' Tiến độ theo chương lý thuyết</h3><p>Tỷ lệ đọc trung bình của ' + s.activeStudents + ' sinh viên đang hoạt động</p></div><span class="tag tag-blue">' + s.publishedTopics + ' chương</span></div>' +
            (ana.topicProgress.length ? '<div class="hbars">' + ana.topicProgress.map((t) => {
              const pct = Math.max(0, Math.min(100, Math.round(Number(t.avgPercent) || 0)));
              return '<div class="hbar-row"><div class="hbar-label"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(t.title) + '">' + esc(t.title) + '</div><div class="text-xs text-muted" style="font-weight:500">' + t.completedCount + '/' + t.total + ' sinh viên hoàn thành</div></div>' + ui.progressBar(pct, pct >= 80 ? 'green' : pct >= 50 ? 'blue' : pct > 0 ? 'gold' : 'slate') + '<span class="hbar-val">' + pct + '%</span></div>';
            }).join('') + '</div>' : '<p class="text-sm text-muted">Chưa có chương lý thuyết nào được xuất bản.</p>') +
          '</div>' +
          '<div class="stack">' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('barChart') + ' Phân bố điểm bài tập tình huống</h3><p>' + s.gradedCount + ' bài đã chấm · điểm trung bình ' + (s.avgExercise == null ? '—' : ui.fmtScore(s.avgExercise)) + '/10</p></div><span class="tag tag-green">' + ic('award') + 'Thang 10</span></div>' + barChart(ana.submissionBands) + '</div>' +
            '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('quiz') + ' Phân bố điểm trắc nghiệm</h3><p>' + s.quizAttempts + ' lượt làm · tỷ lệ đạt ' + s.quizPassRate + '%</p></div><span class="tag tag-gold">' + ic('flag') + 'Điểm đạt ' + ui.fmtScore(ctx.settings.passScore) + '/10</span></div>' + barChart(ana.quizBands) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-2 mb-20">' +
          '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('contract') + ' Kết quả phân tích hợp đồng theo tình huống</h3><p>Điểm trung bình (thang 100) của các sinh viên đã hoàn thành phân tích</p></div><span class="tag tag-gold">' + s.completedAnalyses + ' lượt hoàn thành</span></div>' + caseStatsHTML(ana.caseStats) + '</div>' +
          '<div class="chart-card"><div class="chart-head"><div><h3>' + ic('alert') + ' Sinh viên cần chú ý</h3><p>Tiến độ dưới 50% hoặc còn bài nộp chờ chấm điểm</p></div></div>' + attentionHTML(ana.students) + '</div>' +
        '</div>' +
        '<div class="chart-card" id="studentTableCard"><div class="chart-head"><div><h3>' + ic('users') + ' Bảng tổng hợp sinh viên</h3><p>Điểm trắc nghiệm và bài tập theo thang 10; điểm phân tích hợp đồng theo thang 100. Tìm kiếm để lọc nhanh theo tên, email, mã sinh viên hoặc lớp.</p></div>' +
          '<div class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end"><div class="search-box analysis-search"><span class="icon">' + ic('search') + '</span><input class="input" id="studentSearch" type="search" placeholder="Tìm sinh viên…" aria-label="Tìm kiếm sinh viên trong bảng phân tích" autocomplete="off"></div><span class="result-count" id="studentRowCount"></span></div></div>' +
          '<div class="table-wrap"><table class="table analysis-table"><thead><tr><th>Sinh viên</th><th>Tiến độ lý thuyết</th><th>Trắc nghiệm</th><th>Bài tập tình huống</th><th>Phân tích hợp đồng</th><th>Ghi chú</th></tr></thead><tbody id="studentTbody"></tbody></table></div>' +
          '<p class="text-xs text-muted mt-12">' + ic('info') + ' Số liệu được tổng hợp từ tiến độ đọc chương, lượt làm trắc nghiệm, bài nộp đã chấm và các lượt phân tích hợp đồng đã hoàn thành. Nhấn “Xuất báo cáo CSV” để tải bảng điểm đầy đủ cho toàn bộ sinh viên đang hoạt động.</p>' +
        '</div>';

      const searchEl = document.getElementById('studentSearch');
      searchEl.addEventListener('input', () => { focusStudentId = null; search = searchEl.value; renderStudentRows(); });
      const tbody = document.getElementById('studentTbody');
      tbody.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear-student-search]')) return;
        focusStudentId = null; search = ''; searchEl.value = ''; renderStudentRows(); searchEl.focus();
      });
      root.querySelectorAll('[data-focus-student]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const stu = ana.students.find((x) => x.id === Number(btn.dataset.focusStudent));
          if (!stu) return;
          focusStudentId = stu.id;
          search = stu.code || stu.email || stu.name;
          searchEl.value = search;
          renderStudentRows();
          const card = document.getElementById('studentTableCard');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      document.getElementById('exportCsvBtn').addEventListener('click', () => {
        if (!ana) return;
        if (!ana.students.length) { ui.toast('Chưa có dữ liệu sinh viên để xuất báo cáo.', 'warning'); return; }
        const date = new Date().toISOString().slice(0, 10);
        ui.downloadFile('phan-tich-lop-hoc-' + date + '.csv', buildCsv(ana.students), 'text/csv;charset=utf-8');
        ui.toast('Đã tạo tệp CSV tổng hợp kết quả học tập của ' + ana.students.length + ' sinh viên.', 'success');
      });
      document.getElementById('reloadAnalysisBtn').addEventListener('click', init);
      renderStudentRows();
    }

    async function init() {
      search = '';
      focusStudentId = null;
      root.innerHTML = ui.loadingState('Đang tổng hợp và phân tích dữ liệu lớp học…', true);
      try {
        ana = await api.analytics.teacher();
        render();
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu phân tích lớp học.', 'analysisRetry');
        const r = document.getElementById('analysisRetry');
        if (r) r.addEventListener('click', init);
      }
    }
    await init();
  });
})();
