/* CaseLaw — Khởi động ứng dụng, điều hướng theo vai trò và bảo vệ trang */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  CL.pages = CL.pages || {};
  CL.registerPage = function (key, init) { CL.pages[key] = init; };

  function applyVisualPrefs(prefs) {
    const p = prefs || CL.api.prefs.get();
    const root = document.documentElement;
    root.setAttribute('data-font', p.fontScale || 'normal');
    root.classList.toggle('reduce-motion', !!p.reduceMotion);
    root.classList.toggle('compact-ui', !!p.compact);
    CL.api.prefs.applyTheme(p.theme || 'light');
    return p;
  }
  CL.applyPrefs = applyVisualPrefs;

  function showBootError(err) {
    console.error('[CaseLaw] Lỗi khởi động:', err);
    const boot = document.getElementById('boot');
    const message = (err && err.message) || 'Không thể khởi động CaseLaw. Vui lòng tải lại trang.';
    if (boot) {
      boot.innerHTML = '<div class="boot-error"><span class="boot-error-icon">' + CL.ui.icon('alert') + '</span><h1>Không thể tải ứng dụng</h1><p>' + CL.ui.esc(message) + '</p><button type="button" class="btn btn-primary" onclick="location.reload()">' + CL.ui.icon('refresh') + 'Thử lại</button></div>';
      boot.style.background = 'var(--bg)';
      return;
    }
    const box = document.createElement('div');
    box.className = 'boot-error-inline';
    box.innerHTML = '<strong>Không thể tải ứng dụng:</strong> ' + CL.ui.esc(message);
    document.body.prepend(box);
  }

  async function boot() {
    const body = document.body;
    const page = body.dataset.page || '';
    const auth = body.dataset.auth || 'public';
    const allowedRoles = (body.dataset.role || '').split(',').map((s) => s.trim()).filter(Boolean);
    const api = CL.api, ui = CL.ui;
    try {
      await api.init();
      const settings = await api.settings.get();
      window.__CL_SETTINGS__ = settings;
      const user = await api.auth.current();
      applyVisualPrefs();

      if (auth === 'required') {
        if (!user) {
          const file = location.pathname.split('/').pop() || page + '.html';
          const next = encodeURIComponent(file + location.search);
          location.replace('login.html?next=' + next);
          return;
        }
        if (allowedRoles.length && !allowedRoles.includes(user.role)) {
          location.replace('403.html?from=' + encodeURIComponent(location.pathname.split('/').pop() || page));
          return;
        }
        if (settings.maintenanceMode && user.role !== 'admin') {
          ui.showMaintenance(user);
          return;
        }
        await ui.buildShell(page, user);
        ui.updateBrand(settings);
        const shell = document.getElementById('appShell');
        if (shell) shell.hidden = false;
        body.classList.add('app-ready');
        const bootEl = document.getElementById('boot');
        if (bootEl) bootEl.remove();
        window.scrollTo(0, 0);
        try {
          const init = CL.pages[page];
          if (typeof init === 'function') {
            await init({ root: document.getElementById('pageRoot'), user, settings, page, api, ui });
          }
        } catch (err) {
          console.error('[CaseLaw] Lỗi trang ' + page + ':', err);
          ui.toast((err && err.message) || 'Đã xảy ra lỗi khi tải nội dung trang.', 'error');
        }
        return;
      }

      // Trang công khai
      const isGuestChrome = document.getElementById('siteHeader') && body.dataset.page !== 'login' && body.dataset.page !== 'register' && body.dataset.page !== 'forgot';
      if (isGuestChrome) {
        ui.renderGuestHeader(body.dataset.nav || page, user);
        ui.renderGuestFooter();
      }
      try {
        const init = CL.pages[page];
        const guestRoot = document.getElementById('pageRoot') || document.body;
        if (typeof init === 'function') await init({ root: guestRoot, user, settings, page, api, ui });
        ui.updateBrand(settings);
      } catch (err) {
        console.error('[CaseLaw] Lỗi trang ' + page + ':', err);
        ui.toast((err && err.message) || 'Đã xảy ra lỗi khi tải nội dung trang.', 'error');
      }
    } catch (err) {
      showBootError(err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
