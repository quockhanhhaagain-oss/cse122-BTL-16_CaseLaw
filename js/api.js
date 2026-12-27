/* CaseLaw — Lớp API mô phỏng (db.json + LocalStorage)
 * Toàn bộ nghiệp vụ chạy phía trình duyệt, không cần backend thật.
 * Dữ liệu gốc: db.json; dự phòng khi fetch lỗi: js/seed-fallback.js.
 */
(function () {
  'use strict';

  const CL = (window.CaseLaw = window.CaseLaw || {});
  const DB_VERSION = '1.0.0';
  const DB_KEY = 'caselaw.db.v1';
  const SESSION_KEY = 'caselaw.session.v1';
  const PREFS_KEY = 'caselaw.prefs.v1';
  const VN_TZ = 'Asia/Ho_Chi_Minh';
  const ARRAY_KEYS = [
    'users', 'courses', 'topics', 'lawBranches', 'rules', 'cases', 'decisionTrees',
    'exercises', 'quizzes', 'submissions', 'quizAttempts', 'progress', 'caseAnalyses',
    'notifications', 'activityLog', 'treeAttempts'
  ];
  const DEFAULT_SETTINGS = {
    siteName: 'CaseLaw',
    tagline: 'Hệ thống hỗ trợ giảng dạy và học tập môn Luật',
    courseName: 'Pháp luật đại cương',
    courseCode: 'LAW101',
    classCode: 'CSE122-67ANM01',
    term: 'Học kỳ 1 · 2026–2027',
    passScore: 5,
    allowRegistration: true,
    requireApproval: true,
    maintenanceMode: false,
    maintenanceMessage: 'Hệ thống đang bảo trì để nâng cấp. Vui lòng quay lại sau.',
    updatedAt: '2026-12-26T02:00:00+07:00'
  };
  const ROLES = ['student', 'teacher', 'admin'];
  const USER_STATUSES = ['active', 'pending', 'locked', 'rejected'];
  const CASE_STATUSES = ['draft', 'published', 'archived'];
  const TOPIC_STATUSES = ['draft', 'published', 'archived'];
  const EXERCISE_STATUSES = ['draft', 'published', 'closed', 'archived'];
  const RISKS = ['Thấp', 'Trung bình', 'Cao'];
  const PARTIES = ['partyA', 'partyB', 'none'];
  const NOTIFICATION_TYPES = ['info', 'assignment', 'grade', 'deadline', 'warning', 'grading', 'account'];
  const AUDIENCES = ['all', 'student', 'teacher', 'admin', 'user'];

  let state = null;
  let loadingPromise = null;

  class ApiError extends Error {
    constructor(message, code, details) {
      super(message);
      this.name = 'ApiError';
      this.code = code || 'ERROR';
      this.details = details || null;
    }
  }

  function fail(message, code, details) {
    throw new ApiError(message, code, details);
  }

  const clone = (v) => JSON.parse(JSON.stringify(v));
  const nowIso = () => new Date().toISOString();
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms == null ? 70 : ms));
  const normEmail = (v) => String(v || '').trim().toLowerCase();
  const asInt = (v) => Number.parseInt(v, 10);
  const cleanStr = (v) => String(v == null ? '' : v).trim();

  function nextId(arr) {
    return arr.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  }

  function normalize(db) {
    const out = clone(db);
    out.settings = Object.assign({}, DEFAULT_SETTINGS, out.settings || {});
    ARRAY_KEYS.forEach((key) => {
      if (!Array.isArray(out[key])) out[key] = [];
    });
    out.meta = Object.assign({ name: 'CaseLaw', version: DB_VERSION }, out.meta || {});
    out.meta.version = DB_VERSION;
    return out;
  }

  function persist() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (err) {
      fail('Không thể lưu dữ liệu vào trình duyệt (LocalStorage đầy hoặc bị chặn).', 'STORAGE');
    }
  }

  async function loadSeedFromSource() {
    // Các trình duyệt thường chặn fetch tệp cục bộ khi mở HTML trực tiếp.
    if (location.protocol === 'file:' && Array.isArray(window.CASELAW_SEED?.users)) {
      return clone(window.CASELAW_SEED);
    }
    try {
      const res = await fetch('db.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (!json || !Array.isArray(json.users)) throw new Error('Dữ liệu db.json không hợp lệ');
      return json;
    } catch (err) {
      if (window.CASELAW_SEED && Array.isArray(window.CASELAW_SEED.users)) {
        return clone(window.CASELAW_SEED);
      }
      fail('Không thể tải dữ liệu CaseLaw. Hãy kiểm tra tệp db.json hoặc js/seed-fallback.js.', 'LOAD');
    }
  }

  async function init(force) {
    if (state && !force) return state;
    if (loadingPromise && !force) return loadingPromise;
    loadingPromise = (async () => {
      if (!force) {
        try {
          const raw = localStorage.getItem(DB_KEY);
          if (raw) {
            const cached = JSON.parse(raw);
            if (cached && cached.meta && cached.meta.version === DB_VERSION && Array.isArray(cached.users)) {
              state = normalize(cached);
              return state;
            }
          }
        } catch (err) { /* bỏ qua cache hỏng, nạp lại từ seed */ }
      }
      const seed = await loadSeedFromSource();
      state = normalize(seed);
      persist();
      return state;
    })();
    try {
      return await loadingPromise;
    } finally {
      loadingPromise = null;
    }
  }

  async function ready() {
    if (!state) await init();
    return state;
  }

  function actorOf(actor) {
    if (actor && actor.id) return { id: actor.id, name: actor.name || 'Người dùng', role: actor.role || 'system' };
    const u = currentUserRaw();
    if (u) return { id: u.id, name: u.name, role: u.role };
    return { id: 0, name: 'Hệ thống', role: 'system' };
  }

  function logActivity(actor, action, type) {
    if (!state) return;
    const a = actorOf(actor);
    const entry = {
      id: nextId(state.activityLog),
      actorId: a.id, actorName: a.name, actorRole: a.role,
      action, type: type || 'system', createdAt: nowIso()
    };
    state.activityLog.unshift(entry);
    if (state.activityLog.length > 200) state.activityLog.length = 200;
  }

  function publicUser(u) {
    if (!u) return null;
    const copy = Object.assign({}, u);
    delete copy.password;
    return copy;
  }

  function currentUserRaw() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (!session || !session.userId || !state) return null;
      return state.users.find((u) => u.id === Number(session.userId)) || null;
    } catch (err) { return null; }
  }

  function setSession(userId) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, loggedInAt: nowIso() }));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function passwordIssue(pw) {
    const value = String(pw || '');
    if (value.length < 8) return 'Mật khẩu cần tối thiểu 8 ký tự.';
    if (!/[A-Za-zÀ-ỹ]/.test(value) || !/\d/.test(value)) return 'Mật khẩu cần có ít nhất một chữ cái và một chữ số.';
    return '';
  }

  function isEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  /* ============================== AUTH ============================== */
  const auth = {
    async current() {
      await ready();
      const u = currentUserRaw();
      if (!u) return null;
      if (u.status !== 'active') { clearSession(); return null; }
      return publicUser(u);
    },
    async login(email, password) {
      await ready();
      const mail = normEmail(email);
      const user = state.users.find((u) => normEmail(u.email) === mail);
      if (!user || user.password !== String(password || '')) {
        fail('Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.', 'INVALID');
      }
      if (user.status === 'pending') fail('Tài khoản của bạn đang chờ quản trị viên phê duyệt.', 'PENDING');
      if (user.status === 'rejected') fail('Đăng ký tài khoản đã bị từ chối. Vui lòng liên hệ quản trị viên.', 'REJECTED');
      if (user.status === 'locked') fail('Tài khoản đã bị tạm khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.', 'LOCKED');
      if (state.settings.maintenanceMode && user.role !== 'admin') {
        fail(state.settings.maintenanceMessage || 'Hệ thống đang bảo trì. Vui lòng quay lại sau.', 'MAINTENANCE');
      }
      user.lastActiveAt = nowIso();
      setSession(user.id);
      logActivity(user, 'Đăng nhập hệ thống', 'auth');
      persist();
      return publicUser(user);
    },
    async logout() {
      await ready();
      const u = currentUserRaw();
      if (u) {
        logActivity(u, 'Đăng xuất khỏi hệ thống', 'auth');
        persist();
      }
      clearSession();
    },
    async register(data) {
      await ready();
      if (!state.settings.allowRegistration) {
        fail('Hệ thống đang tạm đóng đăng ký tài khoản mới. Vui lòng quay lại sau.', 'FORBIDDEN');
      }
      const name = cleanStr(data.name);
      const email = normEmail(data.email);
      const code = cleanStr(data.code);
      const className = cleanStr(data.className);
      if (name.length < 3) fail('Họ và tên cần tối thiểu 3 ký tự.', 'INVALID');
      if (!isEmail(email)) fail('Địa chỉ email không đúng định dạng.', 'INVALID');
      if (state.users.some((u) => normEmail(u.email) === email)) fail('Email này đã được sử dụng cho một tài khoản khác.', 'CONFLICT');
      if (code && !/^[A-Za-z0-9]{6,12}$/.test(code)) fail('Mã sinh viên cần từ 6 đến 12 ký tự chữ và số.', 'INVALID');
      const pwErr = passwordIssue(data.password);
      if (pwErr) fail(pwErr, 'INVALID');
      const pending = !!state.settings.requireApproval;
      const now = nowIso();
      const user = {
        id: nextId(state.users), name, email, role: 'student',
        status: pending ? 'pending' : 'active',
        code: code || '', className: className || (state.courses[0] && state.courses[0].classCode) || '',
        phone: cleanStr(data.phone), bio: 'Sinh viên mới tham gia CaseLaw.',
        password: String(data.password), joinedAt: now, lastActiveAt: now
      };
      state.users.push(user);
      logActivity(user, 'Đăng ký tài khoản sinh viên mới', 'auth');
      if (!pending) setSession(user.id);
      persist();
      return { user: publicUser(user), pending };
    },
    async emailExists(email) {
      await ready();
      const u = state.users.find((x) => normEmail(x.email) === normEmail(email));
      return u ? { exists: true, name: u.name } : { exists: false };
    },
    async resetPassword(email, newPassword) {
      await ready();
      const u = state.users.find((x) => normEmail(x.email) === normEmail(email));
      if (!u) fail('Không tìm thấy tài khoản với email này.', 'NOT_FOUND');
      const pwErr = passwordIssue(newPassword);
      if (pwErr) fail(pwErr, 'INVALID');
      u.password = String(newPassword);
      logActivity(u, 'Đặt lại mật khẩu qua chức năng quên mật khẩu', 'auth');
      persist();
      return true;
    },
    async updateProfile(userId, patch) {
      await ready();
      const u = state.users.find((x) => x.id === Number(userId));
      if (!u) fail('Không tìm thấy người dùng.', 'NOT_FOUND');
      const name = patch.name != null ? cleanStr(patch.name) : u.name;
      if (name.length < 3) fail('Họ và tên cần tối thiểu 3 ký tự.', 'INVALID');
      const phone = patch.phone != null ? cleanStr(patch.phone) : u.phone;
      if (phone && !/^[0-9+\s().-]{8,20}$/.test(phone)) fail('Số điện thoại không hợp lệ.', 'INVALID');
      const bio = patch.bio != null ? cleanStr(patch.bio) : u.bio;
      if (bio.length > 400) fail('Giới thiệu bản thân tối đa 400 ký tự.', 'INVALID');
      u.name = name; u.phone = phone; u.bio = bio;
      if (patch.className != null) u.className = cleanStr(patch.className);
      logActivity(u, 'Cập nhật thông tin hồ sơ cá nhân', 'auth');
      persist();
      return publicUser(u);
    },
    async changePassword(userId, currentPw, newPw) {
      await ready();
      const u = state.users.find((x) => x.id === Number(userId));
      if (!u) fail('Không tìm thấy người dùng.', 'NOT_FOUND');
      if (u.password !== String(currentPw || '')) fail('Mật khẩu hiện tại không đúng.', 'INVALID');
      const pwErr = passwordIssue(newPw);
      if (pwErr) fail(pwErr, 'INVALID');
      if (currentPw === newPw) fail('Mật khẩu mới cần khác mật khẩu hiện tại.', 'INVALID');
      u.password = String(newPw);
      logActivity(u, 'Đổi mật khẩu đăng nhập', 'auth');
      persist();
      return true;
    },
    passwordIssue,
    isEmail
  };

  /* ============================== SETTINGS ============================== */
  const settings = {
    async get() { await ready(); return clone(state.settings); },
    async update(patch, actor) {
      await ready();
      const next = Object.assign({}, state.settings);
      const textFields = ['siteName', 'tagline', 'courseName', 'courseCode', 'classCode', 'term', 'maintenanceMessage'];
      textFields.forEach((key) => {
        if (patch[key] != null) {
          const val = cleanStr(patch[key]);
          if (!val) fail('Trường "' + key + '" không được để trống.', 'INVALID');
          if (val.length > 200) fail('Nội dung cấu hình quá dài.', 'INVALID');
          next[key] = val;
        }
      });
      if (patch.passScore != null) {
        const ps = cleanStr(patch.passScore) === '' ? NaN : Number(patch.passScore);
        if (!Number.isFinite(ps) || ps < 0 || ps > 10) fail('Điểm đạt phải nằm trong khoảng 0 đến 10.', 'INVALID');
        next.passScore = Math.round(ps * 10) / 10;
      }
      ['allowRegistration', 'requireApproval', 'maintenanceMode'].forEach((key) => {
        if (patch[key] != null) next[key] = !!patch[key];
      });
      next.updatedAt = nowIso();
      state.settings = next;
      logActivity(actor, 'Cập nhật cấu hình hệ thống', 'config');
      persist();
      return clone(next);
    }
  };

  /* ============================== USERS ============================== */
  const users = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.users.slice();
      if (f.role) rows = rows.filter((u) => u.role === f.role);
      if (f.status) rows = rows.filter((u) => u.status === f.status);
      if (f.search) {
        const q = String(f.search).toLowerCase().trim();
        rows = rows.filter((u) => [u.name, u.email, u.code, u.className].join(' ').toLowerCase().includes(q));
      }
      return rows.sort((a, b) => a.id - b.id).map(publicUser);
    },
    async get(id) {
      await ready();
      const u = state.users.find((x) => x.id === Number(id));
      return u ? publicUser(u) : null;
    },
    _validate(data, existing, isCreate) {
      const name = cleanStr(data.name != null ? data.name : (existing && existing.name));
      const email = normEmail(data.email != null ? data.email : (existing && existing.email));
      const role = cleanStr(data.role != null ? data.role : (existing && existing.role) || 'student');
      const status = cleanStr(data.status != null ? data.status : (existing && existing.status) || 'active');
      if (name.length < 3) fail('Họ và tên cần tối thiểu 3 ký tự.', 'INVALID');
      if (!isEmail(email)) fail('Địa chỉ email không đúng định dạng.', 'INVALID');
      if (!ROLES.includes(role)) fail('Vai trò không hợp lệ.', 'INVALID');
      if (!USER_STATUSES.includes(status)) fail('Trạng thái tài khoản không hợp lệ.', 'INVALID');
      const other = state.users.find((u) => normEmail(u.email) === email && (!existing || u.id !== existing.id));
      if (other) fail('Email này đã được sử dụng cho tài khoản khác.', 'CONFLICT');
      const code = cleanStr(data.code != null ? data.code : (existing && existing.code));
      const phone = cleanStr(data.phone != null ? data.phone : (existing && existing.phone));
      if (phone && !/^[0-9+\s().-]{8,20}$/.test(phone)) fail('Số điện thoại không hợp lệ.', 'INVALID');
      const className = cleanStr(data.className != null ? data.className : (existing && existing.className));
      const bio = cleanStr(data.bio != null ? data.bio : (existing && existing.bio));
      if (bio.length > 400) fail('Giới thiệu tối đa 400 ký tự.', 'INVALID');
      let password = existing ? existing.password : '';
      if (isCreate) {
        password = String(data.password || '');
        const err = passwordIssue(password);
        if (err) fail(err, 'INVALID');
      } else if (data.password) {
        const err = passwordIssue(data.password);
        if (err) fail(err, 'INVALID');
        password = String(data.password);
      }
      return { name, email, role, status, code, phone, className, bio, password };
    },
    _guardAdminChange(target, next) {
      const wasActiveAdmin = target.role === 'admin' && target.status === 'active';
      const staysActiveAdmin = next.role === 'admin' && next.status === 'active';
      if (wasActiveAdmin && !staysActiveAdmin) {
        const others = state.users.filter((u) => u.id !== target.id && u.role === 'admin' && u.status === 'active');
        if (others.length === 0) fail('Hệ thống cần có ít nhất một quản trị viên đang hoạt động.', 'INVALID');
      }
    },
    async create(data, actor) {
      await ready();
      const v = users._validate(data || {}, null, true);
      const now = nowIso();
      const user = Object.assign({ id: nextId(state.users), joinedAt: now, lastActiveAt: now }, v);
      state.users.push(user);
      logActivity(actor, 'Tạo tài khoản ' + user.name + ' (' + user.role + ')', 'user');
      persist();
      return publicUser(user);
    },
    async update(id, patch, actor) {
      await ready();
      const target = state.users.find((u) => u.id === Number(id));
      if (!target) fail('Không tìm thấy người dùng.', 'NOT_FOUND');
      const v = users._validate(Object.assign({}, target, patch || {}), target, false);
      users._guardAdminChange(target, v);
      Object.assign(target, v);
      logActivity(actor, 'Cập nhật tài khoản ' + target.name, 'user');
      persist();
      return publicUser(target);
    },
    async setStatus(id, status, actor) {
      if (!USER_STATUSES.includes(status)) fail('Trạng thái không hợp lệ.', 'INVALID');
      return users.update(id, { status }, actor);
    },
    async delete(id, actor) {
      await ready();
      const target = state.users.find((u) => u.id === Number(id));
      if (!target) fail('Không tìm thấy người dùng.', 'NOT_FOUND');
      const a = actorOf(actor);
      if (a.id === target.id) fail('Bạn không thể xóa tài khoản đang đăng nhập.', 'FORBIDDEN');
      const activeAdmins = state.users.filter((u) => u.role === 'admin' && u.status === 'active');
      if (target.role === 'admin' && target.status === 'active' && activeAdmins.length <= 1) {
        fail('Không thể xóa quản trị viên đang hoạt động cuối cùng.', 'FORBIDDEN');
      }
      state.users = state.users.filter((u) => u.id !== target.id);
      state.submissions = state.submissions.filter((s) => s.studentId !== target.id);
      state.quizAttempts = state.quizAttempts.filter((s) => s.studentId !== target.id);
      state.progress = state.progress.filter((s) => s.studentId !== target.id);
      state.caseAnalyses = state.caseAnalyses.filter((s) => s.studentId !== target.id);
      state.treeAttempts = state.treeAttempts.filter((s) => s.userId !== target.id);
      state.notifications = state.notifications.filter((n) => !(n.audience === 'user' && n.userId === target.id));
      state.notifications.forEach((n) => { n.readBy = (n.readBy || []).filter((uid) => uid !== target.id); });
      logActivity(a, 'Xóa tài khoản ' + target.name + ' và dữ liệu học tập liên quan', 'user');
      persist();
      return true;
    }
  };

  /* ============================== LAW BRANCHES & RULES ============================== */
  const lawBranches = {
    async list() { await ready(); return clone(state.lawBranches); }
  };

  function ruleReferenceCount(ruleId) {
    const id = Number(ruleId);
    let count = state.topics.filter((t) => (t.ruleIds || []).includes(id)).length;
    state.quizzes.forEach((q) => {
      count += q.questions.filter((item) => item.ruleId === id).length;
    });
    state.cases.forEach((c) => (c.clauses || []).forEach((cl) => {
      if (cl.ruleId === id || (cl.extraRuleIds || []).includes(id)) count += 1;
    }));
    return count;
  }

  const rules = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.rules.slice();
      if (f.status) rows = rows.filter((r) => r.status === f.status);
      if (f.branchId) rows = rows.filter((r) => r.branchId === f.branchId);
      if (f.search) {
        const q = String(f.search).toLowerCase().trim();
        rows = rows.filter((r) => [r.article, r.title, r.document, r.content, (r.keywords || []).join(' ')].join(' ').toLowerCase().includes(q));
      }
      return rows.sort((a, b) => a.id - b.id).map((r) => Object.assign(clone(r), { referenceCount: ruleReferenceCount(r.id) }));
    },
    async get(id) {
      await ready();
      const r = state.rules.find((x) => x.id === Number(id));
      return r ? clone(r) : null;
    },
    _validate(data, existing) {
      const article = cleanStr(data.article != null ? data.article : existing && existing.article);
      const title = cleanStr(data.title != null ? data.title : existing && existing.title);
      const document = cleanStr(data.document != null ? data.document : existing && existing.document);
      const content = cleanStr(data.content != null ? data.content : existing && existing.content);
      const branchId = cleanStr(data.branchId != null ? data.branchId : existing && existing.branchId);
      const status = cleanStr(data.status != null ? data.status : (existing && existing.status) || 'active');
      if (!article) fail('Số hiệu điều luật không được để trống (ví dụ: Điều 351).', 'INVALID');
      if (!title) fail('Tên điều luật không được để trống.', 'INVALID');
      if (!document) fail('Tên văn bản pháp luật không được để trống.', 'INVALID');
      if (content.length < 20) fail('Nội dung điều luật cần tối thiểu 20 ký tự.', 'INVALID');
      if (!state.lawBranches.some((b) => b.id === branchId && b.kind === 'branch')) fail('Ngành luật áp dụng không hợp lệ.', 'INVALID');
      if (!['active', 'inactive'].includes(status)) fail('Trạng thái điều luật không hợp lệ.', 'INVALID');
      let keywords = data.keywords != null ? data.keywords : (existing && existing.keywords) || [];
      if (typeof keywords === 'string') keywords = keywords.split(',').map((k) => k.trim()).filter(Boolean);
      if (!Array.isArray(keywords)) keywords = [];
      keywords = keywords.map((k) => cleanStr(k)).filter(Boolean).slice(0, 12);
      return { article, title, document, content, branchId, status, keywords };
    },
    async create(data, actor) {
      await ready();
      const v = rules._validate(data || {}, null);
      const rule = Object.assign({ id: nextId(state.rules), updatedAt: nowIso() }, v);
      state.rules.push(rule);
      logActivity(actor, 'Bổ sung ' + rule.article + ' — ' + rule.title + ' vào kho văn bản', 'rule');
      persist();
      return clone(rule);
    },
    async update(id, patch, actor) {
      await ready();
      const target = state.rules.find((r) => r.id === Number(id));
      if (!target) fail('Không tìm thấy điều luật.', 'NOT_FOUND');
      const v = rules._validate(Object.assign({}, target, patch || {}), target);
      Object.assign(target, v, { updatedAt: nowIso() });
      logActivity(actor, 'Cập nhật ' + target.article + ' — ' + target.title, 'rule');
      persist();
      return clone(target);
    },
    async delete(id, actor) {
      await ready();
      const target = state.rules.find((r) => r.id === Number(id));
      if (!target) fail('Không tìm thấy điều luật.', 'NOT_FOUND');
      const refs = ruleReferenceCount(target.id);
      if (refs > 0) {
        fail('Không thể xóa: điều luật có ' + refs + ' dẫn chiếu trong học liệu. Hãy chuyển sang trạng thái "Ngừng áp dụng" nếu cần.', 'IN_USE');
      }
      state.rules = state.rules.filter((r) => r.id !== target.id);
      logActivity(actor, 'Xóa ' + target.article + ' khỏi kho văn bản', 'rule');
      persist();
      return true;
    }
  };

  /* ============================== TOPICS ============================== */
  const topics = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.topics.slice();
      if (f.status) rows = rows.filter((t) => t.status === f.status);
      if (f.search) {
        const q = String(f.search).toLowerCase().trim();
        rows = rows.filter((t) => [t.title, t.summary, t.content].join(' ').toLowerCase().includes(q));
      }
      return rows.sort((a, b) => (a.order || 0) - (b.order || 0)).map(clone);
    },
    async get(id) {
      await ready();
      const t = state.topics.find((x) => x.id === Number(id));
      return t ? clone(t) : null;
    },
    _lines(v) {
      if (Array.isArray(v)) return v.map(cleanStr).filter(Boolean);
      return String(v || '').split(/\r?\n/).map((s) => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
    },
    _validate(data, existing) {
      const title = cleanStr(data.title != null ? data.title : existing && existing.title);
      const summary = cleanStr(data.summary != null ? data.summary : existing && existing.summary);
      const content = cleanStr(data.content != null ? data.content : existing && existing.content);
      const status = cleanStr(data.status != null ? data.status : (existing && existing.status) || 'draft');
      if (title.length < 5) fail('Tên chương cần tối thiểu 5 ký tự.', 'INVALID');
      if (summary.length < 10) fail('Tóm tắt chương cần tối thiểu 10 ký tự.', 'INVALID');
      if (content.length < 40) fail('Nội dung lý thuyết cần tối thiểu 40 ký tự.', 'INVALID');
      if (!TOPIC_STATUSES.includes(status)) fail('Trạng thái chương không hợp lệ.', 'INVALID');
      let order = data.order != null ? asInt(data.order) : (existing ? existing.order : 0);
      if (!Number.isFinite(order) || order < 0) order = existing ? existing.order : (state.topics.length + 1);
      let duration = data.duration != null ? Number(data.duration) : (existing ? existing.duration : 2);
      if (!Number.isFinite(duration) || duration < 1 || duration > 12) fail('Thời lượng chương phải từ 1 đến 12 giờ.', 'INVALID');
      const objectives = topics._lines(data.objectives != null ? data.objectives : (existing && existing.objectives));
      const keyPoints = topics._lines(data.keyPoints != null ? data.keyPoints : (existing && existing.keyPoints));
      if (objectives.length < 1) fail('Cần ít nhất một mục tiêu học tập.', 'INVALID');
      if (keyPoints.length < 1) fail('Cần ít nhất một ý chính cần ghi nhớ.', 'INVALID');
      let ruleIds = data.ruleIds != null ? data.ruleIds : ((existing && existing.ruleIds) || []);
      if (!Array.isArray(ruleIds)) ruleIds = [];
      ruleIds = ruleIds.map(Number).filter((id) => state.rules.some((r) => r.id === id));
      return { title, summary, content, status, order, duration, objectives, keyPoints, ruleIds };
    },
    _refs(id) {
      const names = [];
      if (state.cases.some((c) => c.topicId === id)) names.push('tình huống hợp đồng');
      if (state.exercises.some((e) => e.topicId === id)) names.push('bài tập');
      if (state.quizzes.some((q) => q.topicId === id)) names.push('bộ trắc nghiệm');
      if (state.decisionTrees.some((t) => t.topicId === id)) names.push('cây quyết định');
      return names;
    },
    async create(data, actor) {
      await ready();
      const v = topics._validate(data || {}, null);
      if (!v.order) v.order = state.topics.reduce((m, t) => Math.max(m, t.order || 0), 0) + 1;
      const now = nowIso();
      const topic = Object.assign({ id: nextId(state.topics), updatedAt: now }, v);
      state.topics.push(topic);
      logActivity(actor, 'Tạo chương lý thuyết "' + topic.title + '"', 'topic');
      persist();
      return clone(topic);
    },
    async update(id, patch, actor) {
      await ready();
      const target = state.topics.find((t) => t.id === Number(id));
      if (!target) fail('Không tìm thấy chương lý thuyết.', 'NOT_FOUND');
      const v = topics._validate(Object.assign({}, target, patch || {}), target);
      Object.assign(target, v, { updatedAt: nowIso() });
      logActivity(actor, 'Cập nhật chương lý thuyết "' + target.title + '"', 'topic');
      persist();
      return clone(target);
    },
    async delete(id, actor) {
      await ready();
      const target = state.topics.find((t) => t.id === Number(id));
      if (!target) fail('Không tìm thấy chương lý thuyết.', 'NOT_FOUND');
      const refs = topics._refs(target.id);
      if (refs.length || state.progress.some((p) => p.topicId === target.id && p.percent > 0)) {
        fail('Không thể xóa chương đang được sử dụng bởi ' + (refs.join(', ') || 'tiến độ học tập') + '. Hãy chuyển chương sang trạng thái "Lưu trữ".', 'IN_USE');
      }
      state.topics = state.topics.filter((t) => t.id !== target.id);
      state.progress = state.progress.filter((p) => p.topicId !== target.id);
      logActivity(actor, 'Xóa chương lý thuyết "' + target.title + '"', 'topic');
      persist();
      return true;
    }
  };

  /* ============================== CASES ============================== */
  function normalizeClause(cl, caseId, index, existingIds) {
    const title = cleanStr(cl.title);
    const text = cleanStr(cl.text);
    if (!title) fail('Điều khoản thứ ' + (index + 1) + ' cần có tiêu đề.', 'INVALID');
    if (text.length < 10) fail('Nội dung điều khoản "' + (title || index + 1) + '" cần tối thiểu 10 ký tự.', 'INVALID');
    let id = cleanStr(cl.id);
    if (!id) {
      let n = index + 1;
      do { id = 'cl-' + caseId + '-' + n; n += 1; } while (existingIds.has(id));
    }
    existingIds.add(id);
    const risk = RISKS.includes(cl.risk) ? cl.risk : (cl.risk === 'medium' ? 'Trung bình' : cl.risk === 'high' ? 'Cao' : 'Thấp');
    const ruleId = cl.ruleId ? Number(cl.ruleId) : null;
    if (ruleId != null && !state.rules.some((r) => r.id === ruleId)) fail('Điều luật dẫn chiếu của "' + title + '" không tồn tại.', 'INVALID');
    let extraRuleIds = Array.isArray(cl.extraRuleIds) ? cl.extraRuleIds.map(Number).filter((n) => state.rules.some((r) => r.id === n)) : [];
    extraRuleIds = Array.from(new Set(extraRuleIds)).filter((n) => n !== ruleId);
    let liabilities = cl.liabilities;
    if (typeof liabilities === 'string') liabilities = liabilities.split(',').map((s) => s.trim()).filter(Boolean);
    if (!Array.isArray(liabilities)) liabilities = [];
    liabilities = Array.from(new Set(liabilities.map(cleanStr).filter(Boolean)));
    const sugIn = cl.suggested || {};
    const violated = !!sugIn.violated;
    const party = violated ? (['partyA', 'partyB'].includes(sugIn.party) ? sugIn.party : 'partyA') : 'none';
    let sugLiabilities = sugIn.liabilities;
    if (typeof sugLiabilities === 'string') sugLiabilities = sugLiabilities.split(',').map((s) => s.trim()).filter(Boolean);
    if (!Array.isArray(sugLiabilities)) sugLiabilities = [];
    sugLiabilities = Array.from(new Set(sugLiabilities.map(cleanStr).filter(Boolean)));
    if (violated && (!sugLiabilities.length || sugLiabilities.some((v) => !CASE_LIABILITY_OPTIONS.includes(v)))) {
      fail('Chọn trách nhiệm pháp lý trong đáp án mẫu cho điều khoản “' + title + '”.', 'INVALID');
    }
    const suggested = {
      violated, party,
      explanation: cleanStr(sugIn.explanation) || 'Giảng viên chưa cập nhật đáp án mẫu cho điều khoản này.',
      liabilities: violated ? sugLiabilities : []
    };
    return {
      id, code: cleanStr(cl.code) || ('Điều ' + (index + 1)), title, text, ruleId, extraRuleIds, risk, liabilities, suggested
    };
  }

  function validateCasePayload(data, existing, caseId) {
    const title = cleanStr(data.title != null ? data.title : existing && existing.title);
    const type = cleanStr(data.type != null ? data.type : (existing && existing.type) || 'Hợp đồng dân sự');
    const topicId = data.topicId != null ? Number(data.topicId) : (existing ? existing.topicId : null);
    const branchId = cleanStr(data.branchId != null ? data.branchId : (existing && existing.branchId) || 'luat-dan-su');
    const difficulty = cleanStr(data.difficulty != null ? data.difficulty : (existing && existing.difficulty) || 'Cơ bản');
    const status = cleanStr(data.status != null ? data.status : (existing && existing.status) || 'draft');
    const contractTitle = cleanStr(data.contractTitle != null ? data.contractTitle : existing && existing.contractTitle);
    const parties = data.parties || (existing && existing.parties) || {};
    const partyA = cleanStr(parties.partyA);
    const partyB = cleanStr(parties.partyB);
    const summary = cleanStr(data.summary != null ? data.summary : existing && existing.summary);
    const scenario = cleanStr(data.scenario != null ? data.scenario : existing && existing.scenario);
    if (title.length < 5) fail('Tên tình huống cần tối thiểu 5 ký tự.', 'INVALID');
    if (!['Hợp đồng dân sự', 'Hợp đồng thương mại', 'Hợp đồng dịch vụ', 'Hợp đồng lao động'].includes(type)) fail('Loại hợp đồng không hợp lệ.', 'INVALID');
    if (!state.topics.some((t) => t.id === topicId)) fail('Chương lý thuyết liên kết không hợp lệ.', 'INVALID');
    if (!state.lawBranches.some((b) => b.id === branchId && b.kind === 'branch')) fail('Ngành luật không hợp lệ.', 'INVALID');
    if (!['Cơ bản', 'Trung bình', 'Nâng cao'].includes(difficulty)) fail('Độ khó không hợp lệ.', 'INVALID');
    if (!CASE_STATUSES.includes(status)) fail('Trạng thái tình huống không hợp lệ.', 'INVALID');
    if (contractTitle.length < 5) fail('Tên hợp đồng cần tối thiểu 5 ký tự.', 'INVALID');
    if (partyA.length < 3 || partyB.length < 3) fail('Cần nhập đầy đủ thông tin Bên A và Bên B.', 'INVALID');
    if (summary.length < 20) fail('Tóm tắt tình huống cần tối thiểu 20 ký tự.', 'INVALID');
    if (scenario.length < 50) fail('Diễn biến tình huống cần tối thiểu 50 ký tự.', 'INVALID');
    const clausesIn = data.clauses != null ? data.clauses : (existing && existing.clauses) || [];
    if (!Array.isArray(clausesIn) || clausesIn.length < 1) fail('Tình huống cần có ít nhất một điều khoản hợp đồng.', 'INVALID');
    const existingIds = new Set(clausesIn.map((cl) => cleanStr(cl.id)).filter(Boolean));
    const clauses = clausesIn.map((cl, i) => normalizeClause(cl, caseId || 'new', i, existingIds));
    return { title, type, topicId, branchId, difficulty, status, contractTitle, parties: { partyA, partyB }, summary, scenario, clauses };
  }

  function caseRefs(id) {
    const refs = [];
    const ex = state.exercises.filter((e) => e.caseId === id).length;
    const dt = state.decisionTrees.filter((t) => t.caseId === id).length;
    const ca = state.caseAnalyses.filter((a) => a.caseId === id).length;
    if (ex) refs.push(ex + ' bài tập');
    if (dt) refs.push(dt + ' cây quyết định');
    if (ca) refs.push(ca + ' lượt phân tích của sinh viên');
    return refs;
  }

  const cases = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.cases.slice();
      if (f.status) rows = rows.filter((c) => c.status === f.status);
      if (f.topicId) rows = rows.filter((c) => c.topicId === Number(f.topicId));
      if (f.type) rows = rows.filter((c) => c.type === f.type);
      if (f.search) {
        const q = String(f.search).toLowerCase().trim();
        rows = rows.filter((c) => [c.title, c.contractTitle, c.summary, c.type, c.parties && c.parties.partyA, c.parties && c.parties.partyB].join(' ').toLowerCase().includes(q));
      }
      return rows.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).map(clone);
    },
    async get(id) {
      await ready();
      const c = state.cases.find((x) => x.id === Number(id));
      return c ? clone(c) : null;
    },
    async create(data, actor) {
      await ready();
      const id = nextId(state.cases);
      const v = validateCasePayload(data || {}, null, id);
      const now = nowIso();
      const a = actorOf(actor);
      const item = Object.assign({ id, authorId: a.id, createdAt: now, updatedAt: now }, v);
      state.cases.push(item);
      logActivity(actor, 'Tạo tình huống hợp đồng "' + item.title + '"', 'case');
      persist();
      return clone(item);
    },
    async update(id, patch, actor) {
      await ready();
      const target = state.cases.find((c) => c.id === Number(id));
      if (!target) fail('Không tìm thấy tình huống.', 'NOT_FOUND');
      const merged = Object.assign({}, target, patch || {});
      const v = validateCasePayload(merged, target, target.id);
      Object.assign(target, v, { updatedAt: nowIso() });
      logActivity(actor, 'Cập nhật tình huống "' + target.title + '"', 'case');
      persist();
      return clone(target);
    },
    async delete(id, actor) {
      await ready();
      const target = state.cases.find((c) => c.id === Number(id));
      if (!target) fail('Không tìm thấy tình huống.', 'NOT_FOUND');
      const refs = caseRefs(target.id);
      if (refs.length) {
        fail('Không thể xóa: tình huống đang được dùng trong ' + refs.join(', ') + '. Hãy chuyển sang trạng thái "Lưu trữ" để bảo toàn dữ liệu.', 'IN_USE');
      }
      state.cases = state.cases.filter((c) => c.id !== target.id);
      logActivity(actor, 'Xóa tình huống "' + target.title + '"', 'case');
      persist();
      return true;
    }
  };

  /* ============================== DECISION TREES ============================== */
  const trees = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.decisionTrees.slice();
      if (f.publishedOnly) rows = rows.filter((t) => t.status === 'published');
      if (f.includePreview === false) rows = rows.filter((t) => !t.isPreview);
      if (f.onlyPreview) rows = rows.filter((t) => t.isPreview);
      return rows.map(clone);
    },
    async get(id) {
      await ready();
      const t = state.decisionTrees.find((x) => x.id === id);
      return t ? clone(t) : null;
    },
    async attempts(userId) {
      await ready();
      return state.treeAttempts.filter((a) => a.userId === Number(userId)).sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).map(clone);
    },
    async saveAttempt(treeId, userId, payload) {
      await ready();
      const tree = state.decisionTrees.find((t) => t.id === treeId);
      if (!tree) fail('Không tìm thấy cây quyết định.', 'NOT_FOUND');
      const attempt = {
        id: nextId(state.treeAttempts), treeId, userId: Number(userId),
        outcome: (payload && payload.outcome) || 'unknown',
        resultNodeId: (payload && payload.resultNodeId) || '',
        resultTitle: (payload && payload.title) || '',
        steps: (payload && payload.steps) || 0,
        path: (payload && payload.path) || [],
        completedAt: nowIso()
      };
      state.treeAttempts.unshift(attempt);
      state.treeAttempts = state.treeAttempts.slice(0, 100);
      const u = state.users.find((x) => x.id === Number(userId));
      if (u) logActivity(u, 'Hoàn thành cây quyết định "' + tree.title + '"', 'tree');
      persist();
      return clone(attempt);
    }
  };

  /* ============================== EXERCISES ============================== */
  const exercises = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.exercises.slice();
      if (f.status) rows = rows.filter((e) => e.status === f.status);
      if (f.statuses) rows = rows.filter((e) => f.statuses.includes(e.status));
      return rows.sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0)).map(clone);
    },
    async get(id) {
      await ready();
      const e = state.exercises.find((x) => x.id === Number(id));
      return e ? clone(e) : null;
    },
    _validate(data, existing) {
      const title = cleanStr(data.title != null ? data.title : existing && existing.title);
      const description = cleanStr(data.description != null ? data.description : existing && existing.description);
      const status = cleanStr(data.status != null ? data.status : (existing && existing.status) || 'draft');
      const caseId = data.caseId != null && data.caseId !== '' ? Number(data.caseId) : (existing ? existing.caseId : null);
      const topicId = data.topicId != null && data.topicId !== '' ? Number(data.topicId) : (existing ? existing.topicId : null);
      const dueDate = data.dueDate != null ? data.dueDate : (existing && existing.dueDate);
      const maxScore = data.maxScore != null ? Number(data.maxScore) : (existing ? existing.maxScore : 10);
      const allowLate = data.allowLate != null ? !!data.allowLate : (existing ? !!existing.allowLate : false);
      if (title.length < 5) fail('Tên bài tập cần tối thiểu 5 ký tự.', 'INVALID');
      if (description.length < 20) fail('Đề bài cần tối thiểu 20 ký tự.', 'INVALID');
      if (!EXERCISE_STATUSES.includes(status)) fail('Trạng thái bài tập không hợp lệ.', 'INVALID');
      if (!caseId || !state.cases.some((c) => c.id === caseId)) fail('Hãy chọn tình huống hợp đồng cho bài tập.', 'INVALID');
      if (!topicId || !state.topics.some((t) => t.id === topicId)) fail('Hãy chọn chương lý thuyết liên kết.', 'INVALID');
      const due = dueDate ? new Date(dueDate) : null;
      if (!due || Number.isNaN(due.getTime())) fail('Hạn nộp không hợp lệ.', 'INVALID');
      if (!Number.isFinite(maxScore) || maxScore < 1 || maxScore > 100) fail('Thang điểm phải từ 1 đến 100.', 'INVALID');
      const cleanList = (v) => {
        if (Array.isArray(v)) return v.map(cleanStr).filter(Boolean);
        return String(v || '').split(/\r?\n/).map((s) => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
      };
      const requirements = cleanList(data.requirements != null ? data.requirements : (existing && existing.requirements));
      if (requirements.length < 1) fail('Cần ít nhất một yêu cầu của đề bài.', 'INVALID');
      let rubric = data.rubric != null ? data.rubric : ((existing && existing.rubric) || []);
      if (typeof rubric === 'string' || !Array.isArray(rubric)) rubric = [];
      rubric = rubric.map((r) => ({ criterion: cleanStr(r.criterion), points: Number(r.points) || 0 })).filter((r) => r.criterion);
      if (rubric.some((r) => !Number.isFinite(r.points) || r.points <= 0) || rubric.reduce((sum, r) => sum + r.points, 0) > maxScore + 0.0001) {
        fail('Điểm mỗi tiêu chí phải dương và tổng điểm không được vượt quá thang điểm.', 'INVALID');
      }
      if (existing && maxScore !== existing.maxScore && state.submissions.some((s) => s.exerciseId === existing.id && s.score != null)) {
        fail('Bài tập đã có điểm. Hãy giữ nguyên thang điểm để bảo toàn kết quả.', 'IN_USE');
      }
      return { title, description, status, caseId, topicId, dueDate: due.toISOString(), maxScore: Math.round(maxScore * 10) / 10, allowLate, requirements, rubric };
    },
    async create(data, actor) {
      await ready();
      const v = exercises._validate(data || {}, null);
      const now = nowIso();
      const a = actorOf(actor);
      const item = Object.assign({ id: nextId(state.exercises), authorId: a.id, createdAt: now, updatedAt: now }, v);
      state.exercises.push(item);
      logActivity(actor, 'Tạo bài tập "' + item.title + '"', 'exercise');
      persist();
      return clone(item);
    },
    async update(id, patch, actor) {
      await ready();
      const target = state.exercises.find((e) => e.id === Number(id));
      if (!target) fail('Không tìm thấy bài tập.', 'NOT_FOUND');
      const v = exercises._validate(Object.assign({}, target, patch || {}), target);
      Object.assign(target, v, { updatedAt: nowIso() });
      logActivity(actor, 'Cập nhật bài tập "' + target.title + '"', 'exercise');
      persist();
      return clone(target);
    },
    async delete(id, actor) {
      await ready();
      const target = state.exercises.find((e) => e.id === Number(id));
      if (!target) fail('Không tìm thấy bài tập.', 'NOT_FOUND');
      const subs = state.submissions.filter((s) => s.exerciseId === target.id).length;
      if (subs > 0) fail('Không thể xóa: bài tập đã có ' + subs + ' bài nộp của sinh viên. Hãy chuyển sang trạng thái "Lưu trữ".', 'IN_USE');
      state.exercises = state.exercises.filter((e) => e.id !== target.id);
      logActivity(actor, 'Xóa bài tập "' + target.title + '"', 'exercise');
      persist();
      return true;
    }
  };

  /* ============================== SUBMISSIONS ============================== */
  function pushNotification(data) {
    const n = {
      id: nextId(state.notifications),
      title: data.title, message: data.message, type: data.type || 'info',
      audience: data.audience || 'all', createdAt: nowIso(),
      link: data.link || '', readBy: data.readBy || []
    };
    if (data.audience === 'user') n.userId = Number(data.userId);
    state.notifications.unshift(n);
    return n;
  }

  const submissions = {
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.submissions.slice();
      if (f.exerciseId) rows = rows.filter((s) => s.exerciseId === Number(f.exerciseId));
      if (f.studentId) rows = rows.filter((s) => s.studentId === Number(f.studentId));
      if (f.status) rows = rows.filter((s) => s.status === f.status);
      if (f.statuses) rows = rows.filter((s) => f.statuses.includes(s.status));
      return rows.sort((a, b) => new Date(b.updatedAt || b.submittedAt || 0) - new Date(a.updatedAt || a.submittedAt || 0)).map(clone);
    },
    async get(id) {
      await ready();
      const s = state.submissions.find((x) => x.id === Number(id));
      return s ? clone(s) : null;
    },
    async getForStudent(exerciseId, studentId) {
      await ready();
      const s = state.submissions.find((x) => x.exerciseId === Number(exerciseId) && x.studentId === Number(studentId));
      return s ? clone(s) : null;
    },
    _exerciseAvailable(ex, allowClosed) {
      if (!ex) fail('Không tìm thấy bài tập.', 'NOT_FOUND');
      if (ex.status === 'draft' || ex.status === 'archived') fail('Bài tập chưa được phát hành hoặc đã bị lưu trữ.', 'UNAVAILABLE');
      if (ex.status === 'closed' && !allowClosed) fail('Bài tập đã đóng. Bạn không thể nộp hoặc chỉnh sửa bài làm.', 'CLOSED');
    },
    async saveDraft(payload) {
      await ready();
      const exerciseId = Number(payload.exerciseId);
      const studentId = Number(payload.studentId);
      const content = String(payload.content == null ? '' : payload.content);
      const ex = state.exercises.find((e) => e.id === exerciseId);
      submissions._exerciseAvailable(ex, false);
      if (new Date(ex.dueDate).getTime() < Date.now() && !ex.allowLate) fail('Bài tập đã quá hạn nộp. Không thể lưu thêm nội dung.', 'CLOSED');
      if (!content.trim()) fail('Hãy nhập nội dung bài làm trước khi lưu nháp.', 'INVALID');
      let sub = state.submissions.find((s) => s.exerciseId === exerciseId && s.studentId === studentId);
      if (sub && ['submitted', 'graded'].includes(sub.status)) fail('Bài làm đã được nộp và đang khóa. Bạn không thể chỉnh sửa.', 'LOCKED');
      const now = nowIso();
      if (!sub) {
        sub = {
          id: nextId(state.submissions), exerciseId, studentId, content, status: 'draft', score: null,
          late: false, submittedAt: null, gradedAt: null, gradedBy: null, updatedAt: now, feedback: ''
        };
        state.submissions.push(sub);
      } else {
        sub.content = content;
        sub.updatedAt = now;
        // Giữ trạng thái trả bài và nhận xét đến khi sinh viên nộp lại.
      }
      persist();
      return clone(sub);
    },
    async submit(payload) {
      await ready();
      const exerciseId = Number(payload.exerciseId);
      const studentId = Number(payload.studentId);
      const content = String(payload.content == null ? '' : payload.content);
      const ex = state.exercises.find((e) => e.id === exerciseId);
      submissions._exerciseAvailable(ex, false);
      if (content.trim().length < 150) fail('Bài làm cần tối thiểu 150 ký tự để bảo đảm đủ nội dung phân tích. Hãy viết thêm trước khi nộp.', 'INVALID');
      const now = nowIso();
      const isLate = new Date(ex.dueDate).getTime() < Date.now();
      if (isLate && !ex.allowLate) fail('Đã quá hạn nộp bài. Bài tập không cho phép nộp muộn.', 'CLOSED');
      let sub = state.submissions.find((s) => s.exerciseId === exerciseId && s.studentId === studentId);
      if (sub && ['submitted', 'graded'].includes(sub.status)) fail('Bài làm đã được nộp và đang khóa. Bạn không thể nộp lại.', 'LOCKED');
      if (!sub) {
        sub = {
          id: nextId(state.submissions), exerciseId, studentId, content, status: 'submitted', score: null,
          late: isLate, submittedAt: now, gradedAt: null, gradedBy: null, updatedAt: now, feedback: ''
        };
        state.submissions.push(sub);
      } else {
        sub.content = content;
        sub.status = 'submitted';
        sub.late = isLate;
        sub.submittedAt = now;
        sub.updatedAt = now;
        sub.score = null; sub.feedback = ''; sub.gradedAt = null; sub.gradedBy = null;
      }
      const student = state.users.find((u) => u.id === studentId);
      logActivity(student || null, 'Nộp bài tập "' + ex.title + '"', 'submission');
      persist();
      return clone(sub);
    },
    async deleteDraft(id, studentId) {
      await ready();
      const sub = state.submissions.find((s) => s.id === Number(id));
      if (!sub) fail('Không tìm thấy bài làm.', 'NOT_FOUND');
      if (sub.studentId !== Number(studentId)) fail('Bạn không có quyền xóa bài làm này.', 'FORBIDDEN');
      if (sub.status !== 'draft') fail('Chỉ có thể xóa bài nháp chưa nộp.', 'FORBIDDEN');
      if (sub.submittedAt) fail('Bài làm đã từng được nộp nên không thể xóa.', 'FORBIDDEN');
      state.submissions = state.submissions.filter((s) => s.id !== sub.id);
      persist();
      return true;
    },
    async grade(id, payload, actor) {
      await ready();
      const a = actorOf(actor);
      if (!['teacher', 'admin'].includes(a.role)) fail('Chỉ giảng viên hoặc quản trị viên mới được chấm bài.', 'FORBIDDEN');
      const sub = state.submissions.find((s) => s.id === Number(id));
      if (!sub) fail('Không tìm thấy bài nộp.', 'NOT_FOUND');
      const ex = state.exercises.find((e) => e.id === sub.exerciseId);
      if (!ex) fail('Bài tập của bài nộp không còn tồn tại.', 'NOT_FOUND');
      const status = payload.status === 'returned' ? 'returned' : 'graded';
      const score = Number(payload.score);
      const feedback = cleanStr(payload.feedback);
      if (!Number.isFinite(score) || score < 0 || score > ex.maxScore) fail('Điểm số phải nằm trong khoảng 0 đến ' + ex.maxScore + '.', 'INVALID');
      if (feedback.length < 10) fail('Vui lòng nhập nhận xét chi tiết (tối thiểu 10 ký tự) cho sinh viên.', 'INVALID');
      if (!['submitted', 'graded', 'returned'].includes(sub.status)) fail('Bài làm chưa được nộp nên không thể chấm điểm.', 'INVALID');
      const now = nowIso();
      sub.status = status;
      sub.score = Math.round(score * 10) / 10;
      sub.feedback = feedback;
      sub.gradedAt = now;
      sub.gradedBy = a.id;
      sub.updatedAt = now;
      const student = state.users.find((u) => u.id === sub.studentId);
      pushNotification({
        title: status === 'graded' ? 'Bài tập đã được chấm điểm' : 'Bài tập được trả lại để chỉnh sửa',
        message: status === 'graded'
          ? 'Bài “' + ex.title + '” đạt ' + sub.score + '/' + ex.maxScore + '. Xem nhận xét chi tiết trong mục Bài tập & nộp bài.'
          : 'Giảng viên đã gửi nhận xét cho bài “' + ex.title + '”. Hãy xem và chỉnh sửa để nộp lại.',
        type: 'grade', audience: 'user', userId: sub.studentId, link: 'student-exercise.html?exercise=' + ex.id
      });
      logActivity(a, (status === 'graded' ? 'Chấm điểm ' : 'Trả bài ') + '"' + ex.title + '" của ' + (student ? student.name : 'sinh viên') + ' (' + sub.score + '/' + ex.maxScore + ')', 'submission');
      persist();
      return clone(sub);
    }
  };

  /* ============================== QUIZZES ============================== */
  const quizzes = {
    async list(filters) {
      await ready();
      let rows = state.quizzes.slice();
      if (!filters || filters.publishedOnly !== false) rows = rows.filter((q) => q.status === 'published');
      return rows.map(clone);
    },
    async get(id) {
      await ready();
      const q = state.quizzes.find((x) => x.id === Number(id));
      return q ? clone(q) : null;
    },
    async attempts(filters) {
      await ready();
      const f = filters || {};
      let rows = state.quizAttempts.slice();
      if (f.studentId) rows = rows.filter((a) => a.studentId === Number(f.studentId));
      if (f.quizId) rows = rows.filter((a) => a.quizId === Number(f.quizId));
      return rows.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).map(clone);
    },
    async submit(quizId, studentId, selected, startedAt) {
      await ready();
      const quiz = state.quizzes.find((q) => q.id === Number(quizId));
      if (!quiz) fail('Không tìm thấy bộ trắc nghiệm.', 'NOT_FOUND');
      const picks = Array.isArray(selected) ? selected : [];
      const answers = quiz.questions.map((q, i) => {
        const sel = Number.isInteger(picks[i]) && picks[i] >= 0 && picks[i] < q.options.length ? picks[i] : -1;
        return { questionId: q.id, selectedIndex: sel, correct: sel === q.correctIndex };
      });
      const correct = answers.filter((a) => a.correct).length;
      const total = quiz.questions.length;
      const score = Math.round((correct * 10 / total) * 10) / 10;
      const passScore = Number(state.settings.passScore ?? 5);
      const passed = score >= passScore;
      const now = nowIso();
      const attempt = {
        id: nextId(state.quizAttempts), quizId: quiz.id, studentId: Number(studentId),
        score, correct, total, passed, passScore, answers,
        startedAt: startedAt || now, completedAt: now
      };
      state.quizAttempts.push(attempt);
      const u = state.users.find((x) => x.id === Number(studentId));
      if (u) logActivity(u, 'Hoàn thành lượt trắc nghiệm "' + quiz.title + '" (' + score + '/10)', 'quiz');
      persist();
      return clone(attempt);
    }
  };

  /* ============================== PROGRESS ============================== */
  const progress = {
    async forStudent(studentId) {
      await ready();
      return state.progress.filter((p) => p.studentId === Number(studentId)).map(clone);
    },
    async set(studentId, topicId, percent) {
      await ready();
      const topic = state.topics.find((t) => t.id === Number(topicId));
      if (!topic) fail('Không tìm thấy chương lý thuyết.', 'NOT_FOUND');
      const pct = Math.round(Number(percent));
      if (!Number.isFinite(pct) || pct < 0 || pct > 100) fail('Tiến độ phải nằm trong khoảng 0 đến 100%.', 'INVALID');
      let row = state.progress.find((p) => p.studentId === Number(studentId) && p.topicId === Number(topicId));
      const now = nowIso();
      if (!row) {
        row = { id: nextId(state.progress), studentId: Number(studentId), topicId: Number(topicId), percent: pct, completed: pct >= 100, lastReadAt: now };
        state.progress.push(row);
      } else {
        row.percent = pct; row.completed = pct >= 100; row.lastReadAt = now;
      }
      persist();
      return clone(row);
    }
  };

  /* ============================== CASE ANALYSES ============================== */
  const CASE_LIABILITY_OPTIONS = ['Phạt vi phạm', 'Bồi thường thiệt hại', 'Lãi chậm trả', 'Tuyên bố giao dịch vô hiệu', 'Hủy bỏ hợp đồng', 'Khắc phục trong thời hạn hợp lý', 'Phạt vi phạm 5%', 'Lãi chậm trả 1,5%/tháng'];

  function clauseScore(expected, actual) {
    if (!actual) return 0;
    if (!!actual.violated !== !!expected.violated) return 0;
    let score = 40;
    if (actual.party === expected.party) score += 30;
    const exp = new Set(expected.liabilities || []);
    const act = new Set(actual.liabilities || []);
    const union = new Set([...exp, ...act]);
    if (union.size === 0) score += 30;
    else {
      let inter = 0;
      exp.forEach((x) => { if (act.has(x)) inter += 1; });
      score += 30 * inter / union.size;
    }
    return score;
  }

  function evaluateAnalysis(c, analysis) {
    const saved = (analysis && analysis.clauses) || {};
    let total = 0;
    const details = c.clauses.map((cl) => {
      const actual = saved[cl.id] || null;
      const sc = clauseScore(cl.suggested || {}, actual);
      total += sc;
      return {
        clauseId: cl.id, code: cl.code, title: cl.title, saved: !!actual,
        score: Math.round(sc * 10) / 10,
        actual, expected: cl.suggested || { violated: false, party: 'none', explanation: '', liabilities: [] }
      };
    });
    const score = c.clauses.length ? Math.round(total / c.clauses.length) : 0;
    return { score, details, savedCount: Object.values(saved).filter(Boolean).length };
  }

  const analyses = {
    async get(caseId, studentId) {
      await ready();
      const a = state.caseAnalyses.find((x) => x.caseId === Number(caseId) && x.studentId === Number(studentId));
      return a ? clone(a) : null;
    },
    async list(filters) {
      await ready();
      const f = filters || {};
      let rows = state.caseAnalyses.slice();
      if (f.studentId) rows = rows.filter((a) => a.studentId === Number(f.studentId));
      if (f.caseId) rows = rows.filter((a) => a.caseId === Number(f.caseId));
      if (f.status) rows = rows.filter((a) => a.status === f.status);
      return rows.map(clone);
    },
    async saveClause(caseId, studentId, clauseId, data) {
      await ready();
      const c = state.cases.find((x) => x.id === Number(caseId));
      if (!c) fail('Không tìm thấy tình huống.', 'NOT_FOUND');
      const clause = c.clauses.find((cl) => cl.id === clauseId);
      if (!clause) fail('Không tìm thấy điều khoản trong hợp đồng.', 'NOT_FOUND');
      const violated = !!data.violated;
      let party = violated ? data.party : 'none';
      if (violated && !['partyA', 'partyB'].includes(party)) fail('Hãy xác định bên vi phạm (Bên A hoặc Bên B).', 'INVALID');
      if (!PARTIES.includes(party)) fail('Bên vi phạm không hợp lệ.', 'INVALID');
      let liabilities = Array.isArray(data.liabilities) ? data.liabilities.filter((x) => CASE_LIABILITY_OPTIONS.includes(x)) : [];
      liabilities = Array.from(new Set(liabilities));
      if (!violated) liabilities = [];
      if (violated && liabilities.length === 0) fail('Hãy chọn ít nhất một trách nhiệm pháp lý dự kiến cho điều khoản bị vi phạm.', 'INVALID');
      const note = cleanStr(data.note).slice(0, 500);
      let a = state.caseAnalyses.find((x) => x.caseId === Number(caseId) && x.studentId === Number(studentId));
      const now = nowIso();
      if (!a) {
        a = { id: nextId(state.caseAnalyses), caseId: Number(caseId), studentId: Number(studentId), clauses: {}, status: 'in_progress', score: null, updatedAt: now, completedAt: null };
        state.caseAnalyses.push(a);
      }
      a.clauses[clauseId] = { violated, party, liabilities, note };
      a.status = 'in_progress';
      a.score = null;
      a.completedAt = null;
      a.updatedAt = now;
      persist();
      return clone(a);
    },
    async preview(caseId, studentId) {
      await ready();
      const c = state.cases.find((x) => x.id === Number(caseId));
      if (!c) fail('Không tìm thấy tình huống.', 'NOT_FOUND');
      const a = state.caseAnalyses.find((x) => x.caseId === Number(caseId) && x.studentId === Number(studentId));
      return evaluateAnalysis(c, a);
    },
    async complete(caseId, studentId) {
      await ready();
      const c = state.cases.find((x) => x.id === Number(caseId));
      if (!c) fail('Không tìm thấy tình huống.', 'NOT_FOUND');
      const a = state.caseAnalyses.find((x) => x.caseId === Number(caseId) && x.studentId === Number(studentId));
      if (!a || Object.keys(a.clauses || {}).length === 0) fail('Hãy lưu phân tích ít nhất một điều khoản trước khi hoàn tất.', 'INVALID');
      const ev = evaluateAnalysis(c, a);
      const now = nowIso();
      a.status = 'completed';
      a.score = ev.score;
      a.completedAt = now;
      a.updatedAt = now;
      const u = state.users.find((x) => x.id === Number(studentId));
      logActivity(u || null, 'Hoàn tất phân tích hợp đồng "' + c.title + '" (' + ev.score + '/100)', 'analysis');
      persist();
      return { analysis: clone(a), score: ev.score, details: ev.details, savedCount: ev.savedCount };
    },
    async reset(caseId, studentId) {
      await ready();
      const before = state.caseAnalyses.length;
      state.caseAnalyses = state.caseAnalyses.filter((a) => !(a.caseId === Number(caseId) && a.studentId === Number(studentId)));
      persist();
      return before !== state.caseAnalyses.length;
    }
  };

  /* ============================== NOTIFICATIONS ============================== */
  function visibleNotifications(user) {
    if (!user) return [];
    const prefs = getPrefs();
    return state.notifications.filter((n) => {
      if (n.type === 'deadline' && !prefs.deadlineNotif) return false;
      if (n.type === 'grade' && !prefs.gradeNotif) return false;
      if (['info', 'warning'].includes(n.type) && !prefs.notifyAll) return false;
      if (n.audience === 'all') return true;
      if (n.audience === 'user') return n.userId === user.id;
      return n.audience === user.role;
    });
  }

  const notifications = {
    async listFor(user) {
      await ready();
      if (!user) return [];
      return visibleNotifications(user)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((n) => Object.assign(clone(n), { read: (n.readBy || []).includes(user.id) }));
    },
    async unreadCount(user) {
      await ready();
      if (!user) return 0;
      return visibleNotifications(user).filter((n) => !(n.readBy || []).includes(user.id)).length;
    },
    async markRead(id, userId) {
      await ready();
      const n = state.notifications.find((x) => x.id === Number(id));
      if (!n) fail('Không tìm thấy thông báo.', 'NOT_FOUND');
      if (!(n.readBy || []).includes(Number(userId))) {
        n.readBy = (n.readBy || []).concat(Number(userId));
        persist();
      }
      return true;
    },
    async markAllRead(user) {
      await ready();
      let count = 0;
      visibleNotifications(user).forEach((n) => {
        if (!(n.readBy || []).includes(user.id)) { n.readBy = (n.readBy || []).concat(user.id); count += 1; }
      });
      if (count) persist();
      return count;
    },
    async create(data, actor) {
      await ready();
      const a = actorOf(actor);
      if (!['teacher', 'admin'].includes(a.role)) fail('Bạn không có quyền gửi thông báo.', 'FORBIDDEN');
      const title = cleanStr(data.title);
      const message = cleanStr(data.message);
      const audience = cleanStr(data.audience || 'all');
      const type = NOTIFICATION_TYPES.includes(data.type) ? data.type : 'info';
      if (title.length < 5) fail('Tiêu đề thông báo cần tối thiểu 5 ký tự.', 'INVALID');
      if (message.length < 10) fail('Nội dung thông báo cần tối thiểu 10 ký tự.', 'INVALID');
      if (!AUDIENCES.includes(audience)) fail('Đối tượng nhận thông báo không hợp lệ.', 'INVALID');
      let userId = null;
      if (audience === 'user') {
        userId = Number(data.userId);
        if (!state.users.some((u) => u.id === userId)) fail('Hãy chọn người nhận cụ thể.', 'INVALID');
      }
      let link = cleanStr(data.link);
      if (link && !/^[a-z0-9_-]+\.html(\?[a-z0-9_=&%-]*)?$/i.test(link)) link = '';
      const n = pushNotification({ title, message, type, audience, userId, link });
      logActivity(a, 'Gửi thông báo "' + title + '"', 'notification');
      persist();
      return clone(n);
    },
    async delete(id, actor) {
      await ready();
      const a = actorOf(actor);
      if (!['teacher', 'admin'].includes(a.role)) fail('Bạn không có quyền xóa thông báo.', 'FORBIDDEN');
      const n = state.notifications.find((x) => x.id === Number(id));
      if (!n) fail('Không tìm thấy thông báo.', 'NOT_FOUND');
      state.notifications = state.notifications.filter((x) => x.id !== n.id);
      logActivity(a, 'Xóa thông báo "' + n.title + '"', 'notification');
      persist();
      return true;
    }
  };

  /* ============================== ANALYTICS ============================== */
  function avg(nums) {
    const arr = nums.filter((n) => Number.isFinite(n));
    return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  }
  const round1 = (n) => Math.round(n * 10) / 10;

  // Giữ điểm gốc trên bài nộp, chỉ quy đổi khi tổng hợp và xếp loại.
  function scoreOnTen(submission) {
    const exercise = state.exercises.find((e) => e.id === submission.exerciseId);
    return submission.score * 10 / (exercise?.maxScore || 10);
  }

  function computeTeacherOverview() {
    const activeStudents = state.users.filter((u) => u.role === 'student' && u.status === 'active');
    const publishedTopics = state.topics.filter((t) => t.status === 'published').sort((a, b) => a.order - b.order);
    const gradedSubs = state.submissions.filter((s) => s.status === 'graded');
    const pendingSubs = state.submissions.filter((s) => s.status === 'submitted');
    const allAttempts = state.quizAttempts.slice();

    const students = activeStudents.map((u) => {
      const prog = state.progress.filter((p) => p.studentId === u.id);
      const progMap = new Map(prog.map((p) => [p.topicId, p]));
      const percents = publishedTopics.map((t) => (progMap.get(t.id) ? progMap.get(t.id).percent : 0));
      const progressPct = Math.round(avg(percents));
      const topicsCompleted = percents.filter((x) => x >= 100).length;
      const attempts = allAttempts.filter((a) => a.studentId === u.id);
      const quizAvg = attempts.length ? round1(avg(attempts.map((a) => a.score))) : null;
      const quizPassed = attempts.filter((a) => a.passed).length;
      const subs = state.submissions.filter((s) => s.studentId === u.id);
      const graded = subs.filter((s) => s.status === 'graded');
      const pending = subs.filter((s) => s.status === 'submitted');
      const submitted = subs.filter((s) => ['submitted', 'graded', 'returned'].includes(s.status));
      const analyses = state.caseAnalyses.filter((a) => a.studentId === u.id && a.status === 'completed');
      return {
        id: u.id, name: u.name, email: u.email, code: u.code, className: u.className,
        lastActiveAt: u.lastActiveAt, status: u.status,
        progressPct, topicsCompleted, topicsTotal: publishedTopics.length,
        quizAvg, quizAttemptsCount: attempts.length, quizPassed,
        exerciseAvg: graded.length ? round1(avg(graded.map(scoreOnTen))) : null,
        gradedCount: graded.length, submittedCount: submitted.length, pendingCount: pending.length,
        analysisCompleted: analyses.length,
        analysisAvg: analyses.length ? round1(avg(analyses.map((a) => a.score))) : null
      };
    });

    const gradedAllScores = gradedSubs.map(scoreOnTen);
    const passCount = allAttempts.filter((a) => a.passed).length;
    const submissionBands = [
      { label: '0 – 4.9', count: gradedAllScores.filter((s) => s < 5).length, tone: 'red' },
      { label: '5.0 – 6.9', count: gradedAllScores.filter((s) => s >= 5 && s < 7).length, tone: 'amber' },
      { label: '7.0 – 8.4', count: gradedAllScores.filter((s) => s >= 7 && s < 8.5).length, tone: 'blue' },
      { label: '8.5 – 10', count: gradedAllScores.filter((s) => s >= 8.5).length, tone: 'green' }
    ];
    const quizBands = [
      { label: 'Dưới 5.0', count: allAttempts.filter((a) => a.score < 5).length, tone: 'red' },
      { label: '5.0 – 6.9', count: allAttempts.filter((a) => a.score >= 5 && a.score < 7).length, tone: 'amber' },
      { label: '7.0 – 8.9', count: allAttempts.filter((a) => a.score >= 7 && a.score < 9).length, tone: 'blue' },
      { label: '9.0 – 10', count: allAttempts.filter((a) => a.score >= 9).length, tone: 'green' }
    ];
    const topicProgress = publishedTopics.map((t) => {
      const rows = activeStudents.map((u) => state.progress.find((p) => p.studentId === u.id && p.topicId === t.id));
      const pcts = rows.map((r) => (r ? r.percent : 0));
      return { id: t.id, title: t.title, avgPercent: Math.round(avg(pcts)), completedCount: pcts.filter((x) => x >= 100).length, total: activeStudents.length };
    });
    const caseStats = state.cases.filter((c) => c.status === 'published').map((c) => {
      const rows = state.caseAnalyses.filter((a) => a.caseId === c.id && a.status === 'completed');
      return { id: c.id, title: c.title, completed: rows.length, avgScore: rows.length ? Math.round(avg(rows.map((r) => r.score))) : null };
    });
    const recentSubs = state.submissions
      .filter((s) => ['submitted', 'graded', 'returned'].includes(s.status))
      .sort((a, b) => new Date(b.updatedAt || b.submittedAt || 0) - new Date(a.updatedAt || a.submittedAt || 0))
      .slice(0, 8)
      .map((s) => {
        const u = state.users.find((x) => x.id === s.studentId);
        const ex = state.exercises.find((x) => x.id === s.exerciseId);
        return { id: s.id, studentName: u ? u.name : 'Không xác định', studentId: s.studentId, exerciseTitle: ex ? ex.title : '—', status: s.status, score: s.score, maxScore: ex ? ex.maxScore : 10, submittedAt: s.submittedAt, updatedAt: s.updatedAt };
      });

    return {
      generatedAt: nowIso(),
      summary: {
        activeStudents: activeStudents.length,
        classProgressPct: Math.round(avg(students.map((s) => s.progressPct))),
        avgQuiz: round1(avg(allAttempts.map((a) => a.score))),
        quizPassRate: allAttempts.length ? Math.round(passCount * 100 / allAttempts.length) : 0,
        quizPassed: passCount, quizAttempts: allAttempts.length,
        pendingGrading: pendingSubs.length,
        gradedCount: gradedSubs.length,
        avgExercise: gradedSubs.length ? round1(avg(gradedAllScores)) : null,
        completedAnalyses: state.caseAnalyses.filter((a) => a.status === 'completed').length,
        publishedCases: state.cases.filter((c) => c.status === 'published').length,
        publishedTopics: publishedTopics.length,
        publishedExercises: state.exercises.filter((e) => e.status === 'published').length
      },
      students, submissionBands, quizBands, topicProgress, caseStats, recentSubs
    };
  }

  const analytics = {
    async teacher() {
      await ready();
      return clone(computeTeacherOverview());
    },
    async admin() {
      await ready();
      const roleCounts = { student: 0, teacher: 0, admin: 0 };
      const statusCounts = { active: 0, pending: 0, locked: 0, rejected: 0 };
      state.users.forEach((u) => { roleCounts[u.role] = (roleCounts[u.role] || 0) + 1; statusCounts[u.status] = (statusCounts[u.status] || 0) + 1; });
      let storageBytes = 0;
      try { storageBytes = new Blob([localStorage.getItem(DB_KEY) || '']).size; } catch (err) { storageBytes = 0; }
      const dbsize = { bytes: storageBytes, kb: Math.round(storageBytes / 1024) };
      return clone({
        generatedAt: nowIso(),
        counts: {
          users: state.users.length, activeUsers: statusCounts.active, pendingUsers: statusCounts.pending,
          lockedUsers: statusCounts.locked, rejectedUsers: statusCounts.rejected,
          students: roleCounts.student, teachers: roleCounts.teacher, admins: roleCounts.admin,
          publishedCases: state.cases.filter((c) => c.status === 'published').length,
          draftCases: state.cases.filter((c) => c.status === 'draft').length,
          publishedTopics: state.topics.filter((t) => t.status === 'published').length,
          rules: state.rules.filter((r) => r.status === 'active').length,
          allRules: state.rules.length,
          exercises: state.exercises.filter((e) => e.status === 'published').length,
          quizzes: state.quizzes.filter((q) => q.status === 'published').length,
          submissions: state.submissions.filter((s) => ['submitted', 'graded', 'returned'].includes(s.status)).length,
          activeSessionsNote: 'Mô phỏng phía trình duyệt'
        },
        roleDistribution: [
          { key: 'student', label: 'Sinh viên', count: roleCounts.student, tone: 'blue' },
          { key: 'teacher', label: 'Giảng viên', count: roleCounts.teacher, tone: 'gold' },
          { key: 'admin', label: 'Quản trị viên', count: roleCounts.admin, tone: 'red' }
        ],
        statusDistribution: [
          { key: 'active', label: 'Đang hoạt động', count: statusCounts.active, tone: 'green' },
          { key: 'pending', label: 'Chờ duyệt', count: statusCounts.pending, tone: 'amber' },
          { key: 'locked', label: 'Tạm khóa', count: statusCounts.locked, tone: 'red' },
          { key: 'rejected', label: 'Từ chối', count: statusCounts.rejected, tone: 'slate' }
        ],
        pendingUsers: state.users.filter((u) => u.status === 'pending').sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt)).map(publicUser),
        content: [
          { label: 'Tình huống hợp đồng', published: state.cases.filter((c) => c.status === 'published').length, total: state.cases.length, icon: 'briefcase', note: 'Quản lý bởi giảng viên' },
          { label: 'Chương lý thuyết', published: state.topics.filter((t) => t.status === 'published').length, total: state.topics.length, icon: 'book-open', note: 'Quản lý bởi giảng viên' },
          { label: 'Bài tập tình huống', published: state.exercises.filter((e) => e.status === 'published' || e.status === 'closed').length, total: state.exercises.length, icon: 'clipboard-check', note: 'Quản lý bởi giảng viên' },
          { label: 'Văn bản pháp luật', published: state.rules.filter((r) => r.status === 'active').length, total: state.rules.length, icon: 'scale', href: 'admin-config.html?tab=rules', note: 'Kho điều luật dẫn chiếu' }
        ],
        dbsize,
        recentActivity: state.activityLog.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10),
        settings: clone(state.settings)
      });
    }
  };

  /* ============================== ACTIVITY & SYSTEM ============================== */
  const activity = {
    async list(limit) {
      await ready();
      return state.activityLog.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit || 30).map(clone);
    }
  };

  const system = {
    async exportJson() {
      await ready();
      return JSON.stringify(state, null, 2);
    },
    async resetDemo() {
      localStorage.removeItem(DB_KEY);
      state = null;
      await init(true);
      return true;
    },
    async info() {
      await ready();
      return { version: state.meta.version, generatedAt: state.meta.generatedAt, keys: {} };
    }
  };

  /* ============================== PREFERENCES (LocalStorage) ============================== */
  const DEFAULTS_PREFS = { theme: 'light', fontScale: 'normal', reduceMotion: false, compact: false, notifyAll: true, gradeNotif: true, deadlineNotif: true };
  function getPrefs() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (err) { saved = {}; }
    return Object.assign({}, DEFAULTS_PREFS, saved);
  }
  function savePrefs(patch) {
    const next = Object.assign({}, getPrefs(), patch || {});
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    applyTheme(next.theme);
    return next;
  }
  function applyTheme(theme) {
    const pref = theme || getPrefs().theme || 'light';
    let resolved = pref;
    if (pref === 'system') {
      resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved === 'dark' ? 'dark' : 'light');
  }
  applyTheme();

  CL.api = {
    ApiError, init, ready, reset: system.resetDemo,
    auth, settings, users, lawBranches, rules, topics, cases, trees, exercises,
    submissions, quizzes, progress, analyses, notifications, analytics, activity, system, scoreOnTen,
    prefs: { get: getPrefs, save: savePrefs, defaults: DEFAULTS_PREFS, applyTheme },
    constants: { DB_VERSION, DB_KEY, ROLES, USER_STATUSES, CASE_STATUSES, TOPIC_STATUSES, EXERCISE_STATUSES, RISKS, CASE_LIABILITY_OPTIONS, NOTIFICATION_TYPES, AUDIENCES, VN_TZ }
  };
})();
