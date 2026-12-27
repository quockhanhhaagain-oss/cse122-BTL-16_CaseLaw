/* CaseLaw — Phân tích hợp đồng theo điều khoản (sinh viên) */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;
  const esc = ui.esc;
  const ic = ui.icon;

  function partyName(key, parties) {
    const p = parties || {};
    if (key === 'partyA') return 'Bên A — ' + (p.partyA || 'Bên A');
    if (key === 'partyB') return 'Bên B — ' + (p.partyB || 'Bên B');
    return 'Không có bên vi phạm';
  }
  function partyShort(key, parties) {
    const p = parties || {};
    if (key === 'partyA') return 'Bên A (' + (p.partyA || 'Bên A') + ')';
    if (key === 'partyB') return 'Bên B (' + (p.partyB || 'Bên B') + ')';
    return 'Không vi phạm';
  }
  function riskClass(risk) {
    if (risk === 'Cao') return 'badge-red';
    if (risk === 'Trung bình') return 'badge-amber';
    return 'badge-green';
  }
  function blankDraft(clause, analysis) {
    const saved = analysis && analysis.clauses ? analysis.clauses[clause.id] : null;
    if (saved) {
      return {
        violated: !!saved.violated,
        party: saved.party || (saved.violated ? 'partyA' : 'none'),
        liabilities: Array.isArray(saved.liabilities) ? saved.liabilities.slice() : [],
        note: saved.note || ''
      };
    }
    return { violated: false, party: 'none', liabilities: [], note: '' };
  }
  function draftFromForm(form, clause) {
    const fd = new FormData(form);
    const violated = fd.get('violated') === 'yes';
    const partyVal = fd.get('party');
    const liabilities = Array.from(form.querySelectorAll('input[name="liability"]:checked')).map((el) => el.value);
    const noteEl = form.querySelector('[name="note"]');
    return {
      violated,
      party: violated ? (partyVal === 'partyB' ? 'partyB' : 'partyA') : 'none',
      liabilities: violated ? liabilities : [],
      note: noteEl ? noteEl.value : ''
    };
  }
  function answerLine(actual, parties) {
    if (!actual) return 'Chưa phân tích điều khoản này';
    if (!actual.violated) return 'Không vi phạm';
    const liabs = (actual.liabilities || []).length ? actual.liabilities.join('; ') : 'Chưa chọn trách nhiệm pháp lý';
    return partyShort(actual.party, parties) + ' vi phạm · ' + liabs;
  }

  CL.registerPage('student-contract-case', async function (ctx) {
    const { root, user, api } = ctx;
    const rules = await api.rules.list();
    const ruleMap = new Map(rules.map((r) => [r.id, r]));
    const cases = await api.cases.list({ status: 'published' });

    let analyses = await api.analyses.list({ studentId: user.id });
    let selectedId = Number(ui.param('case'));
    if (!cases.some((c) => c.id === selectedId)) {
      const inProgress = analyses.find((a) => a.status !== 'completed' && cases.some((c) => c.id === a.caseId));
      selectedId = inProgress ? inProgress.caseId : (cases[0] ? cases[0].id : null);
    }
    if (selectedId && String(selectedId) !== ui.param('case')) {
      try { history.replaceState(null, '', 'student-contract-case.html?case=' + encodeURIComponent(selectedId)); } catch (err) { /* ignore */ }
    }
    let activeClauseId = null;
    let draft = { violated: false, party: 'none', liabilities: [], note: '' };
    let view = 'edit';
    let resultData = null;
    let formError = '';
    let saving = false;

    function activeCase() { return cases.find((c) => c.id === selectedId) || null; }
    function analysisFor(caseId) { return analyses.find((a) => a.caseId === caseId) || null; }
    function activeClause() {
      const c = activeCase();
      if (!c) return null;
      return c.clauses.find((cl) => cl.id === activeClauseId) || c.clauses[0] || null;
    }
    function savedMap() {
      const a = analysisFor(selectedId);
      return (a && a.clauses) || {};
    }
    function liabilityOptions(c) {
      const out = [];
      (c.clauses || []).forEach((cl) => {
        (cl.liabilities || []).forEach((x) => { if (x && !out.includes(x)) out.push(x); });
        ((cl.suggested && cl.suggested.liabilities) || []).forEach((x) => { if (x && !out.includes(x)) out.push(x); });
      });
      return out;
    }
    function caseProgress(caseId) {
      const c = cases.find((x) => x.id === caseId);
      const a = analysisFor(caseId);
      const savedCount = a && a.clauses ? Object.values(a.clauses).filter(Boolean).length : 0;
      const total = c ? c.clauses.length : 0;
      const done = a && a.status === 'completed';
      return { savedCount, total, percent: total ? Math.round(savedCount * 100 / total) : 0, done, analysis: a };
    }
    function pickDefaultClause() {
      const c = activeCase();
      if (!c) { activeClauseId = null; return; }
      const a = analysisFor(c.id);
      const saved = (a && a.clauses) || {};
      if (view === 'edit' && a && a.status !== 'completed') {
        const missing = c.clauses.find((cl) => !saved[cl.id]);
        activeClauseId = (missing || c.clauses.find((cl) => cl.id === activeClauseId) || c.clauses[0]).id;
      } else {
        activeClauseId = (c.clauses.find((cl) => cl.id === activeClauseId) || c.clauses[0]).id;
      }
      syncDraftFromAnalysis();
    }
    function syncDraftFromAnalysis() {
      const c = activeClause();
      if (!c) { draft = { violated: false, party: 'none', liabilities: [], note: '' }; return; }
      draft = blankDraft(c, analysisFor(selectedId));
      formError = '';
    }
    function nextMissingClause(c, skipId) {
      const saved = savedMap();
      return c.clauses.find((cl) => cl.id !== skipId && !saved[cl.id]) || null;
    }
    function replaceAnalysis(updated) {
      if (!updated) return;
      const idx = analyses.findIndex((a) => a.caseId === updated.caseId);
      if (idx >= 0) analyses[idx] = updated; else analyses.push(updated);
    }
    function casePillsHTML() {
      return '<div class="case-picker-row" role="tablist" aria-label="Chọn tình huống hợp đồng">' + cases.map((c) => {
        const pr = caseProgress(c.id);
        const active = c.id === selectedId;
        const statusText = pr.done ? 'Đã hoàn thành' : pr.savedCount ? 'Đang phân tích' : 'Chưa làm';
        const statusIcon = pr.done ? 'checkCircle' : pr.savedCount ? 'clock' : 'contract';
        return '<button type="button" role="tab" aria-selected="' + active + '" class="case-pill' + (active ? ' is-active' : '') + '" data-pick-case="' + c.id + '">' +
          ic(statusIcon) + '<span>' + esc(c.title) + '</span><small>· ' + statusText + '</small></button>';
      }).join('') + '</div>';
    }

    function causalEditorHTML(c, cl) {
      const violated = !!draft.violated;
      const liabs = draft.liabilities && draft.liabilities.length ? draft.liabilities.join('; ') : 'Chưa chọn trách nhiệm pháp lý';
      return '<div class="causal-card dark">' +
        '<div class="causal-head">' + ic('tree') + '<h3>Chuỗi lập luận của điều khoản</h3></div>' +
        '<p>Các bước suy luận được cập nhật theo lựa chọn của bạn trước khi lưu.</p>' +
        '<div class="causal-chain">' +
          '<div class="causal-step done"><span class="cs-marker">1</span><div class="cs-body"><strong>' + esc(cl.code || 'Điều khoản') + ' — ' + esc(cl.title) + '</strong><span>' + (cl.ruleId && ruleMap.get(cl.ruleId) ? esc(ruleMap.get(cl.ruleId).article + ' · ' + ruleMap.get(cl.ruleId).title) : 'Điều khoản hợp đồng cần xem xét') + '</span></div></div>' +
          '<div class="causal-step ' + (violated ? 'done' : '') + '"><span class="cs-marker">2</span><div class="cs-body"><strong>' + (violated ? 'Có hành vi vi phạm nghĩa vụ' : 'Chưa xác định có vi phạm') + '</strong><span>' + (violated ? esc(partyShort(draft.party || 'partyA', c.parties)) + ' có nghĩa vụ nhưng không thực hiện đúng cam kết.' : 'Nếu các bên thực hiện đúng thỏa thuận, chưa phát sinh trách nhiệm hợp đồng.') + '</span></div></div>' +
          '<div class="causal-step ' + (violated && draft.liabilities.length ? 'done' : '') + '"><span class="cs-marker">3</span><div class="cs-body"><strong>' + (violated && draft.liabilities.length ? 'Trách nhiệm pháp lý phát sinh' : 'Xác định trách nhiệm pháp lý') + '</strong><span>' + (violated ? esc(liabs) : 'Chọn loại trách nhiệm tương ứng khi có vi phạm.') + '</span></div></div>' +
        '</div>' +
        (violated && draft.liabilities.length ? '<div class="causal-result"><strong>' + ic('checkCircle') + 'Hướng kết luận dự kiến</strong>' + esc(partyShort(draft.party || 'partyA', c.parties)) + ' phải chịu: ' + esc(liabs) + '.</div>' : '') +
      '</div>';
    }

    function contractDocHTML(c) {
      const saved = savedMap();
      const completed = analysisFor(c.id) && analysisFor(c.id).status === 'completed';
      return '<article class="contract-doc" aria-label="Nội dung hợp đồng">' +
        '<div class="contract-doc-top"><div><em>' + esc(c.type || 'Hợp đồng') + ' · ' + esc(c.difficulty || 'Cơ bản') + '</em><h2>' + esc(c.contractTitle || c.title) + '</h2></div><span class="contract-stamp">Bản phân tích<br>' + esc(String(c.id).padStart(2, '0')) + '</span></div>' +
        '<div class="contract-parties">' +
          '<div class="contract-party"><em>Bên A</em><strong>' + esc((c.parties && c.parties.partyA) || '—') + '</strong></div>' +
          '<div class="contract-party"><em>Bên B</em><strong>' + esc((c.parties && c.parties.partyB) || '—') + '</strong></div>' +
        '</div>' +
        '<p class="contract-scenario">' + esc(c.scenario || c.summary || '') + '</p>' +
        '<div class="contract-clauses" role="group" aria-label="Các điều khoản">' + c.clauses.map((cl) => {
          const done = !!saved[cl.id];
          const active = cl.id === activeClauseId;
          return '<button type="button" class="contract-clause' + (active ? ' is-active' : '') + (done ? ' is-done' : '') + '" data-clause="' + esc(cl.id) + '"' + (completed ? ' disabled' : '') + ' aria-pressed="' + active + '">' +
            '<span class="cc-code">' + esc(cl.code) + '</span>' +
            '<span class="cc-text"><strong>' + esc(cl.title) + '</strong><span>' + esc(cl.text) + '</span></span>' +
            '<span class="cc-state"><span class="cc-state-dot" title="' + (done ? 'Đã phân tích' : 'Chưa phân tích') + '">' + ic('check') + '</span></span>' +
          '</button>';
        }).join('') + '</div>' +
      '</article>';
    }

    function editorPanelHTML(c, cl) {
      const a = analysisFor(c.id);
      const saved = (a && a.clauses) || {};
      const items = c.clauses;
      const total = items.length;
      const doneCount = Object.values(saved).filter(Boolean).length;
      const percent = total ? Math.round(doneCount * 100 / total) : 0;
      const isSaved = !!saved[cl.id];
      const readOnly = !!(a && a.status === 'completed');
      const dis = readOnly ? ' disabled' : '';
      const options = liabilityOptions(c);
      const rule = cl.ruleId ? ruleMap.get(cl.ruleId) : null;
      const extraRules = (cl.extraRuleIds || []).map((id) => ruleMap.get(id)).filter(Boolean);
      return '<div class="case-editor">' +
        '<section class="editor-card" aria-label="Trình phân tích điều khoản">' +
          '<div class="editor-head"><div><em>Điều khoản đang phân tích</em><h3>' + esc(cl.code) + ' · ' + esc(cl.title) + '</h3></div><span class="badge ' + riskClass(cl.risk) + '">Mức rủi ro: ' + esc(cl.risk || 'Thấp') + '</span></div>' +
          '<div class="editor-clause-text">' + esc(cl.text) + '</div>' +
          (rule ? '<div class="inline-note gold mb-12">' + ic('scale') + '<div><strong>' + esc(rule.article + ' — ' + rule.title) + '</strong><br>' + esc(ui.truncate(rule.content, 220)) + (extraRules.length ? '<br><em>Liên quan: ' + esc(extraRules.map((r) => r.article).join(', ')) + '</em>' : '') + '</div></div>' : '') +
          '<form class="editor-form" id="clauseForm" novalidate>' +
            (formError ? '<div class="form-error-box" role="alert">' + ic('alert') + '<span>' + esc(formError) + '</span></div>' : '') +
            '<div class="field"><span class="label">Điều khoản này có bị vi phạm không? <span class="req">*</span></span>' +
              '<div class="seg-radio">' +
                '<input type="radio" id="violatedYes" name="violated" value="yes"' + (draft.violated ? ' checked' : '') + dis + '><label for="violatedYes">' + ic('alert') + 'Có vi phạm</label>' +
                '<input type="radio" id="violatedNo" name="violated" value="no"' + (!draft.violated ? ' checked' : '') + dis + '><label for="violatedNo">' + ic('checkCircle') + 'Không vi phạm</label>' +
              '</div>' +
            '</div>' +
            (draft.violated ?
              '<div class="field"><span class="label">Bên vi phạm nghĩa vụ <span class="req">*</span></span>' +
                '<div class="seg-radio">' +
                  '<input type="radio" id="partyA" name="party" value="partyA"' + (draft.party !== 'partyB' ? ' checked' : '') + dis + '><label for="partyA">Bên A · ' + esc((c.parties && c.parties.partyA) || 'Bên A') + '</label>' +
                  '<input type="radio" id="partyB" name="party" value="partyB"' + (draft.party === 'partyB' ? ' checked' : '') + dis + '><label for="partyB">Bên B · ' + esc((c.parties && c.parties.partyB) || 'Bên B') + '</label>' +
                '</div>' +
              '</div>' +
              '<div class="field"><span class="label">Trách nhiệm pháp lý dự kiến <span class="req">*</span></span>' +
                '<div class="check-grid" role="group" aria-label="Chọn trách nhiệm pháp lý dự kiến">' + options.map((op, i) => {
                  const checked = draft.liabilities.includes(op);
                  return '<label class="check-pill" for="liab' + i + '"><input type="checkbox" id="liab' + i + '" name="liability" value="' + esc(op) + '"' + (checked ? ' checked' : '') + dis + '><span>' + esc(op) + '</span></label>';
                }).join('') + '</div>' +
                '<span class="field-hint">Có thể chọn nhiều trách nhiệm pháp lý phù hợp với điều khoản và loại hợp đồng.</span>' +
              '</div>'
              : '<div class="inline-note green">' + ic('info') + '<span>Chọn “Không vi phạm” nếu điều khoản được thực hiện đúng. Khi lưu, hệ thống sẽ đối chiếu với đáp án mẫu của giảng viên.</span></div>') +
            '<div class="field"><label class="label" for="clauseNote">Ghi chú lập luận của bạn</label><textarea class="textarea textarea-sm" id="clauseNote" name="note" maxlength="500" placeholder="Nêu căn cứ pháp lý hoặc lý do bạn kết luận như trên…"' + dis + '>' + esc(draft.note || '') + '</textarea><span class="field-hint">Tối đa 500 ký tự. Phần ghi chú được lưu cùng bài phân tích.</span></div>' +
            (readOnly
              ? '<div class="inline-note blue">' + ic('lock') + '<span>Bài phân tích đã hoàn tất nên nội dung được khóa lại. Nhấn <strong>Làm lại bài phân tích</strong> nếu bạn muốn thực hiện lại từ đầu.</span></div>'
              : '<div class="editor-actions"><button type="button" class="btn btn-ghost btn-sm" id="resetClauseBtn">' + ic('refresh') + 'Làm mới điều khoản</button><button type="submit" class="btn btn-primary" id="saveClauseBtn"' + (saving ? ' disabled' : '') + '>' + ic('save') + (isSaved ? 'Cập nhật điều khoản' : 'Lưu phân tích điều khoản') + '</button></div>') +
          '</form>' +
        '</section>' +
        '<section class="case-overview-card" aria-label="Tiến độ phân tích">' +
          '<div class="row-between mb-8"><strong class="text-sm">' + ic('barChart') + ' Tiến độ bài phân tích</strong><span class="tag ' + (percent >= 100 ? 'tag-green' : 'tag-gold') + '">' + doneCount + '/' + total + ' điều khoản</span></div>' +
          ui.progressBar(percent, percent >= 100 ? 'green' : 'gold') +
          '<div class="overview-line mt-12"><span>Tình huống</span><strong>' + esc(ui.truncate(c.title, 42)) + '</strong></div>' +
          '<div class="overview-line"><span>Loại hợp đồng</span><strong>' + esc(c.type) + '</strong></div>' +
          '<div class="overview-line"><span>Ngành luật liên quan</span><strong>' + esc(branchName(c.branchId)) + '</strong></div>' +
          '<div class="overview-line"><span>Trạng thái</span><strong>' + (doneCount === 0 ? 'Chưa bắt đầu' : doneCount < total ? 'Đang phân tích' : 'Đã phân tích đủ điều khoản') + '</strong></div>' +
        '</section>' +
        '<div id="causalEditor">' + causalEditorHTML(c, cl) + '</div>' +
      '</div>';
    }

    let branchesCache = null;
    function branchName(id) {
      if (!branchesCache) return '—';
      const b = branchesCache.find((x) => x.id === id);
      return b ? (b.shortName || b.name) : '—';
    }

    function resultViewHTML(c, data) {
      const details = (data && data.details) || [];
      const score = Math.round(Number(data && data.score) || 0);
      const passedAll = score >= 80;
      const actualViolations = details.filter((d) => d.actual && d.actual.violated).length;
      const liabs = new Set();
      details.forEach((d) => ((d.actual && d.actual.liabilities) || []).forEach((x) => liabs.add(x)));
      const unsaved = details.length - (data ? data.savedCount : 0);
      return '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Kết quả phân tích hợp đồng</span><h1>' + esc(c.title) + '</h1><p>Đối chiếu từng điều khoản bạn đã phân tích với đáp án mẫu của giảng viên, kèm giải thích căn cứ pháp lý.</p></div>' +
        '<div class="page-head-actions"><button type="button" class="btn btn-outline btn-sm" id="backToEditBtn">' + ic('eye') + 'Xem lại hợp đồng</button><button type="button" class="btn btn-outline btn-sm" id="retakeBtn">' + ic('reset') + 'Làm lại bài phân tích</button></div></div>' +
        casePillsHTML() +
        '<div class="result-score-hero">' +
          '<div class="score-circle"><strong>' + score + '</strong><span>/ 100 điểm</span></div>' +
          '<div style="flex:1;min-width:220px"><h3>' + (passedAll ? 'Lập luận rất chắc chắn!' : score >= 50 ? 'Nền tảng tốt, cần tinh chỉnh thêm' : 'Cần xem lại đáp án mẫu') + '</h3>' +
          '<p>Bạn đã lưu ' + (data ? data.savedCount : 0) + '/' + details.length + ' điều khoản' + (unsaved > 0 ? ' (còn ' + unsaved + ' điều khoản chưa phân tích)' : '') + '. Điểm được tính theo mức độ chính xác của từng điều khoản: xác định đúng vi phạm, đúng bên vi phạm và đúng trách nhiệm pháp lý dự kiến.</p></div>' +
        '</div>' +
        '<div class="grid grid-2-1 mb-20">' +
          '<div>' +
            '<div class="section-head"><h2>' + ic('list') + 'Đối chiếu theo từng điều khoản</h2><span class="text-xs text-muted">' + details.length + ' điều khoản · thang điểm 100</span></div>' +
            details.map((d) => reviewClauseHTML(c, d)).join('') +
          '</div>' +
          '<div class="stack">' +
            '<div class="causal-card dark">' +
              '<div class="causal-head">' + ic('tree') + '<h3>Chuỗi nhân quả pháp lý</h3></div>' +
              '<p>Từ điều khoản hợp đồng đến hệ quả pháp lý của tình huống.</p>' +
              '<div class="causal-chain">' +
                '<div class="causal-step done"><span class="cs-marker">1</span><div class="cs-body"><strong>Điều khoản hợp đồng</strong><span>' + details.length + ' điều khoản trong ' + esc(c.contractTitle || c.type) + '</span></div></div>' +
                '<div class="causal-step ' + (actualViolations ? 'done' : '') + '"><span class="cs-marker">2</span><div class="cs-body"><strong>Hành vi vi phạm</strong><span>Bạn xác định ' + actualViolations + '/' + details.length + ' điều khoản có vi phạm.</span></div></div>' +
                '<div class="causal-step ' + (liabs.size ? 'done' : '') + '"><span class="cs-marker">3</span><div class="cs-body"><strong>Trách nhiệm pháp lý</strong><span>' + (liabs.size ? esc(Array.from(liabs).join('; ')) : 'Chưa chọn trách nhiệm pháp lý nào.') + '</span></div></div>' +
                '<div class="causal-step">' + '<span class="cs-marker">4</span><div class="cs-body"><strong>Kết luận & mức độ chính xác</strong><span>Điểm của bạn: ' + score + '/100. ' + (passedAll ? 'Các điều khoản trọng tâm đã được nhận diện đúng.' : 'Hãy đọc kỹ đáp án mẫu ở các điều khoản tô đỏ để cải thiện.') + '</span></div></div>' +
              '</div>' +
              '<div class="causal-result"><strong>' + ic('lightbulb') + 'Gợi ý bước tiếp theo</strong>Vận dụng cách phân tích này vào bài tập tình huống để nhận điểm và nhận xét từ giảng viên.</div>' +
            '</div>' +
            '<div class="case-overview-card">' +
              '<div class="row-between mb-8"><strong class="text-sm">' + ic('award') + 'Kết luận mẫu của giảng viên</strong></div>' +
              '<p class="text-sm text-muted" style="line-height:1.75">' + esc(c.sampleConclusion || 'Đối chiếu phần giải thích của từng điều khoản để hoàn thiện lập luận.') + '</p>' +
            '</div>' +
            '<div class="row"><a class="btn btn-primary btn-block" href="student-exercise.html">' + ic('exercise') + 'Làm bài tập tình huống</a><a class="btn btn-outline btn-block" href="student-decision-tree.html">' + ic('tree') + 'Luyện cây quyết định</a></div>' +
          '</div>' +
        '</div>';
    }

    function reviewClauseHTML(c, d) {
      const cl = c.clauses.find((x) => x.id === d.clauseId) || { code: d.code, title: d.title, text: '' };
      const exp = d.expected || {};
      const act = d.actual || null;
      const actLabel = !d.saved ? 'Chưa phân tích' : !act.violated ? 'Không vi phạm' : 'Có vi phạm — ' + partyShort(act.party, c.parties) + (act.liabilities && act.liabilities.length ? ' · ' + act.liabilities.join('; ') : ' · chưa chọn trách nhiệm');
      const expLabel = !exp.violated ? 'Không vi phạm' : 'Có vi phạm — ' + partyShort(exp.party, c.parties) + (exp.liabilities && exp.liabilities.length ? ' · ' + exp.liabilities.join('; ') : '');
      const tone = d.score >= 85 ? 'badge-green' : d.score >= 50 ? 'badge-amber' : 'badge-red';
      const rule = cl.ruleId ? ruleMap.get(cl.ruleId) : null;
      return '<article class="review-clause">' +
        '<div class="review-clause-head"><div style="min-width:0"><span class="rc-code">' + esc(d.code) + ' · ' + esc(cl.title) + (rule ? ' · ' + esc(rule.article) : '') + '</span><h4>' + esc(ui.truncate(cl.text || '', 150)) + '</h4></div><span class="badge ' + tone + '">' + ui.fmtScore(d.score) + '/100 điểm</span></div>' +
        '<div class="review-clause-body">' +
          '<div class="review-answer-row">' +
            '<div class="review-answer-box ' + (d.score >= 85 ? 'correct' : 'wrong') + '"><em>Bạn xác định' + (d.saved ? '' : ' (chưa lưu)') + '</em>' + esc(actLabel) + '</div>' +
            '<div class="review-answer-box correct"><em>Đáp án mẫu</em>' + esc(expLabel) + '</div>' +
          '</div>' +
          (act && act.note ? '<div class="review-note"><strong>' + ic('edit') + 'Ghi chú lập luận của bạn</strong>' + esc(act.note) + '</div>' : '') +
          '<div class="review-note"><strong>' + ic('lightbulb') + 'Giải thích đáp án mẫu</strong>' + esc(exp.explanation || '—') + (exp.liabilities && exp.liabilities.length ? '<br><br><strong>Trách nhiệm pháp lý:</strong> ' + esc(exp.liabilities.join('; ')) : '') + '</div>' +
        '</div>' +
      '</article>';
    }

    function editorViewHTML(c) {
      const cl = activeClause();
      if (!cl) return ui.emptyState({ iconName: 'contract', title: 'Tình huống chưa có điều khoản', text: 'Nội dung hợp đồng của tình huống này đang được cập nhật.' });
      return '<div class="contract-layout">' + contractDocHTML(c) + editorPanelHTML(c, cl) + '</div>';
    }

    function bindEditor(c) {
      const form = document.getElementById('clauseForm');
      if (!form) return;
      form.addEventListener('change', (e) => {
        const name = e.target && e.target.name;
        if (!name) return;
        draft = draftFromForm(form, activeClause());
        if (name === 'violated') {
          if (draft.violated && draft.party === 'none') draft.party = 'partyA';
          formError = '';
          renderBody();
        } else {
          const causal = document.getElementById('causalEditor');
          if (causal) causal.innerHTML = causalEditorHTML(c, activeClause());
        }
      });
      const resetBtn = document.getElementById('resetClauseBtn');
      if (resetBtn) resetBtn.addEventListener('click', () => {
        syncDraftFromAnalysis();
        formError = '';
        renderBody();
        ui.toast('Đã khôi phục nội dung đã lưu gần nhất của điều khoản.', 'info');
      });
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (saving) return;
        draft = draftFromForm(form, activeClause());
        const cl = activeClause();
        if (draft.violated) {
          if (!['partyA', 'partyB'].includes(draft.party)) { formError = 'Hãy xác định bên vi phạm (Bên A hoặc Bên B).'; renderBody(); return; }
          if (!draft.liabilities.length) { formError = 'Hãy chọn ít nhất một trách nhiệm pháp lý dự kiến cho điều khoản bị vi phạm.'; renderBody(); return; }
        }
        formError = '';
        saving = true;
        const btn = document.getElementById('saveClauseBtn');
        if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
        try {
          const updated = await api.analyses.saveClause(c.id, user.id, cl.id, {
            violated: draft.violated,
            party: draft.violated ? draft.party : 'none',
            liabilities: draft.violated ? draft.liabilities : [],
            note: draft.note || ''
          });
          replaceAnalysis(updated);
          saving = false;
          const next = nextMissingClause(c, cl.id);
          if (next) activeClauseId = next.id;
          syncDraftFromAnalysis();
          ui.toast(next ? 'Đã lưu phân tích. Tiếp tục điều khoản tiếp theo.' : 'Đã lưu phân tích. Bạn có thể hoàn tất bài làm.', 'success');
          renderBody();
        } catch (err) {
          saving = false;
          formError = (err && err.message) || 'Không thể lưu phân tích. Vui lòng thử lại.';
          renderBody();
        }
      });
    }

    async function doRetake(c) {
      const ok = await ui.confirmDialog({
        title: 'Làm lại bài phân tích?', tone: 'warning', confirmText: 'Xóa & làm lại', cancelText: 'Giữ kết quả',
        message: 'Toàn bộ câu trả lời đã lưu cho tình huống “' + c.title + '” sẽ bị xóa để bạn phân tích lại từ đầu.'
      });
      if (!ok) return;
      try {
        await api.analyses.reset(c.id, user.id);
        analyses = await api.analyses.list({ studentId: user.id });
        resultData = null; view = 'edit'; activeClauseId = null; pickDefaultClause();
        ui.toast('Đã xóa bài phân tích cũ. Bắt đầu lại từ điều khoản đầu tiên.', 'info');
        renderBody(); window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) { ui.toast((err && err.message) || 'Không thể làm lại bài phân tích.', 'error'); }
    }
    function bindRetake(c) {
      const retake = document.getElementById('retakeBtn');
      if (retake) retake.addEventListener('click', () => doRetake(c));
    }

    function bindView(c) {
      const back = document.getElementById('backToEditBtn');
      if (back) back.addEventListener('click', () => { view = 'edit'; pickDefaultClause(); renderBody(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      const editBtn = document.getElementById('completeBtn');
      if (editBtn) editBtn.addEventListener('click', async () => {
        const a = analysisFor(c.id);
        const savedCount = a && a.clauses ? Object.values(a.clauses).filter(Boolean).length : 0;
        if (!savedCount) { ui.toast('Hãy lưu phân tích ít nhất một điều khoản trước khi hoàn tất.', 'warning'); return; }
        const unsaved = c.clauses.length - savedCount;
        if (unsaved > 0) {
          const ok = await ui.confirmDialog({
            title: 'Còn điều khoản chưa phân tích', tone: 'warning', confirmText: 'Vẫn hoàn tất', cancelText: 'Làm tiếp',
            message: 'Bạn còn ' + unsaved + ' điều khoản chưa lưu. Những điều khoản chưa phân tích sẽ nhận 0 điểm. Bạn vẫn muốn hoàn tất bài phân tích?'
          });
          if (!ok) return;
        }
        try {
          const res = await api.analyses.complete(c.id, user.id);
          replaceAnalysis(res.analysis);
          resultData = { caseId: c.id, score: res.score, details: res.details, savedCount: res.savedCount };
          view = 'result';
          ui.toast('Đã hoàn tất phân tích. Điểm của bạn: ' + res.score + '/100.', res.score >= 50 ? 'success' : 'info');
          renderBody(); window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) { ui.toast((err && err.message) || 'Không thể hoàn tất bài phân tích.', 'error'); }
      });
    }

    async function openResult(c, a) {
      if (resultData && resultData.caseId === c.id) return resultData;
      try {
        const prev = await api.analyses.preview(c.id, user.id);
        resultData = { caseId: c.id, score: prev.score, details: prev.details, savedCount: prev.savedCount };
        return resultData;
      } catch (err) {
        resultData = { caseId: c.id, score: a && a.score != null ? a.score : 0, details: [], savedCount: 0 };
        return resultData;
      }
    }

    function renderBody() {
      const c = activeCase();
      if (!c) {
        root.innerHTML = '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan · Phương pháp 2/4</span><h1>Phân tích hợp đồng</h1></div></div>' +
          ui.emptyState({ iconName: 'contract', title: 'Chưa có tình huống hợp đồng nào được xuất bản', text: 'Giảng viên chưa phát hành tình huống phân tích. Vui lòng quay lại sau.' });
        return;
      }
      const a = analysisFor(c.id);
      const isCompleted = a && a.status === 'completed';
      if (isCompleted && view !== 'edit' && resultData) {
        root.innerHTML = resultViewHTML(c, resultData);
        bindView(c);
        bindRetake(c);
        bindPills();
        return;
      }
      const saved = (a && a.clauses) || {};
      const doneCount = Object.values(saved).filter(Boolean).length;
      root.innerHTML =
        '<div class="page-head"><div class="page-head-main"><span class="eyebrow">Học tập trực quan · Phương pháp 2/4</span><h1>Phân tích hợp đồng theo điều khoản</h1><p>Đọc kỹ hợp đồng, chọn từng điều khoản để gắn nhãn vi phạm, xác định bên vi phạm và trách nhiệm pháp lý dự kiến. Hệ thống đối chiếu với đáp án mẫu và giải thích căn cứ.</p></div>' +
          '<div class="page-head-actions"><span class="tag tag-blue">' + ic('contract') + c.clauses.length + ' điều khoản</span><span class="tag ' + (doneCount === c.clauses.length ? 'tag-green' : 'tag-gold') + '">' + ic('checkCircle') + 'Đã lưu ' + doneCount + '/' + c.clauses.length + '</span></div></div>' +
        casePillsHTML() +
        (view === 'edit' && isCompleted ? '<div class="inline-note amber mb-16">' + ic('info') + '<span>Bài phân tích đã hoàn tất trước đó. Bạn đang xem lại hợp đồng ở chế độ chỉ đọc — nhấn <strong>Làm lại bài phân tích</strong> để phân tích lại từ đầu.</span></div>' : '') +
        editorViewHTML(c) +
        (view === 'edit' && !isCompleted ? '<div class="row-between mt-20" style="padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:var(--surface)"><div><strong class="text-sm">' + ic('checkCircle') + ' Sẵn sàng chốt kết luận?</strong><p class="text-xs text-muted" style="margin-top:3px">Hoàn tất bài phân tích để xem điểm, đáp án mẫu và chuỗi nhân quả pháp lý. Bạn có thể làm lại bất cứ lúc nào.</p></div><div class="row"><button type="button" class="btn btn-primary" id="completeBtn">' + ic('award') + 'Hoàn tất & xem kết quả</button></div></div>' : '') +
        (view === 'edit' && isCompleted ? '<div class="row mt-20" style="flex-wrap:wrap"><button type="button" class="btn btn-primary" id="viewResultBtn">' + ic('eye') + 'Xem kết quả & đáp án mẫu</button><button type="button" class="btn btn-outline" id="retakeBtn">' + ic('reset') + 'Làm lại bài phân tích</button></div>' : '');
      if (view === 'edit' && !isCompleted) {
        bindEditor(c);
        bindView(c);
      } else if (view === 'edit' && isCompleted) {
        const vr = document.getElementById('viewResultBtn');
        if (vr) vr.addEventListener('click', async () => { await openResult(c, a); view = 'result'; renderBody(); });
        bindRetake(c);
      }
      bindPills();
    }

    function bindPills() {
      root.querySelectorAll('[data-pick-case]').forEach((btn) => btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.pickCase);
        if (id === selectedId) return;
        selectedId = id;
        try { history.replaceState(null, '', 'student-contract-case.html?case=' + id); } catch (err) { /* ignore */ }
        activeClauseId = null;
        resultData = null;
        const a = analysisFor(id);
        if (a && a.status === 'completed') {
          view = 'result';
          const c = activeCase();
          await openResult(c, a);
        } else {
          view = 'edit';
        }
        pickDefaultClause();
        renderBody();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    }

    async function loadBranches() {
      try { branchesCache = await api.lawBranches.list(); } catch (err) { branchesCache = []; }
    }

    async function start() {
      root.innerHTML = ui.loadingState('Đang tải tình huống hợp đồng…');
      try {
        await loadBranches();
      } catch (err) { branchesCache = []; }
      const a = analysisFor(selectedId);
      if (a && a.status === 'completed') {
        view = 'result';
        pickDefaultClause();
        await openResult(activeCase(), a);
      } else {
        view = 'edit';
        pickDefaultClause();
      }
      // Có thể vào thẳng trang kết quả rồi làm lại hoặc chuyển tình huống.
      root.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-clause]');
        if (!btn || btn.disabled || view !== 'edit' || !activeCase() || saving) return;
        if (activeClauseId !== btn.dataset.clause) {
          activeClauseId = btn.dataset.clause;
          syncDraftFromAnalysis();
          renderBody();
        }
        const editor = document.querySelector('.case-editor');
        if (!editor) return;
        const first = editor.querySelector('input:checked, textarea, button');
        if (first) first.focus({ preventScroll: true });
        if (matchMedia('(max-width: 900px)').matches) editor.scrollIntoView({ block: 'start' });
      });
      renderBody();
    }
    await start();
  });
})();
