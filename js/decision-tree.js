/* CaseLaw — Cây quyết định pháp lý tương tác (giảng viên dẫn dắt từng bước) */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;

  function findNode(tree, id) { return tree.nodes.find((n) => n.id === id) || null; }
  function nextNodeType(tree, id) { const n = findNode(tree, id); return n ? n.type : 'result'; }

  function createTreePlayer(tree, opts) {
    const o = Object.assign({ user: null, onUpdate: null, onSaved: null }, opts || {});
    let el = null;
    let state = null;

    function reset(attempt) {
      state = { nodeId: tree.startNodeId, locked: false, selectedIndex: null, history: [], saved: {}, lastResult: null };
      // Mở lại đúng nút kết luận đã lưu, không gọi handleResult lần nữa.
      const result = attempt && findNode(tree, attempt.resultNodeId);
      if (result && result.type === 'result' && result.outcome !== 'retry') {
        state.nodeId = result.id;
        state.lastResult = result;
        state.saved[result.id] = true;
        state.history = (attempt.path || []).map((h) => ({ question: h.q, selected: h.answer, correct: h.correct }));
      } else if (o.onReset) {
        o.onReset();
      }
      render();
      notify();
    }

    function notify() {
      if (typeof o.onUpdate === 'function') o.onUpdate(state, tree);
    }

    function currentResult() {
      const n = findNode(tree, state.nodeId);
      return n && n.type === 'result' ? n : null;
    }

    function optionClass(index, opt, correctIndex) {
      if (!state.locked) return '';
      if (index === correctIndex) return 'is-correct';
      if (index === state.selectedIndex) return 'is-wrong';
      return 'dim';
    }

    function progressDots() {
      const curNode = findNode(tree, state.nodeId);
      const count = Math.max(4, state.history.length + (curNode && curNode.type === 'question' ? 1 : 0));
      let html = '';
      for (let i = 0; i < count; i += 1) {
        const h = state.history[i];
        let cls = '';
        if (h) cls = h.correct ? 'done' : 'retry';
        else if (curNode && curNode.type === 'question' && i === state.history.length) cls = 'now';
        html += '<span class="tree-dot ' + cls + '"></span>';
      }
      return html;
    }

    function questionHTML(node) {
      const fb = state.locked ? (() => {
        const sel = node.options[state.selectedIndex];
        const nextType = nextNodeType(tree, sel.nextId);
        const sameNode = sel.nextId === node.id;
        let btnLabel = 'Xem kết luận';
        let ico = 'arrowRight';
        if (!sel.correct && sameNode) { btnLabel = 'Thử lại câu hỏi'; ico = 'refresh'; }
        else if (!sel.correct && nextType === 'result') { btnLabel = 'Xem kết quả & rút kinh nghiệm'; ico = 'arrowRight'; }
        else if (sel.correct && nextType !== 'result') { btnLabel = 'Tiếp tục câu hỏi tiếp theo'; ico = 'arrowRight'; }
        return '<div class="tree-feedback ' + (sel.correct ? 'good' : 'bad') + '" role="status">' +
          '<div class="feedback-head">' + ui.icon(sel.correct ? 'checkCircle' : 'alert') + (sel.correct ? 'Chính xác!' : 'Chưa chính xác') + '</div>' +
          '<p>' + ui.esc(sel.explanation || '') + '</p>' +
          '<div class="fb-actions"><button type="button" class="btn ' + (sel.correct ? 'btn-primary' : 'btn-outline') + ' btn-sm" data-tree-next>' + ui.icon(ico) + btnLabel + '</button></div>' +
          '</div>';
      })() : '';
      const correctIndex = node.options.findIndex((op) => op.correct);
      return '<div class="tree-body">' +
        '<div class="tree-scenario"><strong>' + ui.icon('briefcase') + 'Tình huống pháp lý</strong>' + ui.esc(tree.scenario) + '</div>' +
        '<div class="tree-question"><span class="tree-qmark">?</span><div><h2>' + ui.esc(node.text) + '</h2>' + (node.article ? '<div class="tree-article"><span class="tag tag-gold">' + ui.icon('scale') + ui.esc(node.article) + '</span></div>' : '') + '</div></div>' +
        (node.hint ? '<div class="tree-hint">' + ui.icon('lightbulb') + '<span><strong>Gợi ý:</strong> ' + ui.esc(node.hint) + '</span></div>' : '') +
        '<div class="tree-options">' + node.options.map((op, i) => {
          const cls = optionClass(i, op, correctIndex);
          const letter = String.fromCharCode(65 + i);
          return '<button type="button" class="tree-option ' + cls + '" data-tree-opt="' + i + '"' + (state.locked ? ' disabled' : '') + '>' +
            '<span class="tree-opt-key">' + letter + '</span><span class="flex-grow">' + ui.esc(op.text) + '</span>' +
            '<span class="opt-check">' + ui.icon(state.locked && i === correctIndex ? 'checkCircle' : 'close') + '</span></button>';
        }).join('') + '</div>' + fb + '</div>';
    }

    function resultHTML(node) {
      const outcome = node.outcome || 'success';
      const iconName = outcome === 'success' ? 'checkCircle' : outcome === 'warn' ? 'warning' : 'refresh';
      const kicker = outcome === 'success' ? 'Kết luận pháp lý' : outcome === 'warn' ? 'Kết luận có điều chỉnh' : 'Cần làm lại';
      const loginNext = 'student-decision-tree.html?tree=' + encodeURIComponent(tree.isPreview ? 'dt-1' : tree.id);
      let actions = '';
      if (outcome === 'retry') {
        actions += '<button type="button" class="btn btn-primary" data-tree-reset>' + ui.icon('refresh') + 'Làm lại cây quyết định</button>';
      } else {
        if (!o.user) {
          actions += '<a class="btn btn-gold" href="login.html?next=' + encodeURIComponent(loginNext) + '">' + ui.icon('logIn') + 'Đăng nhập để luyện cây đầy đủ</a>';
          actions += '<a class="btn btn-outline" href="register.html">Tạo tài khoản sinh viên</a>';
        } else {
          actions += '<a class="btn btn-gold" href="student-exercise.html">' + ui.icon('exercise') + 'Luyện bài tập tình huống</a>';
          actions += '<a class="btn btn-outline" href="student-contract-case.html?case=' + encodeURIComponent(tree.caseId) + '">' + ui.icon('contract') + 'Phân tích hợp đồng chi tiết</a>';
        }
        actions += '<button type="button" class="btn btn-ghost" data-tree-reset>' + ui.icon('refresh') + 'Làm lại</button>';
      }
      return '<div class="tree-body"><div class="tree-result">' +
        '<div class="tree-result-banner ' + outcome + '"><div class="trb-icon">' + ui.icon(iconName) + '</div><div><em>' + kicker + '</em><h2>' + ui.esc(node.title || 'Kết luận') + '</h2><p>' + ui.esc(node.summary || '') + '</p></div></div>' +
        (node.explanation ? '<div class="tree-result-block"><h4>' + ui.icon('scale') + 'Giải thích pháp lý</h4><p>' + ui.esc(node.explanation) + '</p></div>' : '') +
        (node.legalBasis && node.legalBasis.length ? '<div class="tree-result-block"><h4>' + ui.icon('book') + 'Căn cứ pháp lý</h4><div class="legal-basis-list">' + node.legalBasis.map((lb) => '<div class="legal-basis-item"><strong>' + ui.esc(lb.article) + '</strong>' + ui.esc(lb.content) + '</div>').join('') + '</div></div>' : '') +
        (node.remedies && node.remedies.length ? '<div class="tree-result-block"><h4>' + ui.icon('shield') + 'Chế tài / Hướng xử lý</h4><ul class="remedy-list">' + node.remedies.map((r) => '<li>' + ui.icon('checkCircle') + '<span>' + ui.esc(r) + '</span></li>').join('') + '</ul></div>' : '') +
        (node.nextStep ? '<div class="tree-nextstep">' + ui.icon('arrowRight') + '<span><strong>Bước tiếp theo:</strong> ' + ui.esc(node.nextStep) + '</span></div>' : '') +
        '<div class="tree-result-actions">' + actions + '</div>' +
        '</div></div>';
    }

    function render() {
      if (!el) return;
      const node = findNode(tree, state.nodeId);
      if (!node) { el.innerHTML = ui.errorState('Không tìm thấy nút trong cây quyết định.'); return; }
      el.innerHTML = '<div class="tree-stage-head">' +
        '<div class="tree-stage-title">' + ui.icon('tree') + '<div><strong>' + ui.esc(tree.title) + '</strong><span>' + ui.esc((tree.difficulty || 'Cơ bản') + ' · khoảng ' + (tree.estimatedMinutes || 5) + ' phút') + '</span></div></div>' +
        '<div class="tree-progress-dots" aria-hidden="true">' + progressDots() + '</div></div>' +
        (node.type === 'question' ? questionHTML(node) : resultHTML(node));
    }

    function handleClick(e) {
      const optBtn = e.target.closest('[data-tree-opt]');
      if (optBtn && !state.locked) {
        const node = findNode(tree, state.nodeId);
        const idx = Number(optBtn.dataset.treeOpt);
        const opt = node.options[idx];
        if (!opt) return;
        state.selectedIndex = idx;
        state.locked = true;
        state.history.push({ nodeId: node.id, question: node.text, selected: opt.text, correct: !!opt.correct, explanation: opt.explanation || '', nextId: opt.nextId });
        render();
        notify();
        return;
      }
      const nextBtn = e.target.closest('[data-tree-next]');
      if (nextBtn) {
        const node = findNode(tree, state.nodeId);
        const opt = node && node.options[state.selectedIndex];
        if (!opt) return;
        state.nodeId = opt.nextId;
        state.locked = false;
        state.selectedIndex = null;
        render();
        const cur = findNode(tree, state.nodeId);
        if (cur && cur.type === 'result') handleResult(cur);
        notify();
        return;
      }
      if (e.target.closest('[data-tree-reset]')) { reset(); return; }
    }

    async function handleResult(node) {
      state.lastResult = node;
      if (o.user && node && node.outcome !== 'retry' && !state.saved[node.id]) {
        state.saved[node.id] = true;
        try {
          const attempt = await CL.api.trees.saveAttempt(tree.id, o.user.id, {
            outcome: node.outcome || 'success', resultNodeId: node.id, title: node.title || '',
            steps: state.history.length, path: state.history.map((h) => ({ q: h.question, answer: h.selected, correct: h.correct }))
          });
          if (typeof o.onSaved === 'function') o.onSaved(attempt, node);
        } catch (err) {
          state.saved[node.id] = false;
          ui.toast((err && err.message) || 'Không thể lưu kết quả làm bài.', 'error');
        }
      }
    }

    function mount(target, attempt) {
      el = target;
      el.classList.add('tree-stage');
      el.addEventListener('click', handleClick);
      reset(attempt);
      return api;
    }

    const api = { mount, reset, getState: () => state };
    return api;
  }

  CL.createTreePlayer = createTreePlayer;

  /* ------------------------------ Khách: xem trước cây ------------------------------ */
  CL.registerPage('visitor-tree-preview', async function (ctx) {
    const { root, user, ui } = ctx;
    const trees = await ctx.api.trees.list({ onlyPreview: true, publishedOnly: true });
    const tree = trees[0];
    if (!tree) { root.innerHTML = ui.emptyState({ title: 'Chưa có cây quyết định mẫu', text: 'Giảng viên chưa xuất bản cây quyết định dùng để xem trước.' }); return; }

    let player = null;
    function sideHTML(state) {
      const history = (state && state.history) || [];
      return '<div class="tree-side">' +
        '<div class="card card-pad">' +
          '<div class="section-head"><h2>' + ui.icon('lightbulb') + 'Vì sao học bằng cây quyết định?</h2></div>' +
          '<p class="text-sm text-muted" style="line-height:1.75">Thay vì nhớ rời rạc từng điều luật, bạn đi qua từng câu hỏi pháp lý: xác định hành vi → kiểm tra căn cứ miễn trách → chọn chế tài. Mỗi lựa chọn đều có giải thích ngay lập tức.</p>' +
          '<div class="stack-sm mt-16">' +
            '<div class="inline-note blue">' + ui.icon('tree') + '<span><strong>3 bước lập luận:</strong> xác định vi phạm, loại trừ căn cứ miễn trách, xác định chế tài áp dụng.</span></div>' +
            '<div class="inline-note gold">' + ui.icon('sparkles') + '<span><strong>Bản xem trước:</strong> cây mẫu gồm 2 câu hỏi. Khi đăng nhập, bạn có 3 cây quyết định đầy đủ và lưu được kết quả vào hồ sơ.</span></div>' +
          '</div>' +
          '<div class="mt-16"><a class="btn btn-primary btn-block" href="login.html?next=' + encodeURIComponent('student-decision-tree.html?tree=dt-1') + '">' + ui.icon('logIn') + 'Đăng nhập để học đầy đủ</a></div>' +
          '<div class="mt-8"><a class="btn btn-outline btn-block" href="register.html">' + ui.icon('userPlus') + 'Đăng ký tài khoản sinh viên</a></div>' +
        '</div>' +
        '<div class="card card-pad">' +
          '<div class="section-head"><h2>' + ui.icon('clock') + 'Lịch sử làm bài</h2></div>' +
          (history.length ? '<div class="tree-history">' + history.map((h, i) => '<div class="tree-history-item"><span class="th-step">' + (i + 1) + '</span><div class="th-body"><strong>' + ui.esc(ui.truncate(h.question, 80)) + '</strong><span>' + ui.esc(h.selected) + '</span><div><span class="tag ' + (h.correct ? 'tag-green' : 'tag-red') + '">' + (h.correct ? 'Lựa chọn đúng hướng' : 'Cần điều chỉnh') + '</span></div></div></div>').join('') + '</div>' : '<p class="text-sm text-muted">Chọn phương án ở câu hỏi đầu tiên để bắt đầu. Lịch sử các bước sẽ xuất hiện tại đây.</p>') +
        '</div>' +
        '<div class="causal-card dark">' +
          '<div class="causal-head">' + ui.icon('scale') + '<h3>CaseLaw dạy bạn cách nghĩ</h3></div>' +
          '<p style="margin-bottom:0">Không chỉ chọn đáp án đúng — bạn được giải thích vì sao phương án còn lại sai và điều luật nào chi phối kết luận.</p>' +
        '</div>' +
      '</div>';
    }

    function render() {
      root.innerHTML = '<div class="public-main">' +
        '<section style="background:var(--bg-soft);border-bottom:1px solid var(--line);padding:34px 0 30px"><div class="container">' +
          '<a class="link-btn mb-12" href="index.html">' + ui.icon('arrowLeft') + 'Về trang chủ</a>' +
          '<div class="row-between" style="align-items:flex-end">' +
            '<div style="max-width:680px"><span class="eyebrow">Trải nghiệm không cần đăng nhập</span><h1 style="margin:7px 0 8px">Thử tư duy pháp lý qua cây quyết định mẫu</h1><p class="text-muted" style="line-height:1.7">Chọn phương án, đọc giải thích pháp lý ngay lập tức và đi đến kết luận cuối cùng. Đây là bản rút gọn từ cây quyết định đầy đủ trong không gian sinh viên.</p></div>' +
            '<div class="pill-row"><span class="tag tag-gold">' + ui.icon('tree') + 'Cây quyết định tương tác</span><span class="tag tag-blue">' + ui.icon('clock') + 'Khoảng ' + (tree.estimatedMinutes || 3) + ' phút</span></div>' +
          '</div>' +
        '</div></section>' +
        '<section class="container" style="padding-top:24px;padding-bottom:50px">' +
          '<div class="tree-layout"><div id="previewTreeStage"></div><div id="previewTreeSide">' + sideHTML(null) + '</div></div>' +
        '</div>' +
      '</div>';
      player = createTreePlayer(tree, {
        user: user,
        onUpdate(state) {
          const side = document.getElementById('previewTreeSide');
          if (side) side.innerHTML = sideHTML(state);
        }
      });
      player.mount(document.getElementById('previewTreeStage'));
    }
    render();
  });

  /* ------------------------------ Sinh viên: cây quyết định ------------------------------ */
  CL.registerPage('student-decision-tree', async function (ctx) {
    const { root, user, ui } = ctx;
    const all = await ctx.api.trees.list({ includePreview: false });
    function publishedOnly(tree) { return tree.status === 'published'; }
    const trees = all.filter(publishedOnly);
    let attempts = await ctx.api.trees.attempts(user.id);
    let selectedId = ui.param('tree');
    if (!trees.some((t) => t.id === selectedId)) selectedId = trees[0] ? trees[0].id : null;
    let player = null;
    let currentTree = null;

    function treeUrl(id, attemptId) {
      const params = new URLSearchParams({ tree: id });
      if (attemptId) params.set('attempt', attemptId);
      return 'student-decision-tree.html?' + params;
    }

    function updateUrl(attemptId) {
      try { history.replaceState(null, '', treeUrl(selectedId, attemptId)); } catch (err) { /* file:// */ }
    }

    function attemptsHTML() {
      const rows = attempts.slice(0, 6);
      if (!rows.length) return '<p class="text-sm text-muted">Bạn chưa hoàn thành cây quyết định nào. Kết quả làm bài sẽ được lưu tự động khi bạn đi đến kết luận.</p>';
      return '<div class="tree-history">' + rows.map((a) => {
        const t = trees.find((tr) => tr.id === a.treeId);
        const tone = a.outcome === 'success' ? 'badge-green' : a.outcome === 'warn' ? 'badge-amber' : 'badge-slate';
        const label = a.outcome === 'success' ? 'Kết luận đầy đủ' : a.outcome === 'warn' ? 'Cần lưu ý' : 'Đã hoàn thành';
        const node = t && findNode(t, a.resultNodeId);
        const review = node && node.type === 'result' && node.outcome !== 'retry'
          ? '<a class="link-btn mt-8" data-tree-attempt href="' + ui.esc(treeUrl(t.id, a.id)) + '#treeStageMount">Xem lại kết luận ' + ui.icon('arrowRight') + '</a>' : '';
        return '<div class="tree-history-item"><span class="th-step">' + ui.icon('check') + '</span><div class="th-body"><strong>' + ui.esc(a.resultTitle || (t ? t.title : 'Cây quyết định')) + '</strong><span>' + ui.esc((t ? t.title : '') ) + ' · ' + a.steps + ' bước · ' + ui.esc(ui.fmtRelative(a.completedAt)) + '</span><div class="mt-4"><span class="badge ' + tone + '">' + label + '</span></div>' + review + '</div></div>';
      }).join('') + '</div>';
    }

    function sideHTML(state) {
      const history = (state && state.history) || [];
      const attemptsForTree = attempts.filter((a) => a.treeId === selectedId);
      const solved = new Set(attempts.filter((a) => a.outcome === 'success').map((a) => a.treeId)).size;
      return '<div class="tree-side">' +
        '<div class="card card-pad">' +
          '<div class="row-between mb-12"><h2 style="font-family:var(--font-sans);font-size:.96rem;font-weight:700;display:flex;align-items:center;gap:7px">' + ui.icon('list') + 'Tiến trình làm bài</h2>' + (state && findNode(currentTree, state.nodeId) && findNode(currentTree, state.nodeId).type === 'result' ? '<span class="tag tag-green">Đã xem kết luận</span>' : '<span class="tag tag-gold">Đang làm</span>') + '</div>' +
          (history.length ? '<div class="tree-history">' + history.map((h, i) => '<div class="tree-history-item"><span class="th-step">' + (i + 1) + '</span><div class="th-body"><strong>' + ui.esc(ui.truncate(h.question, 86)) + '</strong><span>' + ui.esc(h.selected) + '</span><div><span class="tag ' + (h.correct ? 'tag-green' : 'tag-red') + '">' + (h.correct ? 'Chính xác' : 'Chưa chính xác') + '</span></div></div></div>').join('') + '</div>' : '<p class="text-sm text-muted">Chọn phương án cho câu hỏi đầu tiên. Mỗi bước đi đúng hoặc sai đều được ghi lại kèm giải thích.</p>') +
        '</div>' +
        '<div class="card card-pad">' +
          '<div class="section-head"><h2>' + ui.icon('award') + 'Kết quả đã lưu</h2><span class="tag tag-blue">' + attemptsForTree.length + ' lượt · cây này</span></div>' +
          attemptsHTML() +
        '</div>' +
        '<div class="card card-pad">' +
          '<div class="row" style="gap:10px;align-items:flex-start">' + ui.icon('lightbulb', 'mt-4') + '<div><strong class="text-sm">Mẹo làm bài</strong><p class="text-xs text-muted" style="line-height:1.65;margin-top:3px">Đọc kỹ tình huống trước khi chọn. Khi chọn sai, hãy đọc phần giải thích để nhận ra lỗi lập luận rồi thử lại — hoặc xem kết quả gợi ý để rút kinh nghiệm.</p></div></div>' +
        '</div>' +
        '<div class="causal-card dark">' +
          '<div class="causal-head">' + ui.icon('target') + '<h3>Bạn đã giải quyết ' + solved + '/' + trees.length + ' cây quyết định</h3></div>' +
          '<p style="margin-bottom:12px">Hoàn thành cả 3 cây để nhận diện trọn vẹn các dạng tranh chấp hợp đồng trọng tâm của học phần.</p>' +
          '<a class="btn btn-gold btn-sm" href="student-contract-case.html">' + ui.icon('contract') + 'Luyện phân tích hợp đồng' + ui.icon('arrowRight') + '</a>' +
        '</div>' +
      '</div>';
    }

    function renderSide() {
      const side = document.getElementById('treeSide');
      if (side) side.innerHTML = sideHTML(player ? player.getState() : null);
    }

    function render() {
      if (!trees.length) {
        root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan</span><h1>Cây quyết định pháp lý</h1></div></div>' + ui.emptyState({ iconName: 'tree', title: 'Chưa có cây quyết định nào được xuất bản', text: 'Giảng viên chưa phát hành cây quyết định. Vui lòng quay lại sau.' });
        return;
      }
      currentTree = trees.find((t) => t.id === selectedId) || trees[0];
      selectedId = currentTree.id;
      const doneCount = attempts.filter((a) => a.outcome === 'success').length;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan · Phương pháp 1/4</span><h1>Cây quyết định pháp lý</h1><p>Rèn tư duy lập luận theo từng bước: mỗi lựa chọn đều đi kèm giải thích và căn cứ pháp lý, dẫn bạn đến kết luận cuối cùng.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-blue">' + ui.icon('checkCircle') + doneCount + ' lượt hoàn thành</span><a class="btn btn-outline btn-sm" href="student-quiz.html">' + ui.icon('quiz') + 'Luyện trắc nghiệm</a></div></div>' +
        '<div class="tree-picker-grid mb-16">' + trees.map((t, i) => {
          const best = attempts.find((a) => a.treeId === t.id && a.outcome === 'success');
          const tries = attempts.filter((a) => a.treeId === t.id).length;
          return '<button type="button" class="tree-pick-card' + (t.id === selectedId ? ' is-active' : '') + '" data-pick-tree="' + ui.esc(t.id) + '" aria-pressed="' + (t.id === selectedId ? 'true' : 'false') + '">' +
            '<div class="row-between"><span class="card-icon sm ' + (t.id === selectedId ? '' : 'gold') + '">' + ui.icon(['tree', 'scale', 'shield'][i % 3]) + '</span>' + (best ? '<span class="badge badge-green">' + ui.icon('check') + 'Đã hoàn thành</span>' : tries ? '<span class="badge badge-amber">Đang tìm hiểu</span>' : '<span class="badge badge-slate">Chưa làm</span>') + '</div>' +
            '<h3>' + ui.esc(t.title) + '</h3><p>' + ui.esc(t.description) + '</p>' +
            '<div class="meta-row"><span>' + ui.icon('barChart') + ui.esc(t.difficulty || 'Cơ bản') + '</span><span>' + ui.icon('clock') + (t.estimatedMinutes || 5) + ' phút</span><span>' + ui.icon('layers') + t.nodes.filter((n) => n.type === 'question').length + ' câu hỏi</span></div>' +
          '</button>';
        }).join('') + '</div>' +
        '<div class="tree-intro-banner"><div class="row" style="gap:12px;align-items:flex-start"><span class="card-icon">' + ui.icon('tree') + '</span><div><strong style="font-size:.95rem">' + ui.esc(currentTree.title) + '</strong><p class="text-sm text-muted" style="line-height:1.65;margin-top:3px;max-width:720px">' + ui.esc(currentTree.description) + '</p></div></div><button type="button" class="btn btn-outline btn-sm" id="restartTreeBtn">' + ui.icon('refresh') + 'Làm lại từ đầu</button></div>' +
        '<div class="tree-layout"><div id="treeStageMount"></div><div id="treeSide">' + sideHTML(null) + '</div></div>';

      root.querySelectorAll('[data-pick-tree]').forEach((btn) => btn.addEventListener('click', () => {
        selectedId = btn.dataset.pickTree;
        updateUrl();
        render();
      }));
      const restart = document.getElementById('restartTreeBtn');
      if (restart) restart.addEventListener('click', () => { if (player) { player.reset(); ui.toast('Đã làm mới cây quyết định.', 'info'); } });

      player = createTreePlayer(currentTree, {
        user: user,
        onUpdate() { renderSide(); },
        onReset() { if (ui.param('attempt')) updateUrl(); },
        async onSaved(attempt, node) {
          attempts = await ctx.api.trees.attempts(user.id);
          if (attempt.treeId === selectedId && player.getState().lastResult === node) updateUrl(attempt.id);
          renderSide();
          ui.toast('Đã lưu kết quả cây quyết định vào hồ sơ học tập.', 'success');
        }
      });
      const saved = attempts.find((a) => a.id === Number(ui.param('attempt')) && a.treeId === selectedId);
      const stage = document.getElementById('treeStageMount');
      player.mount(stage, saved);
      if (saved && location.hash === '#treeStageMount') stage.scrollIntoView({ block: 'start' });
    }
    render();
  });
})();
