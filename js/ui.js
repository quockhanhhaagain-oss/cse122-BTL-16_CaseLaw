/* CaseLaw — Thành phần giao diện dùng chung */
(function () {
  'use strict';
  const CL = (window.CaseLaw = window.CaseLaw || {});
  const VN_TZ = 'Asia/Ho_Chi_Minh';
  CL.pages = CL.pages || {};
  CL.registerPage = CL.registerPage || function (key, init) { CL.pages[key] = init; };

  /* ------------------------------ ICONS ------------------------------ */
  const ICONS = {
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    tree: '<circle cx="12" cy="4.5" r="2.3"/><circle cx="5.5" cy="19.5" r="2.3"/><circle cx="18.5" cy="19.5" r="2.3"/><path d="M12 6.8v4.4"/><path d="M5.5 17.2v-2.4a1.6 1.6 0 0 1 1.6-1.6h9.8a1.6 1.6 0 0 1 1.6 1.6v2.4"/>',
    contract: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
    quiz: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>',
    exercise: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    config: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    close: '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>',
    plus: '<line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 11s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12" y1="17" y2="17.01"/>',
    warning: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12" y1="16" y2="16.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12" y1="8" y2="8.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    unlock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/>',
    cap: '<path d="M22 10v6"/><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 12.5-9.17 4.16a2 2 0 0 1-1.66 0L2 12.5"/><path d="m22 17.5-9.17 4.16a2 2 0 0 1-1.66 0L2 17.5"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    trending: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    arrowRight: '<line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    arrowLeft: '<line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/>',
    sparkles: '<path d="m12 3-1.9 5.8L4 10.7l6.1 1.9L12 18.4l1.9-5.8 6.1-1.9-6.1-1.9Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    barChart: '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>',
    pieChart: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    logIn: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/>'
  };
  const ICON_ALIAS = { dashboard: 'dashboard', tree: 'tree', contract: 'contract', quiz: 'quiz', exercise: 'exercise', close: 'close', edit: 'edit', trash: 'trash', warning: 'warning', reset: 'reset', book: 'book', config: 'config' };

  function icon(name, cls) {
    const key = ICONS[name] ? name : (ICONS[ICON_ALIAS[name]] ? ICON_ALIAS[name] : 'info');
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[key] + '</svg>';
  }

  /* ------------------------------ HELPERS ------------------------------ */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  const attr = esc;

  function toDate(value) {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function fmtDate(value) {
    const d = toDate(value);
    if (!d) return '—';
    return new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
  }
  function fmtDateTime(value) {
    const d = toDate(value);
    if (!d) return '—';
    return new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  }
  function fmtTime(value) {
    const d = toDate(value);
    if (!d) return '—';
    return new Intl.DateTimeFormat('vi-VN', { timeZone: VN_TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  }
  function fmtInputDateTime(value) {
    const d = toDate(value);
    if (!d) return '';
    // Chuyển về giờ Việt Nam cho input datetime-local
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: VN_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    return map.year + '-' + map.month + '-' + map.day + 'T' + (map.hour === '24' ? '00' : map.hour) + ':' + map.minute;
  }
  function fromVnInput(value) {
    if (!value) return '';
    // Giá trị datetime-local được hiểu là giờ Việt Nam (UTC+7)
    const d = new Date(value + ':00+07:00');
    return Number.isNaN(d.getTime()) ? '' : d.toISOString();
  }
  function fmtRelative(value) {
    const d = toDate(value);
    if (!d) return '—';
    const diff = Date.now() - d.getTime();
    if (diff < 0) {
      const future = Math.abs(diff);
      const mins = Math.round(future / 60000);
      if (mins < 1) return 'sắp diễn ra';
      if (mins < 60) return 'sau ' + mins + ' phút';
      const hours = Math.round(mins / 60);
      if (hours < 24) return 'sau ' + hours + ' giờ';
      const days = Math.round(hours / 24);
      if (days <= 30) return 'sau ' + days + ' ngày';
      return fmtDate(value);
    }
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'vừa xong';
    if (mins < 60) return mins + ' phút trước';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + ' giờ trước';
    const days = Math.floor(hours / 24);
    if (days < 7) return days + ' ngày trước';
    return fmtDate(value);
  }
  function fmtNumber(n, digits) {
    const num = Number(n);
    if (!Number.isFinite(num)) return '—';
    return num.toLocaleString('vi-VN', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits == null ? 1 : digits });
  }
  function fmtScore(n) {
    if (n == null || n === '' || !Number.isFinite(Number(n))) return '—';
    return Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  }
  function fmtBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(2) + ' MB';
  }
  function truncate(text, max) {
    const s = String(text == null ? '' : text);
    return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
  }
  function lines(value) {
    return String(value || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }
  function initials(name) {
    let s = String(name || 'CaseLaw').replace(/^(PGS\.?TS\.?|GS\.?TS\.?|ThS\.?|TS\.?|ThS|TS|PGS|GS)\s+/i, '').trim();
    const words = s.split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[words.length - 2][0] + words[words.length - 1][0]).toUpperCase();
  }
  function avatarColor(seed) {
    const s = String(seed || '');
    let h = 0;
    for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 997;
    return h % 6;
  }
  function avatar(userOrName, size) {
    const name = typeof userOrName === 'string' ? userOrName : (userOrName && userOrName.name) || 'Người dùng';
    const seed = typeof userOrName === 'string' ? userOrName : (userOrName && (userOrName.email || userOrName.id || userOrName.name));
    return '<span class="avatar avatar-' + (size || 'md') + ' avatar-c' + avatarColor(seed) + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }
  function badge(text, tone, dot) {
    return '<span class="badge badge-' + (tone || 'slate') + (dot ? ' badge-dot' : '') + '">' + (dot ? '<span class="badge-dot-mark"></span>' : '') + esc(text) + '</span>';
  }

  const ROLE_LABEL = { student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };
  const ROLE_TONE = { student: 'blue', teacher: 'gold', admin: 'red' };
  const ROLE_HOME = { student: 'student-dashboard.html', teacher: 'teacher-dashboard.html', admin: 'admin-dashboard.html' };
  const USER_STATUS = { active: ['Đang hoạt động', 'green'], pending: ['Chờ duyệt', 'amber'], locked: ['Tạm khóa', 'red'], rejected: ['Từ chối', 'slate'] };
  const CASE_STATUS = { draft: ['Bản nháp', 'slate'], published: ['Đã xuất bản', 'green'], archived: ['Lưu trữ', 'amber'] };
  const TOPIC_STATUS = { draft: ['Bản nháp', 'slate'], published: ['Đã xuất bản', 'green'], archived: ['Lưu trữ', 'amber'] };
  const EXERCISE_STATUS = { draft: ['Bản nháp', 'slate'], published: ['Đang mở', 'green'], closed: ['Đã đóng', 'amber'], archived: ['Lưu trữ', 'slate'] };
  const SUBMISSION_STATUS = { draft: ['Bản nháp', 'slate'], submitted: ['Chờ chấm', 'blue'], graded: ['Đã chấm', 'green'], returned: ['Cần chỉnh sửa', 'amber'] };
  const RULE_STATUS = { active: ['Đang áp dụng', 'green'], inactive: ['Ngừng áp dụng', 'slate'] };
  const NOTIF_TYPE = {
    info: ['Thông tin', 'info', 'blue'], assignment: ['Bài tập', 'exercise', 'gold'], grade: ['Điểm số', 'award', 'green'],
    deadline: ['Hạn nộp', 'clock', 'amber'], warning: ['Cảnh báo', 'alert', 'amber'], grading: ['Chấm bài', 'edit', 'blue'], account: ['Tài khoản', 'users', 'red']
  };
  function statusBadge(map, status, dot) {
    const item = map[status] || [status || '—', 'slate'];
    return badge(item[0], item[1], dot);
  }
  function roleLabel(role) { return ROLE_LABEL[role] || role; }
  function roleBadge(role) { return badge(ROLE_LABEL[role] || role, ROLE_TONE[role] || 'slate'); }
  function scoreTone(score) {
    if (score == null) return 'slate';
    if (score >= 8.5) return 'green';
    if (score >= 7) return 'blue';
    if (score >= 5) return 'amber';
    return 'red';
  }
  function scoreBadge(score, max) {
    if (score == null) return badge('Chưa có điểm', 'slate');
    return badge(fmtScore(score) + (max ? '/' + fmtScore(max) : ''), scoreTone(score));
  }
  function isPast(value) { const d = toDate(value); return !!d && d.getTime() < Date.now(); }
  function dueInfo(dueDate, status) {
    const d = toDate(dueDate);
    if (!d) return { text: '—', tone: 'slate', overdue: false };
    const diff = d.getTime() - Date.now();
    const days = Math.ceil(Math.abs(diff) / 86400000);
    if (status === 'closed') return { text: 'Đã đóng · ' + fmtDateTime(dueDate), tone: 'amber', overdue: diff < 0 };
    if (diff < 0) return { text: 'Quá hạn ' + days + ' ngày', tone: 'red', overdue: true };
    if (diff < 86400000) return { text: 'Còn dưới 1 ngày', tone: 'amber', overdue: false };
    if (days <= 3) return { text: 'Còn ' + days + ' ngày', tone: 'amber', overdue: false };
    return { text: 'Còn ' + days + ' ngày', tone: 'green', overdue: false };
  }
  function debounce(fn, ms) {
    let t;
    return function () { const args = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(this, args), ms || 250); };
  }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function safeNext(next, fallback) {
    if (!next) return fallback || '';
    if (/^[a-z0-9_-]+\.html(\?[a-z0-9_=&%-]*)?$/i.test(next)) return next;
    return fallback || '';
  }
  function param(name) { return new URLSearchParams(location.search).get(name); }

  /* ------------------------------ TOAST ------------------------------ */
  function ensureRoot(id, cls) {
    let root = document.getElementById(id);
    if (!root) { root = document.createElement('div'); root.id = id; root.className = cls; document.body.appendChild(root); }
    return root;
  }
  function toast(message, type, title) {
    const root = ensureRoot('toastRoot', 'toast-root');
    const kind = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'success';
    const iconName = { success: 'checkCircle', error: 'alert', warning: 'warning', info: 'info' }[kind];
    const el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    el.innerHTML = '<span class="toast-icon">' + icon(iconName) + '</span><div class="toast-content">' + (title ? '<strong>' + esc(title) + '</strong>' : '') + '<span>' + esc(message) + '</span></div><button type="button" class="toast-close" aria-label="Đóng thông báo">' + icon('close') + '</button>';
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    const remove = () => { el.classList.remove('is-visible'); setTimeout(() => el.remove(), 220); };
    el.querySelector('.toast-close').addEventListener('click', remove);
    setTimeout(remove, kind === 'error' ? 5600 : 4200);
  }

  /* ------------------------------ MODAL ------------------------------ */
  let modalState = null;
  function closeModal() {
    if (!modalState) return;
    const st = modalState;
    modalState = null;
    document.removeEventListener('keydown', st.onKey);
    if (st.overlay && st.overlay.parentNode) st.overlay.parentNode.removeChild(st.overlay);
    if (!document.querySelector('.modal-overlay')) document.body.classList.remove('modal-open');
    if (st.prevFocus && st.prevFocus.focus) { try { st.prevFocus.focus(); } catch (err) { /* ignore */ } }
    if (typeof st.onClose === 'function') st.onClose();
  }
  function openModal(opts) {
    const options = opts || {};
    closeModal();
    const root = ensureRoot('modalRoot', '');
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="modal modal-' + (options.size || 'md') + '" role="dialog" aria-modal="true" aria-labelledby="clModalTitle">' +
      '<div class="modal-head"><div><h2 id="clModalTitle">' + esc(options.title || '') + '</h2>' + (options.subtitle ? '<p>' + esc(options.subtitle) + '</p>' : '') + '</div>' +
      (options.closable === false ? '' : '<button type="button" class="icon-btn modal-close" aria-label="Đóng hộp thoại">' + icon('close') + '</button>') + '</div>' +
      '<div class="modal-body">' + (options.body || '') + '</div>' +
      (options.footer ? '<div class="modal-foot">' + options.footer + '</div>' : '') + '</div>';
    root.appendChild(overlay);
    document.body.classList.add('modal-open');
    const prevFocus = document.activeElement;
    const modalEl = overlay.querySelector('.modal');
    const st = {
      overlay, modal: modalEl, prevFocus, onClose: options.onClose,
      onKey(e) {
        if (e.key === 'Escape' && options.closable !== false) closeModal();
        if (e.key === 'Tab') {
          const focusables = Array.from(modalEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
          if (!focusables.length) return;
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    };
    modalState = st;
    document.addEventListener('keydown', st.onKey);
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay && options.closable !== false) closeModal(); });
    overlay.querySelectorAll('.modal-close, [data-modal-close]').forEach((btn) => btn.addEventListener('click', closeModal));
    if (typeof options.onMount === 'function') options.onMount(modalEl, closeModal);
    if (!modalEl.contains(document.activeElement)) {
      const target = modalEl.querySelector('[autofocus], [data-confirm-cancel], input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])') || modalEl.querySelector('button:not(:disabled)');
      if (target) target.focus({ preventScroll: true });
    }
    return { el: modalEl, overlay, close: closeModal };
  }
  function confirmDialog(opts) {
    const o = Object.assign({ title: 'Xác nhận thao tác', message: '', confirmText: 'Xác nhận', cancelText: 'Hủy bỏ', tone: 'danger', iconName: null }, opts || {});
    return new Promise((resolve) => {
      let settled = false;
      const finish = (v) => { if (settled) return; settled = true; closeModal(); resolve(v); };
      openModal({
        title: o.title, size: 'sm',
        body: '<div class="confirm-box"><div class="confirm-icon confirm-icon-' + o.tone + '">' + icon(o.iconName || (o.tone === 'danger' ? 'alert' : 'info')) + '</div><p>' + esc(o.message) + '</p>' + (o.details ? '<div class="confirm-details">' + o.details + '</div>' : '') + '</div>',
        footer: '<button type="button" class="btn btn-ghost" data-confirm-cancel>' + esc(o.cancelText) + '</button><button type="button" class="btn ' + (o.tone === 'danger' ? 'btn-danger' : 'btn-primary') + '" data-confirm-ok>' + esc(o.confirmText) + '</button>',
        onMount(el) {
          el.querySelector('[data-confirm-cancel]').addEventListener('click', () => finish(false));
          el.querySelector('[data-confirm-ok]').addEventListener('click', () => finish(true));
        },
        onClose() { if (!settled) { settled = true; resolve(false); } }
      });
    });
  }

  /* ------------------------------ MISC UI ------------------------------ */
  function emptyState(opts) {
    const o = Object.assign({ iconName: 'folder', title: 'Chưa có dữ liệu', text: '', action: '', tone: 'slate' }, opts || {});
    return '<div class="empty-state empty-' + o.tone + '"><div class="empty-icon">' + icon(o.iconName) + '</div><h3>' + esc(o.title) + '</h3>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + (o.action ? '<div class="empty-action">' + o.action + '</div>' : '') + '</div>';
  }
  function loadingState(text, rows) {
    return '<div class="loading-state" role="status" aria-live="polite"><div class="spinner" aria-hidden="true"></div><p>' + esc(text || 'Đang tải dữ liệu…') + '</p>' + (rows ? '<div class="skeleton-lines"><span></span><span></span><span></span></div>' : '') + '</div>';
  }
  function errorState(message, retryId) {
    return '<div class="empty-state empty-red"><div class="empty-icon">' + icon('alert') + '</div><h3>Không thể tải dữ liệu</h3><p>' + esc(message || 'Đã xảy ra lỗi không mong muốn.') + '</p>' + (retryId ? '<div class="empty-action"><button type="button" class="btn btn-outline" id="' + retryId + '">' + icon('refresh') + 'Thử lại</button></div>' : '') + '</div>';
  }
  function progressBar(percent, tone, label) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    const t = tone || (pct >= 100 ? 'green' : pct >= 50 ? 'blue' : pct > 0 ? 'gold' : 'slate');
    return '<div class="progress' + (label ? ' progress-labeled' : '') + '" role="progressbar" aria-label="' + esc(label || 'Tiến độ') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="progress-bar progress-' + t + '" style="width:' + pct + '%"></div></div>';
  }
  function donutChart(segments, opts) {
    const o = Object.assign({ size: 168, thickness: 22, centerTop: '', centerBottom: '' }, opts || {});
    const total = segments.reduce((sum, s) => sum + (Number(s.count) || 0), 0);
    const r = 50 - o.thickness / 2;
    const c = 2 * Math.PI * r;
    let offset = 0;
    const colors = { green: 'var(--green)', blue: 'var(--blue)', amber: 'var(--amber)', red: 'var(--red)', slate: 'var(--slate-400)', gold: 'var(--gold)' };
    const circles = total === 0 ? '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="' + o.thickness + '"/>' :
      segments.map((s) => {
        const len = (Number(s.count) || 0) / total * c;
        const dash = '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (colors[s.tone] || colors.blue) + '" stroke-width="' + o.thickness + '" stroke-dasharray="' + len + ' ' + (c - len) + '" stroke-dashoffset="' + (-offset) + '" stroke-linecap="butt" transform="rotate(-90 50 50)"><title>' + esc(s.label + ': ' + s.count) + '</title></circle>';
        offset += len;
        return dash;
      }).join('');
    return '<div class="donut-wrap"><svg class="donut" viewBox="0 0 100 100" width="' + o.size + '" height="' + o.size + '" role="img" aria-label="Biểu đồ vành khuyên">' + circles +
      '<text x="50" y="47" text-anchor="middle" class="donut-top">' + esc(o.centerTop) + '</text><text x="50" y="62" text-anchor="middle" class="donut-bottom">' + esc(o.centerBottom) + '</text></svg></div>';
  }
  function legendList(segments, totalCount) {
    const total = totalCount || segments.reduce((s, x) => s + (Number(x.count) || 0), 0) || 1;
    return '<ul class="legend-list">' + segments.map((s) => '<li><span class="legend-dot legend-' + (s.tone || 'blue') + '"></span><span class="legend-label">' + esc(s.label) + '</span><strong>' + fmtNumber(s.count) + '</strong><span class="legend-pct">' + Math.round((Number(s.count) || 0) * 100 / total) + '%</span></li>').join('') + '</ul>';
  }
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function iconButton(label, action, iconName, extraClass) {
    return '<button type="button" class="icon-btn ' + (extraClass || '') + '" aria-label="' + esc(label) + '" title="' + esc(label) + '" data-action="' + attr(action) + '">' + icon(iconName) + '</button>';
  }

  /* ------------------------------ NAV SHELL ------------------------------ */
  const PAGE_META = {
    'student-dashboard': { title: 'Tổng quan học tập', section: 'Không gian sinh viên', icon: 'dashboard' },
    'student-decision-tree': { title: 'Cây quyết định pháp lý', section: 'Học tập trực quan', icon: 'tree' },
    'student-contract-case': { title: 'Phân tích hợp đồng', section: 'Học tập trực quan', icon: 'contract' },
    'student-quiz': { title: 'Trắc nghiệm tình huống', section: 'Học tập trực quan', icon: 'quiz' },
    'student-exercise': { title: 'Bài tập & nộp bài', section: 'Đánh giá năng lực', icon: 'exercise' },
    'teacher-dashboard': { title: 'Tổng quan lớp học', section: 'Không gian giảng viên', icon: 'dashboard' },
    'teacher-case-manage': { title: 'Quản lý tình huống hợp đồng', section: 'Nội dung giảng dạy', icon: 'briefcase' },
    'teacher-topic-manage': { title: 'Quản lý lý thuyết', section: 'Nội dung giảng dạy', icon: 'book' },
    'teacher-exercise-build': { title: 'Thiết kế & chấm bài tập', section: 'Đánh giá năng lực', icon: 'exercise' },
    'teacher-analysis': { title: 'Phân tích lớp học', section: 'Phân tích dữ liệu', icon: 'barChart' },
    'admin-dashboard': { title: 'Tổng quan hệ thống', section: 'Quản trị hệ thống', icon: 'dashboard' },
    'admin-user': { title: 'Quản lý người dùng', section: 'Quản trị hệ thống', icon: 'users' },
    'admin-config': { title: 'Cấu hình & kho văn bản', section: 'Quản trị hệ thống', icon: 'config' },
    'profile': { title: 'Hồ sơ cá nhân', section: 'Tài khoản', icon: 'user' },
    'settings': { title: 'Cài đặt', section: 'Tài khoản', icon: 'settings' },
    'notifications': { title: 'Thông báo', section: 'Tài khoản', icon: 'bell' }
  };
  const NAV = {
    student: [
      { key: 'student-dashboard', label: 'Tổng quan', icon: 'dashboard', href: 'student-dashboard.html' },
      { section: 'Học tập trực quan' },
      { key: 'student-decision-tree', label: 'Cây quyết định', icon: 'tree', href: 'student-decision-tree.html' },
      { key: 'student-contract-case', label: 'Phân tích hợp đồng', icon: 'contract', href: 'student-contract-case.html' },
      { key: 'student-quiz', label: 'Trắc nghiệm tình huống', icon: 'quiz', href: 'student-quiz.html' },
      { section: 'Đánh giá' },
      { key: 'student-exercise', label: 'Bài tập & nộp bài', icon: 'exercise', href: 'student-exercise.html' },
      { section: 'Cá nhân' },
      { key: 'notifications', label: 'Thông báo', icon: 'bell', href: 'notifications.html', badge: true },
      { key: 'profile', label: 'Hồ sơ', icon: 'user', href: 'profile.html' },
      { key: 'settings', label: 'Cài đặt', icon: 'settings', href: 'settings.html' }
    ],
    teacher: [
      { key: 'teacher-dashboard', label: 'Tổng quan lớp học', icon: 'dashboard', href: 'teacher-dashboard.html' },
      { section: 'Nội dung giảng dạy' },
      { key: 'teacher-case-manage', label: 'Quản lý tình huống', icon: 'briefcase', href: 'teacher-case-manage.html' },
      { key: 'teacher-topic-manage', label: 'Quản lý lý thuyết', icon: 'book', href: 'teacher-topic-manage.html' },
      { key: 'teacher-exercise-build', label: 'Bài tập & chấm bài', icon: 'exercise', href: 'teacher-exercise-build.html' },
      { section: 'Phân tích' },
      { key: 'teacher-analysis', label: 'Phân tích lớp học', icon: 'barChart', href: 'teacher-analysis.html' },
      { section: 'Cá nhân' },
      { key: 'notifications', label: 'Thông báo', icon: 'bell', href: 'notifications.html', badge: true },
      { key: 'profile', label: 'Hồ sơ', icon: 'user', href: 'profile.html' },
      { key: 'settings', label: 'Cài đặt', icon: 'settings', href: 'settings.html' }
    ],
    admin: [
      { key: 'admin-dashboard', label: 'Tổng quan hệ thống', icon: 'dashboard', href: 'admin-dashboard.html' },
      { section: 'Quản trị' },
      { key: 'admin-user', label: 'Quản lý người dùng', icon: 'users', href: 'admin-user.html' },
      { key: 'admin-config', label: 'Cấu hình & văn bản', icon: 'config', href: 'admin-config.html' },
      { section: 'Cá nhân' },
      { key: 'notifications', label: 'Thông báo', icon: 'bell', href: 'notifications.html', badge: true },
      { key: 'profile', label: 'Hồ sơ', icon: 'user', href: 'profile.html' },
      { key: 'settings', label: 'Cài đặt', icon: 'settings', href: 'settings.html' }
    ]
  };

  async function buildShell(pageKey, user) {
    const meta = PAGE_META[pageKey] || { title: 'CaseLaw', section: '', icon: 'scale' };
    const sidebar = document.getElementById('sidebar');
    const topbar = document.getElementById('topbar');
    const items = NAV[user.role] || [];
    let unread = 0;
    try { unread = await CL.api.notifications.unreadCount(user); } catch (err) { unread = 0; }
    document.body.dataset.role = user.role;

    sidebar.innerHTML =
      '<div class="sidebar-head"><a class="brand" href="' + ROLE_HOME[user.role] + '" aria-label="CaseLaw — trang chủ không gian ' + esc(roleLabel(user.role)) + '"><span class="brand-mark">' + icon('scale') + '</span><span class="brand-text"><strong>CaseLaw</strong><em>Học luật bằng tư duy</em></span></a>' +
      '<button type="button" class="icon-btn sidebar-close" id="sidebarClose" aria-label="Đóng thanh điều hướng">' + icon('close') + '</button></div>' +
      '<div class="workspace-pill"><span class="workspace-dot"></span><div><span>' + esc(roleLabel(user.role)) + '</span><strong>' + esc(user.role === 'student' ? 'Không gian học tập' : user.role === 'teacher' ? 'Không gian giảng dạy' : 'Quản trị hệ thống') + '</strong></div></div>' +
      '<nav class="side-nav" aria-label="Điều hướng chính">' + items.map((it) => {
        if (it.section) return '<div class="nav-section">' + esc(it.section) + '</div>';
        const active = it.key === pageKey;
        const badgeHtml = it.badge && unread > 0 ? '<span class="nav-badge" data-nav-badge' + (unread > 99 ? ' data-overflow="1"' : '') + '>' + (unread > 99 ? '99+' : unread) + '</span>' : (it.badge ? '<span class="nav-badge" data-nav-badge hidden>0</span>' : '');
        return '<a class="nav-item' + (active ? ' is-active' : '') + '" href="' + it.href + '"' + (active ? ' aria-current="page"' : '') + ' data-nav-key="' + it.key + '">' + icon(it.icon) + '<span>' + esc(it.label) + '</span>' + badgeHtml + '</a>';
      }).join('') + '</nav>' +
      '<div class="sidebar-foot"><div class="sidebar-user">' + avatar(user, 'md') + '<div class="sidebar-user-info"><strong>' + esc(user.name) + '</strong><span>' + esc(roleLabel(user.role)) + (user.code ? ' · ' + esc(user.code) : '') + '</span></div><button type="button" class="icon-btn icon-btn-light" data-action="logout" aria-label="Đăng xuất" title="Đăng xuất">' + icon('logout') + '</button></div>' +
      '<a class="sidebar-public" href="index.html">' + icon('external') + 'Xem trang giới thiệu</a></div>';

    topbar.innerHTML =
      '<button type="button" class="icon-btn topbar-menu" id="topbarMenu" aria-label="Mở thanh điều hướng" aria-controls="sidebar" aria-expanded="false">' + icon('menu') + '</button>' +
      '<div class="topbar-crumbs"><span class="crumb-root">CaseLaw</span>' + icon('chevronRight') + '<span class="crumb-section">' + esc(meta.section) + '</span>' + icon('chevronRight') + '<strong>' + esc(meta.title) + '</strong></div>' +
      '<div class="topbar-actions">' +
      '<a class="topbar-bell" href="notifications.html" aria-label="Thông báo' + (unread ? ', ' + unread + ' chưa đọc' : '') + '">' + icon('bell') + '<span class="bell-badge" data-topbar-badge' + (unread ? '' : ' hidden') + '>' + (unread > 99 ? '99+' : unread) + '</span></a>' +
      '<div class="user-menu" id="userMenu"><button type="button" class="user-menu-btn" id="userMenuBtn" aria-haspopup="true" aria-expanded="false">' + avatar(user, 'sm') + '<span class="user-menu-name"><strong>' + esc(user.name) + '</strong><em>' + esc(roleLabel(user.role)) + '</em></span>' + icon('chevronDown', 'user-menu-caret') + '</button>' +
      '<div class="user-menu-pop" id="userMenuPop" role="menu">' +
      '<div class="user-pop-head">' + avatar(user, 'md') + '<div><strong>' + esc(user.name) + '</strong><span>' + esc(user.email) + '</span></div></div>' +
      '<a href="profile.html" role="menuitem">' + icon('user') + 'Hồ sơ cá nhân</a>' +
      '<a href="settings.html" role="menuitem">' + icon('settings') + 'Cài đặt giao diện</a>' +
      '<a href="notifications.html" role="menuitem">' + icon('bell') + 'Thông báo' + (unread ? '<span class="pop-badge">' + unread + '</span>' : '') + '</a>' +
      '<div class="pop-divider"></div>' +
      '<button type="button" role="menuitem" data-action="logout" class="pop-danger">' + icon('logout') + 'Đăng xuất</button>' +
      '</div></div></div>';

    const backdrop = document.getElementById('sidebarBackdrop');
    const body = document.body;
    const menuBtn = document.getElementById('topbarMenu');
    const mobile = matchMedia('(max-width: 1024px)');
    const main = document.querySelector('.app-main');
    function closeSidebar() {
      const wasOpen = body.classList.contains('sidebar-open');
      body.classList.remove('sidebar-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      main.inert = false;
      sidebar.inert = mobile.matches;
      if (wasOpen && mobile.matches) menuBtn.focus({ preventScroll: true });
    }
    function openSidebar() {
      body.classList.add('sidebar-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      sidebar.inert = false;
      main.inert = true;
      document.getElementById('sidebarClose').focus({ preventScroll: true });
    }
    closeSidebar();
    mobile.addEventListener('change', closeSidebar);
    if (menuBtn) menuBtn.addEventListener('click', () => { if (body.classList.contains('sidebar-open')) closeSidebar(); else openSidebar(); });
    const closeBtn = document.getElementById('sidebarClose');
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeSidebar);
    sidebar.querySelectorAll('.nav-item').forEach((a) => a.addEventListener('click', closeSidebar));

    const userBtn = document.getElementById('userMenuBtn');
    const userMenu = document.getElementById('userMenu');
    if (userBtn && userMenu) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = userMenu.classList.toggle('open');
        userBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => { if (!userMenu.contains(e.target)) { userMenu.classList.remove('open'); userBtn.setAttribute('aria-expanded', 'false'); } });
    }
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-action="logout"]');
      if (!trigger) return;
      e.preventDefault();
      logoutAndRedirect();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSidebar(); if (userMenu) { userMenu.classList.remove('open'); if (userBtn) userBtn.setAttribute('aria-expanded', 'false'); } } });
  }

  async function logoutAndRedirect() {
    try { await CL.api.auth.logout(); } catch (err) { /* ignore */ }
    window.location.href = 'login.html?loggedout=1';
  }

  async function refreshUnread(user) {
    try {
      const unread = await CL.api.notifications.unreadCount(user);
      document.querySelectorAll('[data-nav-badge]').forEach((el) => {
        if (unread > 0) { el.hidden = false; el.textContent = unread > 99 ? '99+' : String(unread); } else { el.hidden = true; el.textContent = '0'; }
      });
      const tb = document.querySelector('[data-topbar-badge]');
      if (tb) { tb.hidden = unread === 0; tb.textContent = unread > 99 ? '99+' : String(unread); }
      const pop = document.querySelector('.pop-badge');
      if (pop) { pop.hidden = unread === 0; pop.textContent = String(unread); }
      const bell = document.querySelector('.topbar-bell');
      if (bell) bell.setAttribute('aria-label', 'Thông báo' + (unread ? ', ' + unread + ' chưa đọc' : ''));
      return unread;
    } catch (err) { return 0; }
  }

  function showMaintenance(user) {
    const boot = document.getElementById('boot');
    if (boot) boot.remove();
    const shell = document.getElementById('appShell');
    if (shell) shell.remove();
    const settings = (CL.api && CL.api._settingsCache) || {};
    const wrap = document.createElement('div');
    wrap.className = 'maintenance-screen';
    wrap.innerHTML = '<div class="maintenance-card"><span class="brand-mark brand-mark-lg">' + icon('scale') + '</span><span class="eyebrow">CaseLaw · Bảo trì hệ thống</span><h1>Hệ thống đang được bảo trì</h1><p>' + esc((window.__CL_SETTINGS__ && window.__CL_SETTINGS__.maintenanceMessage) || 'CaseLaw đang nâng cấp để phục vụ tốt hơn. Vui lòng quay lại sau ít phút.') + '</p><div class="maintenance-user">' + avatar(user, 'sm') + '<span>Đăng nhập với tư cách <strong>' + esc(user.name) + '</strong> (' + esc(roleLabel(user.role)) + ')</span></div><div class="maintenance-actions"><button type="button" class="btn btn-primary" data-action="logout">' + icon('logout') + 'Đăng xuất</button><a class="btn btn-ghost" href="index.html">Về trang giới thiệu</a></div><small>Chỉ quản trị viên có thể truy cập trong thời gian bảo trì.</small></div>';
    document.body.appendChild(wrap);
    wrap.querySelector('[data-action="logout"]').addEventListener('click', logoutAndRedirect);
  }

  /* ------------------------------ GUEST CHROME ------------------------------ */
  function updateBrand(settings) {
    const name = settings.siteName || 'CaseLaw';
    const root = document.documentElement;
    const prev = root.dataset.brandName || 'CaseLaw';
    if (prev !== name && document.title) document.title = document.title.split(prev).join(name);
    root.dataset.brandName = name;
    document.querySelectorAll('.brand-text strong, .footer-brand h3, .crumb-root').forEach((el) => {
      el.textContent = name;
      el.title = name;
    });
    document.querySelectorAll('a.brand').forEach((link) => link.setAttribute('aria-label', name + ' — Trang chủ'));
    const desc = document.querySelector('.footer-brand p');
    if (desc) desc.textContent = settings.tagline;
    const course = document.querySelector('.footer-tags span:last-child');
    if (course) course.textContent = settings.courseName;
  }

  let currentGuestUser = null;
  function brandHTML(homeHref, light) {
    return '<a class="brand' + (light ? ' brand-light' : '') + '" href="' + (homeHref || 'index.html') + '" aria-label="CaseLaw — Trang chủ"><span class="brand-mark">' + icon('scale') + '</span><span class="brand-text"><strong>CaseLaw</strong><em>Học luật bằng tư duy</em></span></a>';
  }
  function renderGuestHeader(active, user) {
    currentGuestUser = user || null;
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const navItems = [
      { key: 'home', label: 'Trang chủ', href: 'index.html' },
      { key: 'visitor-tree', label: 'Cây quyết định mẫu', href: 'visitor-tree-preview.html' },
      { key: 'visitor-law', label: 'Hệ thống pháp luật', href: 'visitor-law-overview.html' },
      { key: 'methods', label: 'Phương pháp học', href: 'index.html#phuong-phap' }
    ];
    const actions = user
      ? '<a class="guest-user-chip" href="' + ROLE_HOME[user.role] + '">' + avatar(user, 'xs') + '<span>' + esc(user.name.split(' ').slice(-2).join(' ')) + '</span></a><a class="btn btn-primary btn-sm" href="' + ROLE_HOME[user.role] + '">Vào không gian học ' + icon('arrowRight') + '</a>'
      : '<a class="btn btn-ghost btn-sm guest-login-link" href="login.html">Đăng nhập</a><a class="btn btn-primary btn-sm" href="register.html">Bắt đầu học ' + icon('arrowRight') + '</a>';
    header.className = 'guest-header' + (active === 'home' ? ' is-overlay' : '');
    header.innerHTML = '<div class="container guest-header-inner">' + brandHTML('index.html') +
      '<nav class="guest-nav" id="guestNav" aria-label="Điều hướng công khai">' + navItems.map((it) => '<a href="' + it.href + '"' + (it.key === active ? ' class="is-active" aria-current="page"' : '') + '>' + esc(it.label) + '</a>').join('') + '</nav>' +
      '<div class="guest-actions">' + actions + '<button type="button" class="icon-btn guest-menu-btn" id="guestMenuBtn" aria-label="Mở menu" aria-expanded="false" aria-controls="guestNav">' + icon('menu') + '</button></div></div>';
    const btn = document.getElementById('guestMenuBtn');
    const nav = document.getElementById('guestNav');
    if (btn && nav) {
      function setOpen(open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
        btn.innerHTML = open ? icon('close') : icon('menu');
        if (open) nav.querySelector('a').focus({ preventScroll: true });
      }
      btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
      });
      document.addEventListener('click', (e) => {
        if (nav.classList.contains('open') && !e.composedPath().includes(btn)) setOpen(false);
      });
    }
    if (active === 'home') {
      const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }
  function renderGuestFooter() {
    const footer = document.getElementById('siteFooter');
    if (!footer) return;
    footer.className = 'guest-footer';
    footer.innerHTML = '<div class="container"><div class="footer-grid">' +
      '<div class="footer-brand"><span class="brand-mark brand-mark-light">' + icon('scale') + '</span><h3>CaseLaw</h3><p>Hệ thống hỗ trợ giảng dạy và học tập môn Pháp luật đại cương theo hướng trực quan, tình huống và lấy người học làm trung tâm.</p><div class="footer-tags"><span>BTL-16</span><span>CSE122</span><span>Pháp luật đại cương</span></div></div>' +
      '<div class="footer-col"><h4>Khám phá</h4><a href="index.html">Trang chủ</a><a href="index.html#phuong-phap">Bốn cách học trực quan</a><a href="visitor-tree-preview.html">Cây quyết định mẫu</a><a href="visitor-law-overview.html">Sơ đồ hệ thống pháp luật</a></div>' +
      '<div class="footer-col"><h4>Tài khoản</h4><a href="login.html">Đăng nhập</a><a href="register.html">Đăng ký sinh viên</a><a href="forgot-password.html">Quên mật khẩu</a><a href="login.html">Tài khoản minh họa</a></div>' +
      '<div class="footer-col"><h4>Nhóm thực hiện</h4><span class="footer-person"><strong>Hà Quốc Khánh</strong> · 2551271166</span><span class="footer-person"><strong>Lê Đình Tuyển</strong> · 2551271235</span><span class="footer-person"><strong>Tô Thế Lộc</strong> · 2551271175</span><span class="footer-class">Lớp 67ANM1 · Nhóm CaseLaw</span></div>' +
      '</div><div class="footer-bottom"><span>© 2026 CaseLaw · Đồ án học phần CSE122 — BTL-16.</span><span>Nội dung pháp lý phục vụ mục đích học tập, không thay thế tư vấn của luật sư hoặc cơ quan có thẩm quyền.</span></div></div>';
  }

  CL.ui = {
    icon, esc, attr, toDate, fmtDate, fmtDateTime, fmtTime, fmtInputDateTime, fromVnInput, fmtRelative,
    fmtNumber, fmtScore, fmtBytes, truncate, lines, initials, avatar, badge, statusBadge, roleLabel, roleBadge,
    scoreTone, scoreBadge, isPast, dueInfo, debounce, uid, safeNext, param,
    toast, openModal, closeModal, confirmDialog, emptyState, loadingState, errorState, progressBar,
    donutChart, legendList, downloadFile, iconButton,
    PAGE_META, NAV, ROLE_LABEL, ROLE_HOME, USER_STATUS, CASE_STATUS, TOPIC_STATUS, EXERCISE_STATUS,
    SUBMISSION_STATUS, RULE_STATUS, NOTIF_TYPE,
    buildShell, refreshUnread, logoutAndRedirect, showMaintenance,
    renderGuestHeader, renderGuestFooter, brandHTML, updateBrand
  };
})();
