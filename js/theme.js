/* Áp dụng giao diện sớm để tránh nhấp nháy khi tải trang */
(function () {
  'use strict';
  var root = document.documentElement;
  try {
    var prefs = JSON.parse(localStorage.getItem('caselaw.prefs.v1') || '{}') || {};
    var theme = prefs.theme || 'light';
    if (theme === 'system') {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    root.setAttribute('data-font', prefs.fontScale || 'normal');
    if (prefs.reduceMotion) root.classList.add('reduce-motion');
    if (prefs.compact) root.classList.add('compact-ui');
  } catch (err) {
    root.setAttribute('data-theme', 'light');
  }
})();
