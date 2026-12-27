/* CaseLaw — Sơ đồ hệ thống pháp luật Việt Nam tương tác (SVG) */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const ui = CL.ui;

  const KIND_LABEL = { root: 'Tổng thể', group: 'Nhóm ngành luật', branch: 'Ngành luật' };

  function layout(branches) {
    const pos = {};
    const map = {};
    branches.forEach((b) => { map[b.id] = b; });
    const root = branches.find((b) => b.kind === 'root') || branches[0];
    if (!root) return pos;
    pos[root.id] = { x: 345, y: 44, w: 230, h: 56 };
    const groups = branches.filter((b) => b.kind === 'group').sort((a, b) => (a.order || 0) - (b.order || 0));
    const groupPos = { 'luat-cong': { x: 152, y: 164, w: 188, h: 56 }, 'luat-tu': { x: 584, y: 164, w: 188, h: 56 } };
    groups.forEach((g, i) => { pos[g.id] = groupPos[g.id] || { x: i === 0 ? 232 : 688, y: 164, w: 188, h: 56 }; });
    const publicBranches = branches.filter((b) => b.kind === 'branch' && b.parentId === 'luat-cong').sort((a, b) => (a.order || 0) - (b.order || 0));
    const privateBranches = branches.filter((b) => b.kind === 'branch' && b.parentId === 'luat-tu').sort((a, b) => (a.order || 0) - (b.order || 0));
    const pubCenters = [62, 154, 246, 338, 430];
    const priCenters = [534, 630, 726, 822];
    publicBranches.forEach((b, i) => { pos[b.id] = { x: (pubCenters[i] || (62 + i * 92)) - 43, y: 312, w: 86, h: 56 }; });
    privateBranches.forEach((b, i) => { pos[b.id] = { x: (priCenters[i] || (534 + i * 96)) - 47, y: 312, w: 94, h: 56 }; });
    // Any unmapped branches fall back below
    branches.forEach((b) => {
      if (!pos[b.id]) pos[b.id] = { x: 40 + (b.order || 0) * 100, y: 410, w: 100, h: 54 };
    });
    return pos;
  }

  function curve(x1, y1, x2, y2) {
    const my = (y1 + y2) / 2;
    return 'M ' + x1 + ' ' + y1 + ' C ' + x1 + ' ' + my + ', ' + x2 + ' ' + my + ', ' + x2 + ' ' + y2;
  }

  function renderSVG(branches, selectedId, pos) {
    const map = {};
    branches.forEach((b) => { map[b.id] = b; });
    const sel = map[selectedId];
    const links = [];
    branches.forEach((b) => {
      if (!b.parentId || !pos[b.parentId]) return;
      const p = pos[b.parentId];
      const c = pos[b.id];
      const active = sel && (sel.id === b.id || sel.parentId === b.id || b.parentId === selectedId || sel.parentId === b.parentId);
      links.push('<path class="law-link' + (active ? ' is-active' : '') + '" d="' + curve(p.x + p.w / 2, p.y + p.h, c.x + c.w / 2, c.y) + '"/>');
    });
    const nodes = branches.map((b) => {
      const p = pos[b.id];
      const kindCls = b.kind === 'root' ? 'node-root' : b.kind === 'group' ? (b.id === 'luat-cong' ? 'node-cong' : 'node-tu') : (b.parentId === 'luat-cong' ? 'node-cong-soft' : 'node-tu-soft');
      const isSel = b.id === selectedId;
      const textFill = b.kind === 'root' ? '#ffffff' : 'var(--ink)';
      const subFill = b.kind === 'root' ? '#b9cde0' : 'var(--muted)';
      const title = b.kind === 'branch' ? (b.shortName || b.name) : (b.kind === 'root' ? 'Hệ thống PLVN' : b.name);
      const sub = b.kind === 'root' ? 'Luật công · Luật tư' : b.kind === 'group' ? (b.id === 'luat-cong' ? 'Quyền uy – phục tùng' : 'Bình đẳng – thỏa thuận') : 'Ngành luật';
      return '<g class="law-node ' + kindCls + (isSel ? ' is-selected' : '') + '" tabindex="0" role="button" aria-pressed="' + (isSel ? 'true' : 'false') + '" aria-label="' + ui.esc(KIND_LABEL[b.kind] + ': ' + b.name) + '" data-law-node="' + ui.esc(b.id) + '" transform="translate(' + p.x + ',' + p.y + ')">' +
        '<rect class="node-shape" width="' + p.w + '" height="' + p.h + '" rx="13"/>' +
        '<text x="' + (p.w / 2) + '" y="' + (b.kind === 'branch' ? 24 : 25) + '" text-anchor="middle" class="node-title" style="font-size:' + (b.kind === 'root' ? '16' : b.kind === 'group' ? '15' : '12.8') + 'px;fill:' + textFill + '">' + ui.esc(title) + '</text>' +
        '<text x="' + (p.w / 2) + '" y="' + (b.kind === 'branch' ? 41 : 43) + '" text-anchor="middle" style="font-size:10px;fill:' + subFill + ';font-weight:500">' + ui.esc(sub) + '</text>' +
        '</g>';
    }).join('');
    return '<svg class="law-svg" viewBox="0 0 920 400" role="group" aria-label="Sơ đồ tương tác hệ thống pháp luật Việt Nam">' +
      '<text x="460" y="22" text-anchor="middle" style="font-size:10px;letter-spacing:.12em;fill:var(--muted);font-weight:700;text-transform:uppercase">Sơ đồ phân loại hệ thống pháp luật Việt Nam</text>' +
      links.join('') + nodes +
      '<text x="62" y="390" style="font-size:10px;fill:var(--muted)">Chạm hoặc nhấn Enter vào từng nút để xem mô tả chi tiết</text>' +
      '</svg>';
  }

  function detailHTML(branch, branches, selectedId) {
    if (!branch) return '';
    const isCong = branch.id === 'luat-cong' || branch.parentId === 'luat-cong';
    const isTu = branch.id === 'luat-tu' || branch.parentId === 'luat-tu';
    const related = branches.filter((b) => b.id !== branch.id && (
      (branch.parentId && b.id === branch.parentId) ||
      b.parentId === branch.id ||
      (branch.parentId && b.parentId === branch.parentId && branch.kind === 'branch' && b.kind === 'branch')
    ));
    const children = branches.filter((b) => b.parentId === branch.id).sort((a, b) => (a.order || 0) - (b.order || 0));
    const tone = branch.kind === 'root' ? 'blue' : isCong ? 'red' : isTu ? 'green' : 'blue';
    return '<div class="law-detail-card">' +
      '<div class="law-detail-banner"><em>' + ui.icon(branch.kind === 'branch' ? 'scale' : branch.kind === 'group' ? 'layers' : 'landmark') + ui.esc(KIND_LABEL[branch.kind] || '') + '</em><h2>' + ui.esc(branch.name) + '</h2><p>' + (branch.kind === 'branch' ? 'Thuộc nhóm ' + ui.esc((branches.find((b) => b.id === branch.parentId) || {}).name || '') : branch.kind === 'group' ? 'Phân nhánh từ hệ thống pháp luật quốc gia' : 'Tổng thể hệ thống pháp luật Việt Nam') + '</p></div>' +
      '<div class="law-detail-body">' +
        '<div><h4>' + ui.icon('info') + 'Mô tả</h4><p>' + ui.esc(branch.description || '') + '</p></div>' +
        (branch.sources ? '<div class="law-facts"><div><strong>Nguồn văn bản tiêu biểu</strong>' + ui.esc(branch.sources) + '</div><div><strong>Ví dụ thực tế</strong>' + ui.esc(branch.examples || '—') + '</div></div>' : '') +
        (children.length ? '<div><h4>' + ui.icon('tree') + 'Các ngành luật trực thuộc</h4><div class="law-branch-chips">' + children.map((c) => '<button type="button" class="chip chip-btn' + (selectedId === c.id ? ' is-active' : '') + '" data-law-chip="' + ui.esc(c.id) + '">' + ui.esc(c.name) + '</button>').join('') + '</div></div>' : '') +
        (related.length ? '<div><h4>' + ui.icon('link') + 'Liên kết trong sơ đồ</h4><div class="law-branch-chips">' + related.slice(0, 8).map((c) => '<button type="button" class="chip chip-btn' + (selectedId === c.id ? ' is-active' : '') + '" data-law-chip="' + ui.esc(c.id) + '">' + ui.esc(c.shortName || c.name) + '</button>').join('') + '</div></div>' : '') +
        '<div><h4>' + ui.icon('lightbulb') + 'Ghi nhớ nhanh</h4><p>' + (tone === 'red' ? 'Luật công điều chỉnh quan hệ có sự tham gia của nhà nước với tư cách chủ thể quản lý; phương pháp chủ yếu là quyền uy – phục tùng, ít được tự do thỏa thuận.' : tone === 'green' ? 'Luật tư điều chỉnh quan hệ giữa các chủ thể bình đẳng; phương pháp chủ yếu là tự do thỏa thuận, thỏa thuận hợp pháp có hiệu lực ràng buộc các bên.' : 'Toàn bộ hệ thống pháp luật Việt Nam gồm các quy phạm có mối liên hệ nội tại, thống nhất và được bảo đảm thực hiện bằng sức mạnh nhà nước.') + '</p></div>' +
      '</div></div>';
  }

  CL.registerPage('visitor-law-overview', async function (ctx) {
    const { root, ui } = ctx;
    const branches = (await ctx.api.lawBranches.list()).filter((b) => b.status !== 'inactive');
    if (!branches.length) {
      root.innerHTML = ui.emptyState({ title: 'Chưa có ngành luật', text: 'Sơ đồ sẽ hiển thị khi có dữ liệu ngành luật.' });
      return;
    }
    const pos = layout(branches);
    let selectedId = ui.param('node');
    if (!branches.some((b) => b.id === selectedId)) selectedId = branches.some((b) => b.id === 'root') ? 'root' : branches[0].id;

    root.innerHTML = '<div class="public-main">' +
      '<section style="background:var(--bg-soft);border-bottom:1px solid var(--line);padding:34px 0 30px"><div class="container">' +
        '<a class="link-btn mb-12" href="index.html">' + ui.icon('arrowLeft') + 'Về trang chủ</a>' +
        '<div class="row-between" style="align-items:flex-end">' +
          '<div style="max-width:700px"><span class="eyebrow">Phương pháp học trực quan 4/4</span><h1 style="margin:7px 0 8px">Khám phá hệ thống pháp luật Việt Nam</h1><p class="text-muted" style="line-height:1.7">Nhấn vào từng nhánh trên sơ đồ để hiểu cách phân loại Luật công – Luật tư, nguồn văn bản và ví dụ pháp lý gắn với mỗi ngành luật.</p></div>' +
          '<div class="pill-row"><span class="tag tag-red">' + ui.icon('landmark') + 'Luật công</span><span class="tag tag-green">' + ui.icon('scale') + 'Luật tư</span><span class="tag tag-gold">' + ui.icon('tree') + 'Sơ đồ tương tác</span></div>' +
        '</div>' +
      '</div></section>' +
      '<section class="container" style="padding-top:24px;padding-bottom:50px">' +
        '<div class="law-layout">' +
          '<div class="law-board">' +
            '<div class="law-board-head"><strong>' + ui.icon('layers') + ' Bản đồ phân loại ngành luật</strong><div class="law-legend"><span><i style="background:var(--red)"></i>Luật công</span><span><i style="background:var(--green)"></i>Luật tư</span><span><i style="background:var(--gold)"></i>Đang chọn</span></div></div>' +
            '<p class="law-scroll-hint text-xs text-muted">Vuốt ngang để khám phá sơ đồ hoặc chọn một ngành luật bên dưới.</p>' +
            '<div class="law-svg-wrap" id="lawSvgWrap">' + renderSVG(branches, selectedId, pos) + '</div>' +
            '<div class="law-branch-chips mt-12" id="lawQuickChips" aria-label="Chọn nhanh ngành luật">' + branches.filter((b) => b.kind !== 'root').map((b) => '<button type="button" class="chip chip-btn' + (b.id === selectedId ? ' is-active' : '') + '" data-law-chip="' + ui.esc(b.id) + '">' + ui.esc(b.shortName || b.name) + '</button>').join('') + '</div>' +
          '</div>' +
          '<div class="law-detail">' +
            '<div id="lawDetailMount">' + detailHTML(branches.find((b) => b.id === selectedId), branches, selectedId) + '</div>' +
            '<div class="law-compare">' +
              '<div class="law-compare-box cong"><strong>' + ui.icon('landmark') + 'Luật công</strong>Quan hệ nhà nước – công dân/tổ chức hoặc giữa các cơ quan nhà nước. Phương pháp quyền uy – phục tùng; chủ yếu mang tính mệnh lệnh, bắt buộc.</div>' +
              '<div class="law-compare-box tu"><strong>' + ui.icon('scale') + 'Luật tư</strong>Quan hệ giữa các chủ thể bình đẳng về địa vị pháp lý. Phương pháp tự do thỏa thuận, tự chịu trách nhiệm; thỏa thuận hợp pháp ràng buộc các bên.</div>' +
            '</div>' +
            '<div class="card card-pad">' +
              '<div class="section-head"><h2>' + ui.icon('lightbulb') + 'Cách đọc sơ đồ trong 3 bước</h2></div>' +
              '<div class="law-steps"><div class="law-step"><strong>1. Xác định nhóm</strong>Quan hệ có dấu hiệu quyền uy – phục tùng hay bình đẳng thỏa thuận?</div><div class="law-step"><strong>2. Chọn ngành luật</strong>Đối chiếu lĩnh vực điều chỉnh: dân sự, thương mại, hành chính, hình sự…</div><div class="law-step"><strong>3. Tìm văn bản</strong>Xem nguồn văn bản tiêu biểu và ví dụ để gắn lý thuyết với tình huống thực tế.</div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="container" style="padding-bottom:60px"><div class="cta-band"><div><span class="eyebrow">Sẵn sàng vận dụng?</span><h2>Kiểm tra kiến thức bằng trắc nghiệm tình huống</h2><p>Đăng nhập để luyện 3 bộ trắc nghiệm có giải thích ngay sau mỗi câu và lưu kết quả vào hồ sơ học tập của bạn.</p></div><div class="cta-actions"><a class="btn btn-gold btn-lg" href="login.html">' + ui.icon('logIn') + 'Đăng nhập để luyện tập</a><a class="btn btn-outline-light btn-lg" href="student-quiz.html">' + ui.icon('quiz') + 'Xem bộ trắc nghiệm</a></div></div></div>' +
    '</div>';

    function centerSelection() {
      const wrap = document.getElementById('lawSvgWrap');
      const node = wrap.querySelector('.law-node.is-selected');
      if (!node || wrap.scrollWidth <= wrap.clientWidth) return;
      const rect = node.getBoundingClientRect();
      wrap.scrollLeft += rect.left + rect.width / 2 - wrap.getBoundingClientRect().left - wrap.clientWidth / 2;
    }
    const svgWrap = document.getElementById('lawSvgWrap');
    new ResizeObserver(centerSelection).observe(svgWrap);
    centerSelection();
    function select(id, focusNode) {
      if (!branches.some((b) => b.id === id)) return;
      selectedId = id;
      const wrap = document.getElementById('lawSvgWrap');
      if (wrap) wrap.innerHTML = renderSVG(branches, selectedId, pos);
      centerSelection();
      const detail = document.getElementById('lawDetailMount');
      if (detail) detail.innerHTML = detailHTML(branches.find((b) => b.id === selectedId), branches, selectedId);
      root.querySelectorAll('[data-law-chip]').forEach((btn) => btn.classList.toggle('is-active', btn.dataset.lawChip === selectedId));
      try { history.replaceState(null, '', 'visitor-law-overview.html?node=' + encodeURIComponent(selectedId)); } catch (err) { /* ignore */ }
      if (focusNode && wrap) {
        const selBtn = wrap.querySelector('[data-law-node="' + selectedId + '"]');
        if (selBtn) selBtn.focus({ preventScroll: true });
      }
    }
    root.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-law-chip]');
      if (chip) { select(chip.dataset.lawChip, false); return; }
      const node = e.target.closest('[data-law-node]');
      if (node) select(node.dataset.lawNode, true);
    });
    root.addEventListener('keydown', (e) => {
      const node = e.target.closest('[data-law-node]');
      if (node && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(node.dataset.lawNode, true); }
    });
  });
})();
