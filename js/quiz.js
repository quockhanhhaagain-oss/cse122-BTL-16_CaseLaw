/* CaseLaw — Trắc nghiệm tình huống có giải thích tức thời (sinh viên) */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;
  const esc = ui.esc;
  const ic = ui.icon;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function difficultyTone(d) {
    if (d === 'Cơ bản') return 'tag-green';
    if (d === 'Trung bình') return 'tag-amber';
    return 'tag-red';
  }
  function fmtClock(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function nowIso() { return new Date().toISOString(); }

  CL.registerPage('student-quiz', async function (ctx) {
    const { root, user, api } = ctx;
    let quizzes = [];
    let topics = [];
    let rules = [];
    const topicMap = new Map();
    const ruleMap = new Map();
    let attempts = [];
    let view = 'list';
    let currentQuiz = null;
    let currentResult = null;
    let fromHistory = false;
    let play = null;
    let timerId = null;
    let submitting = false;
    let requestSeq = 0;

    function quizById(id) { return quizzes.find((q) => q.id === Number(id)) || null; }
    function topicTitle(id) { const t = topicMap.get(Number(id)); return t ? t.title : 'Kiến thức chung'; }
    function ruleText(ruleId) {
      const r = ruleMap.get(Number(ruleId));
      if (!r) return 'Kiến thức tổng hợp';
      return r.article + ' — ' + r.title + ' (' + r.document + ')';
    }
    function attemptsFor(quizId) { return attempts.filter((a) => a.quizId === Number(quizId)); }
    function bestOf(quizId) {
      return attemptsFor(quizId).reduce((best, a) => (!best || a.score > best.score ? a : best), null);
    }
    function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

    function startTimer() {
      stopTimer();
      if (!play) return;
      paintTimer();
      timerId = setInterval(() => {
        if (!play || view !== 'play') { stopTimer(); return; }
        paintTimer();
        if (Date.now() >= play.endsAt && !submitting) {
          stopTimer();
          submitQuiz(true);
        }
      }, 250);
    }

    function paintTimer() {
      const el = document.getElementById('quizTimer');
      if (!el || !play) return;
      const remain = Math.max(0, play.endsAt - Date.now());
      el.classList.toggle('low', remain <= 30000);
      el.innerHTML = ic('clock') + '<span aria-live="off">' + fmtClock(remain) + '</span>';
      el.setAttribute('aria-label', 'Thời gian còn lại ' + Math.floor(remain / 60000) + ' phút ' + Math.floor((remain % 60000) / 1000) + ' giây');
    }

    function startPlay(quiz) {
      if (!quiz) return;
      stopTimer();
      requestSeq += 1;
      currentQuiz = quiz;
      currentResult = null;
      fromHistory = false;
      submitting = false;
      view = 'play';
      const minutes = Math.max(1, Number(quiz.estimatedMinutes) || 5);
      play = {
        index: 0,
        answers: quiz.questions.map(() => -1),
        locked: quiz.questions.map(() => false),
        startedAt: nowIso(),
        endsAt: Date.now() + minutes * 60000
      };
      try { history.replaceState(null, '', 'student-quiz.html?quiz=' + quiz.id); } catch (err) { /* ignore */ }
      render();
      startTimer();
      window.scrollTo(0, 0);
    }

    function backToList() {
      stopTimer();
      view = 'list';
      play = null;
      currentQuiz = null;
      currentResult = null;
      submitting = false;
      requestSeq += 1;
      try { history.replaceState(null, '', 'student-quiz.html'); } catch (err) { /* ignore */ }
      render();
      window.scrollTo(0, 0);
    }

    function openResult(quiz, attempt, reviewing) {
      stopTimer();
      requestSeq += 1;
      currentQuiz = quiz;
      currentResult = attempt;
      fromHistory = !!reviewing;
      play = null;
      view = 'result';
      try { history.replaceState(null, '', 'student-quiz.html?quiz=' + quiz.id + '&attempt=' + attempt.id); } catch (err) { /* ignore */ }
      render();
      window.scrollTo(0, 0);
    }

    /* ------------------------------ LIST VIEW ------------------------------ */
    function quizCardHTML(q, idx) {
      const list = attemptsFor(q.id);
      const best = bestOf(q.id);
      const icons = ['scale', 'contract', 'book', 'shield'];
      const passed = best && best.passed;
      let bestHTML;
      if (!best) {
        bestHTML = '<div class="quiz-best">' + ic('target') + '<span>Chưa có lượt làm nào — sẵn sàng thử sức!</span></div>';
      } else {
        bestHTML = '<div class="quiz-best">' + ic('award') + '<span>Điểm cao nhất: <strong>' + ui.fmtScore(best.score) + '/10</strong></span><span class="push-right badge ' + (passed ? 'badge-green' : 'badge-amber') + '">' + (passed ? 'Đã đạt' : 'Chưa đạt') + '</span></div>';
      }
      return '<article class="quiz-card">' +
        '<div class="quiz-card-top"><span class="card-icon ' + (idx % 3 === 1 ? 'gold' : idx % 3 === 2 ? 'green' : '') + '">' + ic(icons[idx % icons.length]) + '</span>' +
          '<div class="pill-row"><span class="tag ' + difficultyTone(q.difficulty) + '">' + esc(q.difficulty || 'Cơ bản') + '</span><span class="tag">' + ic('clock') + minutesOf(q) + ' phút</span></div></div>' +
        '<h3>' + esc(q.title) + '</h3>' +
        '<p>' + esc(q.description || 'Bộ câu hỏi tình huống giúp bạn kiểm tra và củng cố kiến thức pháp lý.') + '</p>' +
        '<div class="meta-row"><span>' + ic('book') + esc(topicTitle(q.topicId)) + '</span><span>' + ic('quiz') + q.questions.length + ' câu hỏi</span><span>' + ic('refresh') + list.length + ' lượt làm</span></div>' +
        bestHTML +
        '<div class="row" style="margin-top:2px"><button type="button" class="btn btn-primary" data-start-quiz="' + q.id + '">' + ic('play') + (list.length ? 'Làm lại bộ đề' : 'Bắt đầu làm bài') + '</button>' +
          (list.length ? '<button type="button" class="btn btn-outline btn-sm" data-review-latest="' + q.id + '">' + ic('eye') + 'Xem lại lượt gần nhất</button>' : '') +
        '</div>' +
      '</article>';
    }
    function minutesOf(q) { return Math.max(1, Number(q.estimatedMinutes) || 5); }

    function historyHTML() {
      const rows = attempts
        .map((a) => ({ attempt: a, quiz: quizById(a.quizId) }))
        .filter((x) => x.quiz)
        .sort((a, b) => new Date(b.attempt.completedAt) - new Date(a.attempt.completedAt));
      if (!rows.length) return ui.emptyState({ iconName: 'award', title: 'Chưa có lịch sử làm bài', text: 'Hoàn thành một bộ trắc nghiệm để lưu kết quả và xem lại phần giải thích từng câu.' });
      return '<div class="table-wrap"><table class="table analysis-table"><thead><tr><th>#</th><th>Bộ trắc nghiệm</th><th>Điểm</th><th>Kết quả</th><th>Kết quả đạt</th><th>Thời điểm nộp</th><th class="right">Thao tác</th></tr></thead><tbody>' +
        rows.map((x, i) => {
          const a = x.attempt;
          return '<tr>' +
            '<td>' + (i + 1) + '</td>' +
            '<td><div class="cell-title">' + esc(x.quiz.title) + '</div><div class="cell-sub">' + esc(topicTitle(x.quiz.topicId)) + '</div></td>' +
            '<td><strong>' + ui.fmtScore(a.score) + '</strong><span class="text-muted">/10</span></td>' +
            '<td>' + a.correct + '/' + a.total + ' câu đúng</td>' +
            '<td><span class="badge ' + (a.passed ? 'badge-green' : 'badge-red') + '">' + (a.passed ? 'Đạt' : 'Chưa đạt') + '</span></td>' +
            '<td><div class="cell-title">' + esc(ui.fmtDateTime(a.completedAt)) + '</div><div class="cell-sub">' + esc(ui.fmtRelative(a.completedAt)) + '</div></td>' +
            '<td class="right"><div class="cell-actions"><button type="button" class="btn btn-outline btn-sm" data-review-attempt="' + a.id + '">' + ic('eye') + 'Xem lại</button></div></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
    }

    function listViewHTML() {
      const totalAttempts = attempts.length;
      const passedCount = attempts.filter((a) => a.passed).length;
      const avg = totalAttempts ? attempts.reduce((s, a) => s + a.score, 0) / totalAttempts : 0;
      return '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan · Phương pháp 3/4</span><h1>Trắc nghiệm tình huống</h1><p>Mỗi câu hỏi là một tình huống pháp lý thực tế. Chọn đáp án để nhận <strong>giải thích và căn cứ pháp lý ngay lập tức</strong>, sau đó đối chiếu kết quả và làm lại để ghi nhớ sâu hơn.</p></div>' +
        '<div class="page-head-actions"><span class="tag tag-gold">' + ic('flag') + 'Điểm đạt: ' + esc(String(ctx.settings.passScore)) + '/10</span><a class="btn btn-outline btn-sm" href="student-contract-case.html">' + ic('contract') + 'Phân tích hợp đồng</a></div></div>' +
        '<div class="grid grid-4 mb-20">' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Bộ đề đang mở</span><span class="card-icon sm">' + ic('quiz') + '</span></div><div class="stat-value">' + quizzes.length + '</div><div class="stat-meta">' + quizzes.reduce((s, q) => s + q.questions.length, 0) + ' câu hỏi tình huống</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Tổng lượt làm</span><span class="card-icon sm gold">' + ic('refresh') + '</span></div><div class="stat-value">' + totalAttempts + '</div><div class="stat-meta">Đã lưu vào hồ sơ học tập</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Lượt đạt yêu cầu</span><span class="card-icon sm green">' + ic('checkCircle') + '</span></div><div class="stat-value">' + passedCount + '</div><div class="stat-meta">' + (totalAttempts ? Math.round(passedCount * 100 / totalAttempts) + '% tổng lượt làm' : 'Chưa có dữ liệu') + '</div></div>' +
          '<div class="stat-card compact"><div class="stat-top"><span class="stat-label">Điểm trung bình</span><span class="card-icon sm blue">' + ic('barChart') + '</span></div><div class="stat-value">' + (totalAttempts ? ui.fmtScore(avg) : '—') + '<small>/10</small></div><div class="stat-meta">Tính trên toàn bộ lượt làm</div></div>' +
        '</div>' +
        (quizzes.length
          ? '<div class="section-head"><div><h2>' + ic('quiz') + 'Chọn bộ đề để luyện tập</h2><p>Mỗi lượt làm có đồng hồ đếm ngược theo thời gian ước tính; hết giờ hệ thống tự động nộp bài.</p></div></div>' +
            '<div class="quiz-grid mb-24">' + quizzes.map(quizCardHTML).join('') + '</div>'
          : ui.emptyState({ iconName: 'quiz', title: 'Chưa có bộ trắc nghiệm nào được xuất bản', text: 'Giảng viên chưa phát hành bộ câu hỏi trắc nghiệm. Vui lòng quay lại sau.' })) +
        '<div class="section-head mt-24"><div><h2>' + ic('list') + 'Lịch sử làm bài của bạn</h2><p>Mở lại bất kỳ lượt làm nào để xem đáp án đúng, câu bạn chọn và giải thích chi tiết.</p></div></div>' +
        historyHTML();
    }

    /* ------------------------------ PLAY VIEW ------------------------------ */
    function playViewHTML() {
      const q = currentQuiz;
      const total = q.questions.length;
      const i = play.index;
      const item = q.questions[i];
      const locked = !!play.locked[i];
      const selected = play.answers[i];
      const correctIdx = item.correctIndex;
      const isCorrect = locked && selected === correctIdx;
      const correctSoFar = play.answers.reduce((sum, ans, idx) => sum + (play.locked[idx] && ans === q.questions[idx].correctIndex ? 1 : 0), 0);
      const answeredCount = play.locked.filter(Boolean).length;
      const progressPct = Math.round(answeredCount * 100 / total);
      const remain = Math.max(0, play.endsAt - Date.now());

      const opts = item.options.map((opt, idx) => {
        let cls = '';
        let ico = '';
        if (locked) {
          if (idx === correctIdx) { cls = 'is-correct'; ico = ic('checkCircle'); }
          else if (idx === selected) { cls = 'is-wrong'; ico = ic('close'); }
          else cls = 'dim';
        } else if (idx === selected) cls = 'is-selected';
        return '<button type="button" class="quiz-opt ' + cls + '" data-quiz-opt="' + idx + '"' + (locked ? ' disabled' : '') + ' aria-pressed="' + (locked && idx === selected) + '">' +
          '<span class="quiz-opt-key">' + LETTERS[idx] + '</span><span class="flex-grow">' + esc(opt) + '</span>' + (ico ? '<span>' + ico + '</span>' : '') + '</button>';
      }).join('');

      let feedback = '';
      if (locked) {
        const selectedText = selected >= 0 ? LETTERS[selected] + '. ' + item.options[selected] : 'Chưa trả lời';
        feedback = '<div class="quiz-feedback ' + (isCorrect ? 'good' : 'bad') + '" role="status" aria-live="polite">' +
          '<div class="quiz-feedback-head">' + ic(isCorrect ? 'checkCircle' : 'alert') + (isCorrect ? 'Chính xác! Bạn đã chọn đúng.' : (selected < 0 ? 'Hết giờ — câu này chưa được trả lời.' : 'Chưa chính xác. Đáp án đúng là ' + LETTERS[correctIdx] + '.')) + '</div>' +
          '<p><strong>Giải thích:</strong> ' + esc(item.explanation || 'Đáp án đúng được xác định theo quy định pháp luật hiện hành.') + '</p>' +
          '<span class="qf-rule">' + ic('scale') + 'Căn cứ: ' + esc(ruleText(item.ruleId)) + '</span>' +
        '</div>';
      }

      const dots = q.questions.map((qq, idx) => {
        let bg = 'var(--surface-3)';
        let color = 'var(--muted)';
        let border = '1px solid var(--line)';
        if (play.locked[idx]) {
          const ok = play.answers[idx] === qq.correctIndex;
          bg = ok ? 'var(--green-soft)' : 'var(--red-soft)';
          color = ok ? 'var(--green)' : 'var(--red)';
          border = '1px solid transparent';
        }
        if (idx === i) { border = '2px solid var(--brand)'; color = 'var(--ink)'; }
        return '<span class="qri-num" style="background:' + bg + ';color:' + color + ';border:' + border + ';margin:0" title="Câu ' + (idx + 1) + '">' + (play.locked[idx] ? (play.answers[idx] === qq.correctIndex ? '✓' : '✕') : (idx + 1)) + '</span>';
      }).join('');

      return '<div class="quiz-play">' +
        '<div class="quiz-play-top">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="quizBackBtn">' + ic('arrowLeft') + 'Danh sách bộ đề</button>' +
          '<div class="row"><span class="text-xs text-muted">' + ic('quiz') + ' ' + esc(currentQuiz.title) + '</span><span class="quiz-timer" id="quizTimer">' + ic('clock') + fmtClock(remain) + '</span></div>' +
        '</div>' +
        '<div class="quiz-card-play">' +
          '<div class="quiz-q-meta"><span class="quiz-q-num">Câu hỏi ' + (i + 1) + ' / ' + total + '</span><div class="pill-row"><span class="tag ' + difficultyTone(q.difficulty) + '">' + esc(q.difficulty || 'Cơ bản') + '</span><span class="tag">' + ic('checkCircle') + correctSoFar + ' câu đúng</span></div></div>' +
          '<div class="progress mb-16" role="progressbar" aria-label="Tiến độ làm bài" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progressPct + '"><div class="progress-bar progress-gold" style="width:' + progressPct + '%"></div></div>' +
          '<div role="group" aria-label="Tiến độ từng câu" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">' + dots + '</div>' +
          '<div class="quiz-scenario"><strong>' + ic('briefcase') + ' Tình huống:</strong> ' + esc(item.scenario) + '</div>' +
          '<h2 class="quiz-q-text">' + esc(item.question) + '</h2>' +
          '<div class="quiz-opts" role="group" aria-label="Các phương án trả lời">' + opts + '</div>' +
          feedback +
          '<div class="quiz-play-foot">' +
            '<span class="text-xs text-muted">' + (locked ? (isCorrect ? 'Hãy đọc kỹ căn cứ pháp lý rồi tiếp tục.' : 'Ghi nhớ giải thích để không lặp lại ở câu tiếp theo.') : 'Chọn một đáp án để xem giải thích ngay.') + '</span>' +
            (locked ? '<button type="button" class="btn btn-primary" id="quizNextBtn">' + (i === total - 1 ? ic('send') + 'Nộp bài & xem kết quả' : 'Câu tiếp theo' + ic('arrowRight')) + '</button>' : '') +
          '</div>' +
        '</div>' +
        '<p class="text-xs text-muted text-center mt-12">' + ic('info') + ' Hệ thống ghi nhận câu trả lời ngay khi bạn chọn. Hết giờ làm bài sẽ tự động nộp.</p>' +
      '</div>';
    }

    /* ------------------------------ RESULT VIEW ------------------------------ */
    function resultViewHTML() {
      const q = currentQuiz;
      const a = currentResult;
      const total = q.questions.length;
      const passed = !!a.passed;
      const threshold = ui.fmtScore(a.passScore ?? 5);
      const best = bestOf(q.id);
      const durationMs = Math.max(0, new Date(a.completedAt).getTime() - new Date(a.startedAt || a.completedAt).getTime());
      const durationMin = Math.floor(durationMs / 60000);
      const durationSec = Math.floor((durationMs % 60000) / 1000);
      const titleText = passed ? (a.score >= 9 ? 'Xuất sắc! Kiến thức rất vững vàng' : 'Chúc mừng — bạn đã đạt yêu cầu!') : 'Chưa đạt yêu cầu — xem lại giải thích để tiến bộ';
      const review = q.questions.map((item, idx) => {
        const ans = (a.answers || [])[idx] || { selectedIndex: -1, correct: false };
        const sel = ans.selectedIndex;
        const blank = !Number.isInteger(sel) || sel < 0 || sel >= item.options.length;
        const isCorrect = !blank && !!ans.correct;
        const selText = blank ? 'Không trả lời (hết giờ hoặc bỏ trống)' : LETTERS[sel] + '. ' + item.options[sel];
        const badge = blank ? ui.badge('Bỏ trống', 'amber') : isCorrect ? ui.badge('Đúng', 'green') : ui.badge('Sai', 'red');
        return '<article class="quiz-review-item" data-correct="' + isCorrect + '">' +
          '<div class="quiz-review-item-head"><div><strong><span class="qri-num">' + (idx + 1) + '</span>' + esc(item.question) + '</strong><div class="text-xs text-muted" style="margin-top:4px;line-height:1.6">' + esc(item.scenario) + '</div></div>' + badge + '</div>' +
          '<div class="quiz-review-ans' + (isCorrect ? '' : ' wrong') + '"><strong>Bạn chọn:</strong> <b>' + esc(selText) + '</b></div>' +
          (isCorrect ? '' : '<div class="quiz-review-ans"><strong>Đáp án đúng:</strong> <b>' + LETTERS[item.correctIndex] + '. ' + esc(item.options[item.correctIndex]) + '</b></div>') +
          '<div class="quiz-review-expl"><strong>Giải thích:</strong> ' + esc(item.explanation || '') + '<br><span class="tag tag-gold" style="margin-top:6px">' + ic('scale') + esc(ruleText(item.ruleId)) + '</span></div>' +
        '</article>';
      }).join('');
      return '<div class="quiz-play">' +
        '<div class="quiz-play-top"><button type="button" class="btn btn-ghost btn-sm" id="resultBackBtn">' + ic('arrowLeft') + 'Danh sách bộ đề</button><div class="row"><span class="tag tag-blue">' + ic('quiz') + esc(q.title) + '</span>' + (fromHistory ? '<span class="tag">' + ic('clock') + 'Lượt làm cũ</span>' : '') + '</div></div>' +
        '<div class="quiz-result-hero">' +
          '<span class="badge ' + (passed ? 'badge-green' : 'badge-red') + ' badge-lg">' + ic(passed ? 'checkCircle' : 'alert') + (passed ? 'Đạt yêu cầu · từ ' : 'Chưa đạt yêu cầu · cần từ ') + threshold + ' điểm</span>' +
          '<div class="quiz-score-big"><strong>' + ui.fmtScore(a.score) + '</strong><span>/ 10 điểm · ' + a.correct + '/' + a.total + ' câu đúng</span></div>' +
          '<h2>' + esc(titleText) + '</h2>' +
          '<p>Bạn đã hoàn thành bộ đề “' + esc(q.title) + '”' + (a.completedAt ? ' lúc ' + ui.fmtDateTime(a.completedAt) : '') + '. Hãy xem lại từng câu để hiểu rõ căn cứ pháp lý.' + (best && best.id !== a.id ? ' Điểm cao nhất của bạn cho bộ đề này là ' + ui.fmtScore(best.score) + '/10.' : '') + '</p>' +
          '<div class="quiz-result-stats">' +
            '<div><strong>' + a.correct + '/' + a.total + '</strong>Số câu đúng</div>' +
            '<div><strong>' + Math.round(a.correct * 100 / total) + '%</strong>Tỷ lệ chính xác</div>' +
            '<div><strong>' + durationMin + 'p ' + String(durationSec).padStart(2, '0') + 's</strong>Thời gian làm</div>' +
            '<div><strong>' + attemptsFor(q.id).length + '</strong>Tổng lượt làm</div>' +
          '</div>' +
          '<div class="quiz-result-actions">' +
            '<button type="button" class="btn btn-primary" id="resultRetakeBtn">' + ic('refresh') + 'Làm lại bộ đề</button>' +
            '<button type="button" class="btn btn-outline" id="resultListBtn">' + ic('list') + 'Về danh sách bộ đề</button>' +
            '<a class="btn btn-outline" href="student-exercise.html">' + ic('exercise') + 'Luyện bài tập tình huống</a>' +
          '</div>' +
          '<section class="quiz-review"><h3 class="quiz-review-title">' + ic('list') + 'Xem lại chi tiết ' + total + ' câu hỏi</h3>' +
            '<div id="quizReviewItems">' + review + '</div></section>' +
        '</div>' +
      '</div>';
    }

    async function submitQuiz(auto) {
      if (submitting || !currentQuiz || !play) return;
      submitting = true;
      stopTimer();
      const seq = requestSeq;
      const btn = document.getElementById('quizNextBtn');
      if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
      try {
        const attempt = await api.quizzes.submit(currentQuiz.id, user.id, play.answers.slice(), play.startedAt);
        if (seq !== requestSeq) return;
        attempts = await api.quizzes.attempts({ studentId: user.id });
        submitting = false;
        const quizRef = currentQuiz;
        play = null;
        currentResult = attempt;
        fromHistory = false;
        view = 'result';
        currentQuiz = quizRef;
        try { history.replaceState(null, '', 'student-quiz.html?quiz=' + quizRef.id + '&attempt=' + attempt.id); } catch (err) { /* ignore */ }
        render();
        window.scrollTo(0, 0);
        ui.toast(auto ? 'Hết giờ làm bài — hệ thống đã tự động nộp bài của bạn.' : 'Đã nộp bài. Điểm của bạn: ' + ui.fmtScore(attempt.score) + '/10.', auto ? 'warning' : (attempt.passed ? 'success' : 'info'));
      } catch (err) {
        if (seq !== requestSeq) return;
        submitting = false;
        ui.toast((err && err.message) || 'Không thể nộp bài trắc nghiệm. Vui lòng thử lại.', 'error');
        if (view === 'play' && play) {
          if (auto) play.endsAt = Date.now() + 30000;
          const b = document.getElementById('quizNextBtn');
          if (b) { b.disabled = false; b.classList.remove('is-loading'); }
          startTimer();
        }
      }
    }

    /* ------------------------------ RENDER & EVENTS ------------------------------ */
    function bindListView() {
      root.querySelectorAll('[data-start-quiz]').forEach((btn) => btn.addEventListener('click', () => {
        const quiz = quizById(btn.dataset.startQuiz);
        if (quiz) startPlay(quiz);
      }));
      root.querySelectorAll('[data-review-latest]').forEach((btn) => btn.addEventListener('click', () => {
        const quiz = quizById(btn.dataset.reviewLatest);
        if (!quiz) return;
        const list = attemptsFor(quiz.id);
        if (list.length) openResult(quiz, list[0], true);
      }));
      root.querySelectorAll('[data-review-attempt]').forEach((btn) => btn.addEventListener('click', () => {
        const a = attempts.find((x) => x.id === Number(btn.dataset.reviewAttempt));
        const quiz = a ? quizById(a.quizId) : null;
        if (a && quiz) openResult(quiz, a, true);
      }));
    }

    function bindPlayView() {
      const back = document.getElementById('quizBackBtn');
      if (back) back.addEventListener('click', backToList);
      root.querySelectorAll('[data-quiz-opt]').forEach((btn) => btn.addEventListener('click', () => {
        if (!play || submitting) return;
        const idx = Number(btn.dataset.quizOpt);
        const i = play.index;
        if (play.locked[i]) return;
        const item = currentQuiz.questions[i];
        if (!Number.isInteger(idx) || !item || !item.options[idx]) return;
        play.answers[i] = idx;
        play.locked[i] = true;
        render();
        const fb = root.querySelector('.quiz-feedback');
        if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }));
      const next = document.getElementById('quizNextBtn');
      if (next) next.addEventListener('click', () => {
        if (!play || submitting) return;
        if (!play.locked[play.index]) return;
        if (play.index < currentQuiz.questions.length - 1) {
          play.index += 1;
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          submitQuiz(false);
        }
      });
    }

    function bindResultView() {
      const list = root.querySelector('#quizReviewItems');
      list.before(document.getElementById('quizReviewControls').content.cloneNode(true));
      const filters = root.querySelectorAll('[data-review-filter]');
      const items = list.querySelectorAll('.quiz-review-item');
      function filterReview(mode) {
        let shown = 0;
        items.forEach((item) => {
          item.hidden = mode === 'missed' && item.dataset.correct === 'true';
          if (!item.hidden) shown++;
        });
        filters.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.reviewFilter === mode)));
        root.querySelector('#quizReviewCount').textContent = 'Hiển thị ' + shown + '/' + items.length + ' câu';
        root.querySelector('.quiz-review-empty').hidden = shown !== 0;
      }
      filters.forEach((btn) => btn.addEventListener('click', () => filterReview(btn.dataset.reviewFilter)));
      filterReview('all');

      const back1 = document.getElementById('resultBackBtn');
      const back2 = document.getElementById('resultListBtn');
      if (back1) back1.addEventListener('click', backToList);
      if (back2) back2.addEventListener('click', backToList);
      const retake = document.getElementById('resultRetakeBtn');
      if (retake) retake.addEventListener('click', () => {
        const quiz = currentQuiz ? quizById(currentQuiz.id) || currentQuiz : null;
        if (quiz) startPlay(quiz);
      });
    }

    function render() {
      if (view === 'play' && currentQuiz && play) {
        root.innerHTML = playViewHTML();
        bindPlayView();
        paintTimer();
        return;
      }
      if (view === 'result' && currentQuiz && currentResult) {
        root.innerHTML = resultViewHTML();
        bindResultView();
        return;
      }
      if (!quizzes.length) {
        root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan · Phương pháp 3/4</span><h1>Trắc nghiệm tình huống</h1></div></div>' +
          ui.emptyState({ iconName: 'quiz', title: 'Chưa có bộ trắc nghiệm nào được xuất bản', text: 'Giảng viên chưa phát hành bộ câu hỏi trắc nghiệm. Vui lòng quay lại sau.' });
        return;
      }
      root.innerHTML = listViewHTML();
      bindListView();
    }

    async function init() {
      root.innerHTML = ui.loadingState('Đang tải bộ câu hỏi trắc nghiệm…');
      try {
        const [qs, ts, rs, ats] = await Promise.all([
          api.quizzes.list(),
          api.topics.list().catch(() => []),
          api.rules.list().catch(() => []),
          api.quizzes.attempts({ studentId: user.id })
        ]);
        quizzes = qs;
        topics = ts;
        rules = rs;
        attempts = ats;
        topics.forEach((t) => topicMap.set(t.id, t));
        rules.forEach((r) => ruleMap.set(r.id, r));
        const quizParam = quizById(ui.param('quiz'));
        const attemptParam = Number(ui.param('attempt'));
        if (quizParam) {
          const wanted = attemptParam ? attempts.find((a) => a.id === attemptParam && a.quizId === quizParam.id) : null;
          if (wanted) {
            currentQuiz = quizParam;
            currentResult = wanted;
            fromHistory = true;
            view = 'result';
            render();
            return;
          }
          startPlay(quizParam);
          return;
        }
        render();
      } catch (err) {
        root.innerHTML = ui.errorState((err && err.message) || 'Không thể tải dữ liệu trắc nghiệm.', 'quizRetryBtn');
        const retry = document.getElementById('quizRetryBtn');
        if (retry) retry.addEventListener('click', init);
      }
    }

    await init();
  });
})();
