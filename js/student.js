/* CaseLaw — Không gian sinh viên: tổng quan học tập & bài tập nộp bài */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;
  const esc = ui.esc;
  const ic = ui.icon;

  function avg(nums) {
    const arr = nums.filter((n) => Number.isFinite(n));
    return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  }
  function ringHTML(pct, label) {
    const r = 50;
    const c = 2 * Math.PI * r;
    const val = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const off = c * (1 - val / 100);
    return '<div class="ring-wrap"><svg width="118" height="118" viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="ring-track" cx="60" cy="60" r="' + r + '" fill="none" stroke-width="10"/>' +
      '<circle class="ring-fill" cx="60" cy="60" r="' + r + '" fill="none" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/>' +
      '</svg><div class="ring-text"><strong>' + val + '%</strong><span>' + esc(label || 'hoàn thành') + '</span></div></div>';
  }
  function greeting() {
    const h = new Date().getHours();
    if (h < 11) return 'Chào buổi sáng';
    if (h < 14) return 'Chào buổi trưa';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }
  function shortName(name) {
    const parts = String(name || '').trim().split(/\s+/);
    return parts.length > 1 ? parts.slice(-2).join(' ') : (parts[0] || 'bạn');
  }

  /* ==========================================================================
     SINH VIÊN — TỔNG QUAN HỌC TẬP
     ========================================================================== */
  CL.registerPage('student-dashboard', async function (ctx) {
    const { root, user, api, settings } = ctx;
    const state = {
      topics: [], progress: [], rules: [], cases: [], analyses: [],
      exercises: [], subs: [], quizzes: [], attempts: [], trees: [], treeAttempts: [], notifications: []
    };
    const ruleMap = new Map();
    let loaded = false;

    async function load() {
      const [topics, progress, rules, cases, analyses, exercises, subs, quizzes, attempts, trees, treeAttempts, notifications] = await Promise.all([
        api.topics.list({ status: 'published' }),
        api.progress.forStudent(user.id),
        api.rules.list().catch(() => []),
        api.cases.list({ status: 'published' }),
        api.analyses.list({ studentId: user.id }),
        api.exercises.list({ statuses: ['published', 'closed'] }),
        api.submissions.list({ studentId: user.id }),
        api.quizzes.list(),
        api.quizzes.attempts({ studentId: user.id }),
        api.trees.list({ includePreview: false }),
        api.trees.attempts(user.id),
        api.notifications.listFor(user)
      ]);
      state.topics = topics;
      state.progress = progress;
      state.rules = rules;
      state.cases = cases;
      state.analyses = analyses;
      state.exercises = exercises;
      state.subs = subs;
      state.quizzes = quizzes;
      state.attempts = attempts;
      state.trees = trees.filter((t) => t.status === 'published');
      state.treeAttempts = treeAttempts;
      state.notifications = notifications;
      ruleMap.clear();
      rules.forEach((r) => ruleMap.set(r.id, r));
    }

    function progressFor(topicId) {
      return state.progress.find((p) => p.topicId === topicId) || null;
    }
    function pctFor(topicId) {
      const p = progressFor(topicId);
      return p ? Math.max(0, Math.min(100, Math.round(p.percent))) : 0;
    }
    function analysisFor(caseId) {
      return state.analyses.find((a) => a.caseId === caseId) || null;
    }
    function subFor(exerciseId) {
      return state.subs.find((s) => s.exerciseId === exerciseId) || null;
    }
    function nextTopic() {
      const sorted = state.topics.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
      return sorted.find((t) => pctFor(t.id) < 100) || sorted[0] || null;
    }
    function effectiveClosed(ex) {
      if (!ex) return true;
      if (ex.status === 'closed') return true;
      return ui.isPast(ex.dueDate) && !ex.allowLate;
    }

    function computeSummary() {
      const pcts = state.topics.map((t) => pctFor(t.id));
      const overallPct = Math.round(avg(pcts));
      const topicsCompleted = pcts.filter((p) => p >= 100).length;
      const quizAvg = state.attempts.length ? avg(state.attempts.map((a) => a.score)) : null;
      const quizPassed = state.attempts.filter((a) => a.passed).length;
      const graded = state.subs.filter((s) => s.status === 'graded');
      const pending = state.subs.filter((s) => s.status === 'submitted');
      const exAvg = graded.length ? avg(graded.map(api.scoreOnTen)) : null;
      const doneAnalyses = state.analyses.filter((a) => a.status === 'completed');
      const analysisAvg = doneAnalyses.length ? avg(doneAnalyses.map((a) => a.score)) : null;
      const treesDone = new Set(state.treeAttempts.filter((a) => a.outcome === 'success').map((a) => a.treeId));
      return { overallPct, topicsCompleted, quizAvg, quizPassed, graded, pending, exAvg, doneAnalyses, analysisAvg, treesDone };
    }

    function welcomeHTML(s) {
      const nt = nextTopic();
      const ntPct = nt ? pctFor(nt.id) : 0;
      const name = shortName(user.name);
      return '<section class="welcome-band">' +
        '<div class="welcome-copy">' +
          '<span class="eyebrow">' + esc(settings.courseName || 'Pháp luật đại cương') + ' · ' + esc(settings.classCode || 'CSE122') + '</span>' +
          '<h1>' + greeting() + ', ' + esc(name) + '!</h1>' +
          '<p>' + (s.overallPct >= 100
            ? 'Bạn đã hoàn thành toàn bộ chương lý thuyết. Hãy củng cố kiến thức bằng cây quyết định, trắc nghiệm và bài tập tình huống.'
            : 'Hành trình học luật của bạn đang tiến triển tốt. Học tiếp chương còn dang dở, luyện tư duy với cây quyết định và hoàn thành bài tập đúng hạn nhé.') + '</p>' +
          (nt ? '<button type="button" class="btn btn-gold" data-open-topic="' + nt.id + '">' + ic('play') + (ntPct > 0 ? 'Tiếp tục học chương ' + nt.order : 'Bắt đầu học chương ' + nt.order) + '</button>' : '') +
        '</div>' +
        '<div class="welcome-progress">' +
          ringHTML(s.overallPct, 'lộ trình') +
          '<div class="wp-info"><strong>Lộ trình học tập</strong><span>' + s.topicsCompleted + '/' + state.topics.length + ' chương đã đọc xong. Hoàn thành các chương để mở khóa nền tảng vững chắc cho phần luyện tập.</span>' +
            '<div class="wp-mini"><span>' + ic('tree') + ' ' + s.treesDone.size + '/' + state.trees.length + ' cây</span><span>' + ic('award') + ' ' + s.doneAnalyses.length + ' phân tích</span><span>' + ic('quiz') + ' ' + state.attempts.length + ' lượt quiz</span></div>' +
          '</div>' +
        '</div>' +
      '</section>';
    }

    function continueHTML() {
      const cards = [];
      const nt = nextTopic();
      if (nt) {
        const p = pctFor(nt.id);
        cards.push('<button type="button" class="continue-card" data-open-topic="' + nt.id + '"><span class="card-icon sm">' + ic('book') + '</span><div class="cc-body"><em>Học lý thuyết</em><strong>' + esc(nt.title) + '</strong><span>' + (p >= 100 ? 'Đã đọc xong · nhấn để ôn lại' : p > 0 ? 'Đã đọc ' + p + '% · học tiếp chương này' : 'Chưa bắt đầu · mở chương để học') + '</span></div>' + ic('chevronRight') + '</button>');
      }
      const sortedCases = state.cases.slice();
      const inProg = sortedCases.filter((c) => { const a = analysisFor(c.id); return a && a.status === 'in_progress'; }).sort((a, b) => new Date((analysisFor(b.id) || {}).updatedAt || 0) - new Date((analysisFor(a.id) || {}).updatedAt || 0))[0];
      const notStarted = sortedCases.find((c) => !analysisFor(c.id));
      const anyCase = inProg || notStarted || sortedCases[0];
      if (anyCase) {
        const a = analysisFor(anyCase.id);
        const saved = a && a.clauses ? Object.keys(a.clauses).length : 0;
        const line = a && a.status === 'completed' ? 'Đã hoàn thành · ' + ui.fmtScore(a.score) + '/100 điểm' : saved ? 'Đang phân tích · đã lưu ' + saved + '/' + (anyCase.clauses || []).length + ' điều khoản' : (anyCase.clauses || []).length + ' điều khoản · bắt đầu gắn nhãn vi phạm';
        cards.push('<a class="continue-card" href="student-contract-case.html?case=' + anyCase.id + '"><span class="card-icon sm gold">' + ic('contract') + '</span><div class="cc-body"><em>Phân tích hợp đồng</em><strong>' + esc(anyCase.title) + '</strong><span>' + esc(line) + '</span></div>' + ic('chevronRight') + '</a>');
      }
      const openEx = state.exercises.filter((e) => !effectiveClosed(e) && ['none', 'draft', 'returned'].includes((subFor(e.id) || {}).status || 'none'));
      const pickEx = openEx.find((e) => { const s = subFor(e.id); return s && (s.status === 'draft' || s.status === 'returned'); }) || openEx[0] || state.exercises[0];
      if (pickEx) {
        const s = subFor(pickEx.id);
        let line;
        if (!s) line = 'Chưa làm · hạn ' + ui.fmtDate(pickEx.dueDate);
        else if (s.status === 'draft') line = 'Bản nháp đã lưu · cần hoàn thiện và nộp';
        else if (s.status === 'submitted') line = 'Đã nộp · đang chờ giảng viên chấm';
        else if (s.status === 'returned') line = 'Được trả lại để chỉnh sửa · nộp lại';
        else line = 'Đã chấm ' + ui.fmtScore(s.score) + '/' + ui.fmtScore(pickEx.maxScore) + ' điểm';
        cards.push('<a class="continue-card" href="student-exercise.html?exercise=' + pickEx.id + '"><span class="card-icon sm green">' + ic('exercise') + '</span><div class="cc-body"><em>Bài tập tình huống</em><strong>' + esc(pickEx.title) + '</strong><span>' + esc(line) + '</span></div>' + ic('chevronRight') + '</a>');
      }
      return cards.length ? '<div class="continue-strip">' + cards.slice(0, 3).join('') + '</div>' : '';
    }

    function statsHTML(s) {
      const passRate = state.attempts.length ? Math.round(s.quizPassed * 100 / state.attempts.length) : 0;
      return '<div class="grid grid-4 mb-24">' +
        '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tiến độ lý thuyết</span><span class="card-icon sm">' + ic('book') + '</span></div><div class="stat-value">' + s.overallPct + '<small>%</small></div><div class="stat-meta">' + s.topicsCompleted + '/' + state.topics.length + ' chương đã hoàn thành</div></div>' +
        '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Trắc nghiệm trung bình</span><span class="card-icon sm blue">' + ic('quiz') + '</span></div><div class="stat-value">' + (s.quizAvg == null ? '—' : ui.fmtScore(s.quizAvg)) + '<small>/10</small></div><div class="stat-meta">' + state.attempts.length + ' lượt làm · ' + passRate + '% lượt đạt</div></div>' +
        '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm bài tập trung bình</span><span class="card-icon sm green">' + ic('exercise') + '</span></div><div class="stat-value">' + (s.exAvg == null ? '—' : ui.fmtScore(s.exAvg)) + '<small>/10</small></div><div class="stat-meta">' + s.graded.length + ' bài đã chấm · ' + s.pending.length + ' bài chờ chấm</div></div>' +
        '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Phân tích hợp đồng</span><span class="card-icon sm gold">' + ic('contract') + '</span></div><div class="stat-value">' + s.doneAnalyses.length + '<small>/' + state.cases.length + '</small></div><div class="stat-meta">' + (s.analysisAvg == null ? 'Chưa hoàn thành tình huống nào' : 'Điểm trung bình ' + Math.round(s.analysisAvg) + '/100') + '</div></div>' +
      '</div>';
    }

    function topicsHTML() {
      if (!state.topics.length) {
        return '<div class="card card-pad">' + ui.emptyState({ iconName: 'book', title: 'Chưa có chương lý thuyết', text: 'Giảng viên chưa xuất bản chương lý thuyết nào. Vui lòng quay lại sau.' }) + '</div>';
      }
      return '<div class="grid grid-3">' + state.topics.map((t) => {
        const pct = pctFor(t.id);
        const done = pct >= 100;
        return '<button type="button" class="topic-card" data-open-topic="' + t.id + '" style="text-align:left">' +
          '<div class="row" style="gap:10px;align-items:flex-start"><span class="topic-num">' + String(t.order || 0).padStart(2, '0') + '</span><div style="flex:1;min-width:0"><h3>' + esc(t.title) + '</h3></div>' + (done ? '<span class="badge badge-green">' + ic('check') + 'Đã đọc</span>' : pct > 0 ? '<span class="badge badge-amber">Đang học</span>' : '<span class="badge badge-slate">Chưa học</span>') + '</div>' +
          '<p>' + esc(t.summary || '') + '</p>' +
          '<div class="meta-row"><span>' + ic('clock') + ' ' + esc(String(t.duration || 2)) + ' giờ</span><span>' + ic('book') + ' ' + (t.keyPoints || []).length + ' ý chính</span><span>' + ic('scale') + ' ' + (t.ruleIds || []).length + ' điều luật</span></div>' +
          '<div class="topic-foot">' + ui.progressBar(pct, done ? 'green' : pct > 0 ? 'gold' : 'slate') + '<span>' + pct + '%</span></div>' +
        '</button>';
      }).join('') + '</div>';
    }

    function casesHTML() {
      if (!state.cases.length) {
        return '<div class="card card-pad">' + ui.emptyState({ iconName: 'contract', title: 'Chưa có tình huống hợp đồng', text: 'Giảng viên chưa xuất bản tình huống phân tích nào.' }) + '</div>';
      }
      return '<div class="grid grid-3">' + state.cases.map((c) => {
        const a = analysisFor(c.id);
        const total = (c.clauses || []).length;
        const saved = a && a.clauses ? Object.values(a.clauses).filter(Boolean).length : 0;
        const completed = a && a.status === 'completed';
        const pct = total ? Math.round(saved * 100 / total) : 0;
        const cta = completed ? 'Xem kết quả & đáp án' : saved ? 'Tiếp tục phân tích' : 'Bắt đầu phân tích';
        return '<article class="card card-pad" style="display:flex;flex-direction:column;gap:9px">' +
          '<div class="row-between"><span class="tag tag-blue">' + ic('contract') + esc(c.type || 'Hợp đồng') + '</span>' + (completed ? '<span class="badge badge-green">' + ic('award') + ui.fmtScore(a.score) + '/100</span>' : saved ? '<span class="badge badge-amber">Đang làm</span>' : '<span class="badge badge-slate">Chưa làm</span>') + '</div>' +
          '<h3 style="font-family:var(--font-serif);font-size:1.08rem;line-height:1.4">' + esc(c.title) + '</h3>' +
          '<p class="text-sm text-muted" style="line-height:1.65;flex:1">' + esc(ui.truncate(c.summary || '', 130)) + '</p>' +
          '<div class="progress-row"><div class="progress-row-head"><span>Đã phân tích ' + saved + '/' + total + ' điều khoản</span><strong>' + pct + '%</strong></div>' + ui.progressBar(pct, completed ? 'green' : saved ? 'gold' : 'slate') + '</div>' +
          '<div class="row-between" style="margin-top:4px"><span class="text-xs text-muted">' + ic('layers') + ' ' + esc(c.difficulty || 'Cơ bản') + '</span><a class="btn btn-outline btn-sm" href="student-contract-case.html?case=' + c.id + '">' + esc(cta) + ic('arrowRight') + '</a></div>' +
        '</article>';
      }).join('') + '</div>';
    }

    function exerciseBadge(ex) {
      const s = subFor(ex.id);
      if (!s) return ui.badge('Chưa làm', 'slate');
      if (s.status === 'graded') return ui.badge(ui.fmtScore(s.score) + '/' + ui.fmtScore(ex.maxScore) + ' điểm', ui.scoreTone(api.scoreOnTen(s)));
      return ui.statusBadge(ui.SUBMISSION_STATUS, s.status);
    }
    function exercisesHTML() {
      if (!state.exercises.length) {
        return '<div class="card card-pad">' + ui.emptyState({ iconName: 'exercise', title: 'Chưa có bài tập nào', text: 'Giảng viên chưa giao bài tập tình huống.' }) + '</div>';
      }
      const rows = state.exercises.slice().sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0)).slice(0, 5);
      return '<div class="card card-pad">' + rows.map((ex) => {
        const s = subFor(ex.id);
        const info = ui.dueInfo(ex.dueDate, ex.status);
        const open = !effectiveClosed(ex);
        return '<div class="mini-sub-row dashboard-exercise">' +
          '<span class="card-icon sm ' + (open ? 'green' : 'gold') + '">' + ic('exercise') + '</span>' +
          '<div class="ms-body"><strong>' + esc(ex.title) + '</strong><span>' + ic('calendar') + ' Hạn nộp: ' + esc(ui.fmtDateTime(ex.dueDate)) + '</span></div>' +
          '<span class="tag tag-' + info.tone + '">' + esc(info.text) + '</span>' + exerciseBadge(ex) +
          '<a class="btn btn-outline btn-sm" href="student-exercise.html?exercise=' + ex.id + '">' + (s && ['submitted', 'graded', 'draft', 'returned'].includes(s.status) ? 'Xem bài' : 'Làm bài') + ic('arrowRight') + '</a>' +
        '</div>';
      }).join('') + '</div>';
    }

    function quizHTML() {
      const items = state.attempts.slice().sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 5);
      if (items.length) {
        return '<div class="card card-pad">' + items.map((a) => {
          const q = state.quizzes.find((x) => x.id === a.quizId);
          if (!q) return '';
          return '<div class="mini-sub-row">' +
            '<span class="card-icon sm ' + (a.passed ? 'green' : 'red') + '">' + ic('quiz') + '</span>' +
            '<div class="ms-body"><strong>' + esc(q.title) + '</strong><span>' + a.correct + '/' + a.total + ' câu đúng · ' + esc(ui.fmtRelative(a.completedAt)) + '</span></div>' +
            '<span class="badge badge-' + (a.passed ? 'green' : 'red') + '">' + ui.fmtScore(a.score) + '/10</span>' +
            '<a class="btn btn-ghost btn-sm" href="student-quiz.html?quiz=' + q.id + '&attempt=' + a.id + '">Xem lại</a>' +
          '</div>';
        }).join('') + '</div>';
      }
      const first = state.quizzes[0];
      return '<div class="card card-pad"><p class="text-sm text-muted" style="line-height:1.7">Bạn chưa làm bộ trắc nghiệm nào. ' + (first ? 'Bắt đầu với bộ đề “' + esc(first.title) + '” để kiểm tra kiến thức và nhận giải thích ngay sau mỗi câu.' : 'Giảng viên chưa xuất bản bộ đề trắc nghiệm.') + '</p>' + (first ? '<div class="mt-12"><a class="btn btn-primary btn-sm" href="student-quiz.html?quiz=' + first.id + '">' + ic('play') + 'Bắt đầu làm trắc nghiệm</a></div>' : '') + '</div>';
    }

    function treeHTML(s) {
      return '<div class="card card-pad">' +
        '<div class="row-between mb-8"><strong class="text-sm" style="display:flex;align-items:center;gap:6px">' + ic('tree') + ' Cây quyết định pháp lý</strong><span class="badge badge-blue">' + s.treesDone.size + '/' + state.trees.length + ' cây hoàn thành</span></div>' +
        '<p class="text-xs text-muted" style="line-height:1.65">Mỗi cây quyết định dẫn dắt bạn qua từng bước lập luận: xác định hành vi vi phạm, kiểm tra căn cứ miễn trách và kết luận chế tài áp dụng.</p>' +
        '<div class="mt-12"><a class="btn btn-primary btn-sm btn-block" href="student-decision-tree.html">' + ic('tree') + 'Luyện cây quyết định</a></div>' +
      '</div>';
    }

    function notifHTML() {
      const items = state.notifications.slice(0, 4);
      if (!items.length) return '<div class="card card-pad"><p class="text-sm text-muted">Chưa có thông báo nào.</p></div>';
      return '<div class="card card-pad">' + items.map((n) => {
        const meta = ui.NOTIF_TYPE[n.type] || ui.NOTIF_TYPE.info;
        return '<button type="button" class="mini-sub-row" data-dash-notif="' + n.id + '" style="width:100%;text-align:left">' +
          '<span class="card-icon sm ' + (meta[2] === 'blue' ? '' : meta[2]) + '">' + ic(meta[1]) + '</span>' +
          '<div class="ms-body"><strong>' + (n.read ? '' : '<span class="tag-dot" style="display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--brand);margin-right:5px"></span>') + esc(n.title) + '</strong><span>' + esc(ui.truncate(n.message, 86)) + ' · ' + esc(ui.fmtRelative(n.createdAt)) + '</span></div>' +
          ic('chevronRight') +
        '</button>';
      }).join('') + '</div>';
    }

    function renderAll() {
      const s = computeSummary();
      root.innerHTML =
        welcomeHTML(s) +
        continueHTML() +
        statsHTML(s) +
        '<div class="section-head"><div><h2>' + ic('book') + 'Chương lý thuyết</h2><p>Nhấn vào từng chương để đọc nội dung tóm tắt, mục tiêu, ý chính và cập nhật tiến độ học tập của bạn.</p></div><span class="tag tag-gold">' + s.topicsCompleted + '/' + state.topics.length + ' chương hoàn thành</span></div>' +
        '<div class="mb-24">' + topicsHTML() + '</div>' +
        '<div class="section-head"><div><h2>' + ic('contract') + 'Phân tích hợp đồng</h2><p>Đọc kỹ từng điều khoản, xác định hành vi vi phạm, bên vi phạm và trách nhiệm pháp lý dự kiến để nhận điểm cùng đáp án mẫu.</p></div><div class="pill-row"><span class="tag tag-blue">' + ic('contract') + state.cases.length + ' tình huống</span><span class="tag tag-green">' + ic('award') + s.doneAnalyses.length + ' đã hoàn thành</span></div></div>' +
        '<div class="mb-24">' + casesHTML() + '</div>' +
        '<div class="grid grid-2-1">' +
          '<div class="stack">' +
            '<div><div class="section-head"><div><h2>' + ic('exercise') + 'Bài tập & hạn nộp</h2><p>Theo dõi hạn nộp, trạng thái bài làm và nhận xét của giảng viên.</p></div><a class="btn btn-ghost btn-sm" href="student-exercise.html">Xem tất cả' + ic('arrowRight') + '</a></div>' + exercisesHTML() + '</div>' +
          '</div>' +
          '<div class="stack">' +
            '<div><div class="section-head"><div><h2>' + ic('quiz') + 'Trắc nghiệm gần đây</h2></div><a class="btn btn-ghost btn-sm" href="student-quiz.html">Tất cả bộ đề' + ic('arrowRight') + '</a></div>' + quizHTML() + '</div>' +
            treeHTML(s) +
            '<div><div class="section-head"><div><h2>' + ic('bell') + 'Thông báo mới</h2></div><a class="btn btn-ghost btn-sm" href="notifications.html">Xem tất cả' + ic('arrowRight') + '</a></div>' + notifHTML() + '</div>' +
          '</div>' +
        '</div>';
    }

    function openLesson(topic) {
      if (!topic) return;
      const p = progressFor(topic.id);
      const pct = p ? Math.round(p.percent) : 0;
      const rules = (topic.ruleIds || []).map((id) => ruleMap.get(id)).filter(Boolean);
      const body = '<div class="lesson-drawer">' +
        '<div class="pill-row mb-8"><span class="tag tag-gold">' + ic('book') + 'Chương ' + esc(String(topic.order || 1)) + '</span><span class="tag">' + ic('clock') + esc(String(topic.duration || 2)) + ' giờ học</span><span class="tag ' + (pct >= 100 ? 'tag-green' : 'tag-blue') + '">' + ic(pct >= 100 ? 'checkCircle' : 'book') + (pct >= 100 ? 'Đã đọc xong' : 'Đã đọc ' + pct + '%') + '</span></div>' +
        '<h3>' + esc(topic.title) + '</h3>' +
        '<p class="text-sm text-muted" style="line-height:1.7">' + esc(topic.summary || '') + '</p>' +
        '<div class="lesson-section"><h4>' + ic('target') + 'Mục tiêu học tập</h4><ul class="lesson-list">' + (topic.objectives || []).map((o) => '<li>' + esc(o) + '</li>').join('') + '</ul></div>' +
        '<div class="lesson-section"><h4>' + ic('book') + 'Nội dung cốt lõi</h4><p>' + esc(topic.content || '') + '</p></div>' +
        '<div class="lesson-section"><h4>' + ic('lightbulb') + 'Ý chính cần ghi nhớ</h4><ul class="lesson-list">' + (topic.keyPoints || []).map((k) => '<li>' + esc(k) + '</li>').join('') + '</ul></div>' +
        (rules.length ? '<div class="lesson-section"><h4>' + ic('scale') + 'Căn cứ pháp lý dẫn chiếu</h4><div class="legal-basis-list">' + rules.map((r) => '<div class="legal-basis-item"><strong>' + esc(r.article + ' — ' + r.title) + ' (' + esc(r.document) + ')</strong>' + esc(r.content) + '</div>').join('') + '</div></div>' : '') +
        '<div class="lesson-progress-box">' +
          '<div class="row-between"><strong style="font-family:var(--font-sans);font-size:.84rem">Tiến độ đọc chương của bạn</strong><strong id="lessonPctText">' + pct + '%</strong></div>' +
          '<div class="range-row"><input type="range" id="lessonRange" min="0" max="100" step="5" value="' + pct + '" aria-label="Tiến độ đọc chương"></div>' +
          '<div class="row-between" style="margin-top:10px;gap:8px;flex-wrap:wrap"><span class="text-xs text-muted">' + ic('info') + ' Kéo thanh trượt để ghi nhận mức độ đọc hiểu của bạn (0–100%).</span><div class="row"><button type="button" class="btn btn-outline btn-sm" id="lessonDoneBtn">' + ic('check') + 'Đã đọc xong</button><button type="button" class="btn btn-primary btn-sm" id="lessonSaveBtn">' + ic('save') + 'Lưu tiến độ</button></div></div>' +
        '</div>' +
      '</div>';
      let saving = false;
      ui.openModal({
        title: 'Chương ' + (topic.order || '') + ' · ' + topic.title,
        subtitle: settings.courseName || 'Pháp luật đại cương',
        size: 'lg',
        body,
        onMount(el) {
          const range = el.querySelector('#lessonRange');
          const text = el.querySelector('#lessonPctText');
          const saveBtn = el.querySelector('#lessonSaveBtn');
          const doneBtn = el.querySelector('#lessonDoneBtn');
          range.addEventListener('input', () => { text.textContent = range.value + '%'; });
          async function save() {
            if (saving) return;
            const val = Math.max(0, Math.min(100, Math.round(Number(range.value) || 0)));
            saving = true;
            saveBtn.disabled = true; doneBtn.disabled = true;
            saveBtn.classList.add('is-loading');
            try {
              const row = await api.progress.set(user.id, topic.id, val);
              const idx = state.progress.findIndex((x) => x.topicId === topic.id);
              if (idx >= 0) state.progress[idx] = row; else state.progress.push(row);
              saving = false;
              renderAll();
              openLesson(topic);
              ui.toast(val >= 100 ? 'Tuyệt vời! Bạn đã hoàn thành chương “' + topic.title + '”.' : 'Đã lưu tiến độ chương “' + topic.title + '”: ' + val + '%.', 'success');
            } catch (err) {
              saving = false;
              saveBtn.disabled = false; doneBtn.disabled = false;
              saveBtn.classList.remove('is-loading');
              ui.toast((err && err.message) || 'Không thể lưu tiến độ. Vui lòng thử lại.', 'error');
            }
          }
          saveBtn.addEventListener('click', save);
          doneBtn.addEventListener('click', () => { range.value = '100'; text.textContent = '100%'; save(); });
        }
      });
    }

    async function onRootClick(e) {
      const topicBtn = e.target.closest('[data-open-topic]');
      if (topicBtn) {
        const topic = state.topics.find((t) => t.id === Number(topicBtn.dataset.openTopic));
        if (topic) openLesson(topic);
        return;
      }
      const notifBtn = e.target.closest('[data-dash-notif]');
      if (notifBtn) {
        const id = Number(notifBtn.dataset.dashNotif);
        const n = state.notifications.find((x) => x.id === id);
        if (!n) return;
        try {
          if (!n.read) {
            await api.notifications.markRead(id, user.id);
            n.read = true;
            await ui.refreshUnread(user);
          }
          const link = ui.safeNext(n.link || '', '');
          if (link) { window.location.href = link; return; }
          renderAll();
          ui.toast('Đã đánh dấu thông báo là đã đọc.', 'info');
        } catch (err) { ui.toast((err && err.message) || 'Không thể mở thông báo.', 'error'); }
      }
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải không gian học tập của bạn…', true);
      try {
        await load();
        loaded = true;
        renderAll();
        if (!root.dataset.dashBound) {
          root.dataset.dashBound = '1';
          root.addEventListener('click', onRootClick);
        }
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu học tập.', 'dashRetry');
        const retry = document.getElementById('dashRetry');
        if (retry) retry.addEventListener('click', init);
      }
    }
    await init();
  });

  /* ==========================================================================
     SINH VIÊN — BÀI TẬP & NỘP BÀI
     ========================================================================== */
  CL.registerPage('student-exercise', async function (ctx) {
    const { root, user, api } = ctx;
    const MIN_CHARS = 150;
    let exercises = [];
    let cases = [];
    let topics = [];
    let subs = [];
    let selectedId = null;
    let busy = false;
    let formError = '';
    let savedContent = '';

    function findEx(id) { return exercises.find((e) => e.id === Number(id)) || null; }
    function subFor(exId) { return subs.find((s) => s.exerciseId === Number(exId)) || null; }
    function upsertSub(sub) {
      if (!sub) return;
      const idx = subs.findIndex((s) => s.exerciseId === sub.exerciseId && s.studentId === sub.studentId);
      if (idx >= 0) subs[idx] = sub; else subs.push(sub);
      savedContent = sub.content || '';
    }
    function caseTitle(id) { const c = cases.find((x) => x.id === Number(id)); return c ? c.title : '—'; }
    function topicTitle(id) { const t = topics.find((x) => x.id === Number(id)); return t ? t.title : '—'; }
    function isPastDue(ex) { return ui.isPast(ex.dueDate); }
    function computeState(ex) {
      const sub = subFor(ex.id);
      const subStatus = sub ? sub.status : 'none';
      const closedStatus = ex.status === 'closed';
      const pastDue = isPastDue(ex);
      const lockedByDue = pastDue && !ex.allowLate;
      const unavailable = closedStatus || lockedByDue;
      const editable = !unavailable && ['none', 'draft', 'returned'].includes(subStatus);
      return { sub, subStatus, closedStatus, pastDue, lockedByDue, unavailable, editable };
    }
    function sideBadgeHTML(ex) {
      const st = computeState(ex);
      if (!st.sub) return ui.badge('Chưa làm', 'slate');
      if (st.subStatus === 'graded') return ui.badge(ui.fmtScore(st.sub.score) + '/' + ui.fmtScore(ex.maxScore), ui.scoreTone(api.scoreOnTen(st.sub)));
      return ui.statusBadge(ui.SUBMISSION_STATUS, st.subStatus);
    }

    function listHTML() {
      return '<div class="exercise-list" role="tablist" aria-label="Danh sách bài tập">' + exercises.map((ex) => {
        const st = computeState(ex);
        const info = ui.dueInfo(ex.dueDate, ex.status);
        const active = ex.id === selectedId;
        return '<button type="button" role="tab" aria-selected="' + active + '" class="exercise-item' + (active ? ' is-active' : '') + '" data-pick-ex="' + ex.id + '">' +
          '<span class="card-icon sm ' + (st.unavailable ? 'gold' : 'green') + '">' + ic(st.unavailable ? 'lock' : 'exercise') + '</span>' +
          '<span class="ei-body"><h3>' + esc(ex.title) + '</h3>' +
            '<div class="meta-row"><span>' + ic('calendar') + ' ' + esc(ui.fmtDate(ex.dueDate)) + '</span><span>' + ic('award') + ' ' + esc(ui.fmtScore(ex.maxScore)) + ' điểm</span></div>' +
            '<div class="pill-row" style="margin-top:8px">' + sideBadgeHTML(ex) + '<span class="tag tag-' + info.tone + '">' + esc(info.text) + '</span></div>' +
          '</span>' +
        '</button>';
      }).join('') + '</div>';
    }

    function statusCardHTML(ex, st) {
      const sub = st.sub;
      if (!sub) return '';
      if (subStatusIs(sub, 'draft')) {
        return '<div class="submission-status-card"><div class="ssc-top"><strong>' + ic('edit') + 'Bản nháp đã lưu</strong><span class="tag">' + ic('clock') + esc(ui.fmtDateTime(sub.updatedAt)) + '</span></div>' +
          '<p class="text-sm text-muted" style="margin-top:6px;line-height:1.65">' + (st.editable ? 'Bạn có thể tiếp tục chỉnh sửa và nộp bài khi đã sẵn sàng.' : 'Bài tập đã đóng nên bản nháp không thể chỉnh sửa hoặc nộp thêm.') + '</p></div>';
      }
      if (subStatusIs(sub, 'submitted')) {
        return '<div class="submission-status-card submitted">' +
          '<div class="ssc-top"><strong>' + ic('clock') + 'Đã nộp bài — đang chờ giảng viên chấm</strong>' + (sub.late ? ui.badge('Nộp muộn', 'amber') : ui.badge('Đúng hạn', 'green')) + '</div>' +
          '<p class="text-sm text-muted" style="margin-top:6px;line-height:1.65">Nộp lúc ' + esc(ui.fmtDateTime(sub.submittedAt)) + '. Bài làm đã được khóa, bạn sẽ nhận thông báo khi giảng viên chấm điểm và gửi nhận xét.</p>' +
          '<div class="submitted-content" style="margin-top:10px">' + esc(sub.content || '') + '</div>' +
        '</div>';
      }
      if (subStatusIs(sub, 'graded')) {
        const score = api.scoreOnTen(sub);
        return '<div class="submission-status-card graded">' +
          '<div class="ssc-top"><strong>' + ic('award') + 'Đã chấm điểm</strong><span class="ssc-score">' + ui.fmtScore(sub.score) + '/' + ui.fmtScore(ex.maxScore) + '</span></div>' +
          '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">' + ui.badge(score >= 8.5 ? 'Xuất sắc' : score >= 7 ? 'Tốt' : score >= 5 ? 'Đạt yêu cầu' : 'Cần cải thiện', ui.scoreTone(score)) + (sub.late ? ui.badge('Nộp muộn', 'amber') : ui.badge('Đúng hạn', 'green')) + '<span class="tag">' + ic('clock') + 'Nộp: ' + esc(ui.fmtDateTime(sub.submittedAt)) + '</span><span class="tag">' + ic('checkCircle') + 'Chấm: ' + esc(ui.fmtDateTime(sub.gradedAt)) + '</span></div>' +
          '<div class="feedback-box"><em>' + ic('message') + 'Nhận xét của giảng viên</em><p>' + esc(sub.feedback || '—') + '</p></div>' +
          '<div class="text-sm text-muted" style="margin-top:12px;margin-bottom:6px"><strong>Bài làm đã nộp</strong></div>' +
          '<div class="submitted-content">' + esc(sub.content || '') + '</div>' +
        '</div>';
      }
      if (subStatusIs(sub, 'returned')) {
        return '<div class="submission-status-card returned">' +
          '<div class="ssc-top"><strong>' + ic('refresh') + 'Giảng viên đã trả bài để chỉnh sửa</strong>' + (sub.score != null ? '<span class="ssc-score">' + ui.fmtScore(sub.score) + '/' + ui.fmtScore(ex.maxScore) + '</span>' : '') + '</div>' +
          '<p class="text-sm" style="margin-top:6px;line-height:1.65;color:var(--ink-2)">Hãy đọc kỹ nhận xét bên dưới, chỉnh sửa bài làm và nộp lại' + (st.editable ? '.' : ' khi bài tập còn mở.') + '</p>' +
          '<div class="feedback-box"><em>' + ic('message') + 'Nhận xét của giảng viên</em><p>' + esc(sub.feedback || '—') + '</p></div>' +
        '</div>';
      }
      return '';
    }
    function subStatusIs(sub, status) { return !!sub && sub.status === status; }

    function workHTML(ex, st) {
      const sub = st.sub;
      const content = sub ? (sub.content || '') : '';
      const len = content.trim().length;
      const editable = st.editable;
      let topNote = '';
      if (editable && st.pastDue && ex.allowLate) {
        topNote = '<div class="inline-note amber mb-12">' + ic('clock') + '<span><strong>Đã quá hạn nộp.</strong> Bài tập này cho phép nộp muộn — bài nộp của bạn sẽ được đánh dấu “Nộp muộn” để giảng viên nắm rõ.</span></div>';
      }
      if (!editable) {
        let titleText = 'Không thể chỉnh sửa bài làm';
        let descText = 'Bài làm đã được nộp hoặc đã được chấm nên không thể chỉnh sửa.';
        let iconName = 'lock';
        if (st.closedStatus) { titleText = 'Bài tập đã đóng'; descText = 'Giảng viên đã đóng bài tập này. Bạn không thể lưu nháp hoặc nộp bài.'; }
        else if (st.lockedByDue) { titleText = 'Đã quá hạn nộp bài'; descText = 'Bài tập không cho phép nộp muộn nên đã khóa ở thời điểm hết hạn (' + ui.fmtDateTime(ex.dueDate) + ').'; }
        let extra = '';
        if (sub && subStatusIs(sub, 'draft')) {
          extra = '<div class="text-sm text-muted" style="margin-top:16px;margin-bottom:6px"><strong>Bản nháp đã lưu của bạn</strong> (' + esc(ui.fmtDateTime(sub.updatedAt)) + ')</div><div class="submitted-content">' + esc(sub.content || '') + '</div>';
        }
        if (sub && subStatusIs(sub, 'returned')) {
          extra = '<div class="text-sm text-muted" style="margin-top:16px;margin-bottom:6px"><strong>Bài làm trước đó của bạn</strong></div><div class="submitted-content">' + esc(sub.content || '') + '</div>';
        }
        return topNote + '<div class="exercise-work"><div class="locked-box"><span class="lock-ico">' + ic(iconName) + '</span><h4>' + titleText + '</h4><p>' + descText + '</p></div>' + extra + '</div>';
      }
      const draftLabel = sub && subStatusIs(sub, 'draft') ? 'Bản nháp đã lưu lúc ' + ui.fmtDateTime(sub.updatedAt) : sub && subStatusIs(sub, 'returned') ? 'Bài làm đã được trả lại — chỉnh sửa và nộp lại' : 'Bài làm mới';
      const canDelete = sub && subStatusIs(sub, 'draft') && !sub.submittedAt;
      return topNote +
        '<div class="exercise-work">' +
          (formError ? '<div class="form-error-box mb-12" role="alert">' + ic('alert') + '<span>' + esc(formError) + '</span></div>' : '') +
          '<div class="exercise-work-head"><h3>' + ic('edit') + 'Bài làm của bạn</h3><span class="text-xs text-muted">' + esc(draftLabel) + '</span></div>' +
          '<textarea class="textarea exercise-textarea" id="exContent" maxlength="12000" placeholder="Trình bày bài phân tích của bạn: tóm tắt sự kiện pháp lý, vấn đề pháp lý, căn cứ pháp lý và lập luận, kết luận…" aria-label="Nội dung bài làm" aria-describedby="exCharHint">' + esc(content) + '</textarea>' +
          '<div class="exercise-work-foot">' +
            '<div class="char-progress" id="exCharHint"><span>Đã nhập <strong id="exCharCount">' + content.length + '</strong> ký tự</span><span id="exCharMin" class="' + (len >= MIN_CHARS ? 'ok' : '') + '">' + (len >= MIN_CHARS ? ic('checkCircle') + ' Đủ điều kiện nộp bài' : 'Cần tối thiểu ' + MIN_CHARS + ' ký tự để nộp bài') + '</span></div>' +
            '<span class="text-xs text-muted">' + ic('info') + ' Có thể lưu nháp nhiều lần trước khi nộp.</span>' +
          '</div>' +
          '<div class="exercise-actions">' +
            (canDelete ? '<button type="button" class="btn btn-ghost btn-sm" id="deleteDraftBtn">' + ic('trash') + 'Xóa nháp</button>' : '') +
            '<button type="button" class="btn btn-outline" id="saveDraftBtn">' + ic('save') + 'Lưu nháp</button>' +
            '<button type="button" class="btn btn-primary" id="submitBtn">' + ic('send') + (sub && subStatusIs(sub, 'returned') ? 'Nộp lại bài làm' : 'Nộp bài') + '</button>' +
          '</div>' +
        '</div>';
    }

    function detailHTML(ex) {
      const st = computeState(ex);
      const statusInfo = ui.EXERCISE_STATUS[ex.status] || ['—', 'slate'];
      const info = ui.dueInfo(ex.dueDate, ex.status);
      const rubric = ex.rubric || [];
      const totalPoints = rubric.reduce((s, r) => s + (Number(r.points) || 0), 0);
      return '<div class="exercise-detail">' +
        '<div class="exercise-detail-head"><div style="min-width:0"><span class="eyebrow">Bài tập tình huống · ' + esc(topicTitle(ex.topicId)) + '</span><h2>' + esc(ex.title) + '</h2>' +
          '<div class="meta-row"><span>' + ic('briefcase') + ' Tình huống: ' + esc(caseTitle(ex.caseId)) + '</span><span>' + ic('award') + ' Thang điểm ' + esc(ui.fmtScore(ex.maxScore)) + '</span><span>' + ic('calendar') + ' Hạn nộp ' + esc(ui.fmtDateTime(ex.dueDate)) + '</span><span>' + ic(ex.allowLate ? 'checkCircle' : 'alert') + ' ' + (ex.allowLate ? 'Cho phép nộp muộn' : 'Không nộp muộn') + '</span></div></div>' +
          '<div class="pill-row"><span class="badge badge-' + statusInfo[1] + '">' + esc(statusInfo[0]) + '</span><span class="tag tag-' + info.tone + '">' + ic('clock') + esc(info.text) + '</span></div>' +
        '</div>' +
        '<p class="exercise-instruction">' + esc(ex.description || '') + '</p>' +
        '<div class="grid grid-2" style="gap:16px;align-items:start">' +
          '<div><strong style="font-size:.82rem;display:flex;align-items:center;gap:6px">' + ic('list') + 'Yêu cầu của đề bài</strong><ol class="exercise-req-list">' + (ex.requirements || []).map((r, i) => '<li><span class="req-num">' + (i + 1) + '</span><span>' + esc(r) + '</span></li>').join('') + '</ol></div>' +
          '<div><strong style="font-size:.82rem;display:flex;align-items:center;gap:6px">' + ic('target') + 'Tiêu chí chấm điểm</strong>' +
            (rubric.length ? '<table class="rubric-table"><thead><tr><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>' + rubric.map((r) => '<tr><td>' + esc(r.criterion) + '</td><td>' + ui.fmtScore(r.points) + '</td></tr>').join('') + '<tr><td><strong>Tổng</strong></td><td><strong>' + ui.fmtScore(totalPoints) + '</strong></td></tr></tbody></table>' : '<p class="text-sm text-muted" style="margin-top:8px">Giảng viên chưa cập nhật tiêu chí chấm điểm chi tiết.</p>') +
          '</div>' +
        '</div>' +
        statusCardHTML(ex, st) +
        workHTML(ex, st) +
      '</div>';
    }

    function render() {
      const ex = findEx(selectedId);
      if (!exercises.length) {
        root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Đánh giá năng lực</span><h1>Bài tập tình huống & nộp bài</h1></div></div>' +
          ui.emptyState({ iconName: 'exercise', title: 'Chưa có bài tập tình huống nào', text: 'Giảng viên chưa giao bài tập. Khi có bài tập mới, hệ thống sẽ hiển thị tại đây kèm hạn nộp và yêu cầu chi tiết.' });
        return;
      }
      const openCount = exercises.filter((e) => !computeState(e).unavailable).length;
      const submittedCount = subs.filter((s) => findEx(s.exerciseId) && ['submitted', 'graded', 'returned'].includes(s.status)).length;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Đánh giá năng lực · Bài tập tình huống</span><h1>Bài tập & nộp bài</h1><p>Đọc kỹ yêu cầu và tiêu chí chấm điểm, soạn bài phân tích tình huống, lưu nháp trước khi nộp và theo dõi nhận xét từ giảng viên.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-blue">' + ic('exercise') + openCount + ' bài đang mở</span><span class="tag tag-green">' + ic('send') + submittedCount + ' bài đã nộp</span></div></div>' +
        (!ex ? '' : '<div class="exercise-layout"><div>' + listHTML() + '</div><div id="exerciseDetail">' + detailHTML(ex) + '</div></div>');
      if (ex) {
        savedContent = savedContent || '';
        bindDetail(ex);
      }
    }

    function renderDetailOnly() {
      const ex = findEx(selectedId);
      if (!ex) { render(); return; }
      const detail = document.getElementById('exerciseDetail');
      if (detail) { detail.innerHTML = detailHTML(ex); bindDetail(ex); }
      const list = root.querySelector('.exercise-list');
      if (list) list.outerHTML = listHTML();
    }

    function updateCharUI() {
      const ta = document.getElementById('exContent');
      if (!ta) return;
      const raw = ta.value;
      const trimmedLen = raw.trim().length;
      const countEl = document.getElementById('exCharCount');
      const minEl = document.getElementById('exCharMin');
      if (countEl) countEl.textContent = String(raw.length);
      if (minEl) {
        if (trimmedLen >= MIN_CHARS) {
          minEl.className = 'ok';
          minEl.innerHTML = ic('checkCircle') + ' Đủ điều kiện nộp bài (' + trimmedLen + '/' + MIN_CHARS + ' ký tự tối thiểu)';
        } else {
          minEl.className = '';
          minEl.textContent = 'Còn thiếu ' + (MIN_CHARS - trimmedLen) + ' ký tự để đủ điều kiện nộp bài';
        }
      }
    }
    function setBusy(on) {
      busy = on;
      ['saveDraftBtn', 'submitBtn', 'deleteDraftBtn'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.disabled = on;
      });
    }
    function currentDraft() {
      const ex = findEx(selectedId);
      const ta = document.getElementById('exContent');
      return { ex, content: ta ? ta.value : '' };
    }

    async function handleSaveDraft() {
      if (busy) return;
      const { ex, content } = currentDraft();
      if (!ex) return;
      if (!content.trim()) { formError = 'Hãy nhập nội dung bài làm trước khi lưu nháp.'; renderDetailOnly(); const ta = document.getElementById('exContent'); if (ta) { ta.value = content; updateCharUI(); ta.focus(); } return; }
      formError = '';
      setBusy(true);
      const btn = document.getElementById('saveDraftBtn');
      if (btn) { btn.classList.add('is-loading'); btn.innerHTML = ic('refresh') + 'Đang lưu…'; }
      try {
        const saved = await api.submissions.saveDraft({ exerciseId: ex.id, studentId: user.id, content });
        upsertSub(saved);
        busy = false;
        ui.toast('Đã lưu bài nháp. Bạn có thể quay lại chỉnh sửa và nộp bài sau.', 'success');
        renderDetailOnly();
      } catch (err) {
        busy = false;
        formError = (err && err.message) || 'Không thể lưu bài nháp. Vui lòng thử lại.';
        renderDetailOnly();
        const ta = document.getElementById('exContent');
        if (ta) { ta.value = content; updateCharUI(); ta.focus(); }
      }
    }

    async function handleSubmit() {
      if (busy) return;
      const { ex, content } = currentDraft();
      if (!ex) return;
      const len = content.trim().length;
      if (len < MIN_CHARS) {
        formError = 'Bài làm cần tối thiểu ' + MIN_CHARS + ' ký tự để bảo đảm đủ nội dung phân tích (hiện có ' + len + ' ký tự). Hãy viết thêm trước khi nộp.';
        renderDetailOnly();
        const ta = document.getElementById('exContent');
        if (ta) { ta.value = content; updateCharUI(); ta.focus(); }
        ui.toast('Bài làm chưa đủ ' + MIN_CHARS + ' ký tự tối thiểu.', 'warning');
        return;
      }
      formError = '';
      const sub = subFor(ex.id);
      const isReturned = sub && sub.status === 'returned';
      const ok = await ui.confirmDialog({
        title: isReturned ? 'Nộp lại bài làm?' : 'Nộp bài làm?',
        tone: 'info', iconName: 'send', confirmText: isReturned ? 'Nộp lại bài' : 'Nộp bài', cancelText: 'Xem lại bài',
        message: isReturned
          ? 'Bài làm chỉnh sửa sẽ được gửi lại cho giảng viên chấm. Sau khi nộp, bạn không thể tiếp tục chỉnh sửa.'
          : 'Sau khi nộp, bài làm sẽ được khóa và chuyển cho giảng viên chấm điểm. Bạn không thể chỉnh sửa hay nộp lại.',
        details: '<div class="text-sm text-muted" style="line-height:1.65">' + ic('info') + ' Nội dung: ' + content.length + ' ký tự · Hạn nộp: ' + esc(ui.fmtDateTime(ex.dueDate)) + (ex.allowLate ? ' · Cho phép nộp muộn' : '') + '</div>'
      });
      if (!ok) return;
      busy = true;
      const btn = document.getElementById('submitBtn');
      if (btn) { btn.disabled = true; btn.classList.add('is-loading'); btn.innerHTML = ic('refresh') + 'Đang nộp bài…'; }
      try {
        const saved = await api.submissions.submit({ exerciseId: ex.id, studentId: user.id, content });
        upsertSub(saved);
        busy = false;
        ui.toast('Đã nộp bài thành công. Bài làm đang chờ giảng viên chấm điểm.', 'success');
        render();
      } catch (err) {
        busy = false;
        formError = (err && err.message) || 'Không thể nộp bài. Vui lòng thử lại.';
        renderDetailOnly();
        const ta = document.getElementById('exContent');
        if (ta) { ta.value = content; updateCharUI(); ta.focus(); }
        ui.toast(formError, 'error');
      }
    }

    async function handleDeleteDraft() {
      if (busy) return;
      const ex = findEx(selectedId);
      const sub = ex ? subFor(ex.id) : null;
      if (!ex || !sub) return;
      const ok = await ui.confirmDialog({
        title: 'Xóa bài nháp?', tone: 'danger', confirmText: 'Xóa bài nháp', cancelText: 'Giữ lại',
        message: 'Toàn bộ nội dung bản nháp của bài “' + ex.title + '” sẽ bị xóa vĩnh viễn và không thể khôi phục.'
      });
      if (!ok) return;
      busy = true;
      setBusy(true);
      try {
        await api.submissions.deleteDraft(sub.id, user.id);
        subs = subs.filter((s) => s.id !== sub.id);
        savedContent = '';
        formError = '';
        busy = false;
        ui.toast('Đã xóa bài nháp.', 'info');
        render();
      } catch (err) {
        busy = false;
        setBusy(false);
        ui.toast((err && err.message) || 'Không thể xóa bài nháp.', 'error');
      }
    }

    function bindDetail(ex) {
      const st = computeState(ex);
      if (!st.editable) return;
      const ta = document.getElementById('exContent');
      if (ta) {
        savedContent = ta.value;
        ta.addEventListener('input', () => { formError = ''; updateCharUI(); });
      }
      const save = document.getElementById('saveDraftBtn');
      if (save) save.addEventListener('click', handleSaveDraft);
      const submit = document.getElementById('submitBtn');
      if (submit) submit.addEventListener('click', handleSubmit);
      const del = document.getElementById('deleteDraftBtn');
      if (del) del.addEventListener('click', handleDeleteDraft);
    }

    function isDirty() {
      const ex = findEx(selectedId);
      if (!ex) return false;
      const st = computeState(ex);
      if (!st.editable) return false;
      const ta = document.getElementById('exContent');
      if (!ta) return false;
      return ta.value !== savedContent;
    }

    function selectExercise(id) {
      selectedId = id;
      formError = '';
      savedContent = '';
      try { history.replaceState(null, '', 'student-exercise.html?exercise=' + id); } catch (err) { /* ignore */ }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function onRootClick(e) {
      const btn = e.target.closest('[data-pick-ex]');
      if (!btn) return;
      const id = Number(btn.dataset.pickEx);
      if (id === selectedId) return;
      if (isDirty()) {
        const ok = await ui.confirmDialog({
          title: 'Thay đổi chưa lưu', tone: 'warning', iconName: 'warning', confirmText: 'Bỏ thay đổi & chuyển bài', cancelText: 'Ở lại bài này',
          message: 'Bạn có nội dung đang viết dở chưa lưu nháp cho bài hiện tại. Nếu chuyển sang bài khác, phần chưa lưu sẽ bị mất.'
        });
        if (!ok) return;
      }
      selectExercise(id);
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải danh sách bài tập…', true);
      try {
        const [exs, cs, ts, ss] = await Promise.all([
          api.exercises.list({ statuses: ['published', 'closed'] }),
          api.cases.list().catch(() => []),
          api.topics.list().catch(() => []),
          api.submissions.list({ studentId: user.id })
        ]);
        exercises = exs;
        cases = cs;
        topics = ts;
        subs = ss;
        const param = Number(ui.param('exercise'));
        if (findEx(param)) selectedId = param;
        else {
          const priority = exercises.find((ex) => { const s = subFor(ex.id); return s && (s.status === 'draft' || s.status === 'returned') && computeState(ex).editable; }) || exercises.find((ex) => computeState(ex).editable) || exercises[0];
          selectedId = priority ? priority.id : null;
        }
        render();
        if (!root.dataset.exBound) { root.dataset.exBound = '1'; root.addEventListener('click', onRootClick); }
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải danh sách bài tập.', 'exRetry');
        const retry = document.getElementById('exRetry');
        if (retry) retry.addEventListener('click', init);
      }
    }
    await init();
  });
})();
