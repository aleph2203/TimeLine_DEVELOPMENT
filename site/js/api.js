/**
 * Sử Việt - Mock API dùng chung cho React app và bản HTML/CSS/JS thuần.
 *
 * - Dữ liệu seed đọc từ `db.json` ở gốc dự án, lưu vào localStorage.
 * - Mọi hàm trả về Promise, có độ trễ giả lập và lỗi nghiệp vụ qua ApiError.
 * - Tài khoản demo dùng chung mật khẩu: 123456
 */

const SCRIPT_BASE =
  typeof document !== 'undefined' && document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : typeof location !== 'undefined'
      ? location.href
      : 'http://localhost/';

const DB_KEY = 'su-viet-db-v1';
const SESSION_KEY = 'su-viet-session-v1';
const DEFAULT_PASSWORD = '123456';
const MAX_LOGS = 200;

class ApiError extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details ?? null;
  }
}

const config = {
  latencyMin: 120,
  latencyMax: 320,
  failureRate: 0,
};

function configureApi(options = {}) {
  Object.assign(config, options);
}

function wait() {
  const ms = config.latencyMin + Math.random() * (config.latencyMax - config.latencyMin);
  return new Promise((resolve) => setTimeout(resolve, ms)).then(() => {
    if (config.failureRate > 0 && Math.random() < config.failureRate) {
      throw new ApiError('NETWORK', 'Không thể kết nối máy chủ. Vui lòng thử lại.');
    }
  });
}

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

const memoryStore = new Map();
const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memoryStore.set(key, value);
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memoryStore.delete(key);
    }
  },
};

function clone(value) {
  return typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString();
}

function newId(prefix) {
  const uuid =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(16).slice(2, 10);
  return `${prefix}-${uuid}`;
}

function seedUrls() {
  const urls = [];
  const push = (url) => {
    if (url && !urls.includes(url)) urls.push(url);
  };
  try {
    push(new URL('../db.json', SCRIPT_BASE).href);
  } catch {
    /* import.meta không khả dụng */
  }
  try {
    push(new URL('db.json', document.baseURI).href);
  } catch {
    /* không có document */
  }
  push('/db.json');
  return urls;
}

async function fetchSeed() {
  if (typeof window !== 'undefined' && window.SU_VIET_SEED && Array.isArray(window.SU_VIET_SEED.users)) {
    return clone(window.SU_VIET_SEED);
  }
  for (const url of seedUrls()) {
    try {
      const response = await fetch(url, { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data.users)) return data;
      }
    } catch {
      /* thử URL kế tiếp */
    }
  }
  throw new ApiError(
    'SEED_UNAVAILABLE',
    'Không tải được db.json. Hãy mở website qua máy chủ (pnpm dev) thay vì file://.',
  );
}

let seedPromise = null;

function loadSeedOnce() {
  if (!seedPromise) {
    seedPromise = fetchSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

async function getDb() {
  const raw = storage.get(DB_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users)) return parsed;
    } catch {
      /* dữ liệu hỏng, nạp lại seed */
    }
  }
  return seedDatabase();
}

function saveDb(db) {
  db.meta = { ...(db.meta || {}), updatedAt: nowIso() };
  storage.set(DB_KEY, JSON.stringify(db));
}

async function seedDatabase() {
  const seed = await loadSeedOnce();
  const data = clone(seed);
  data.meta = { ...(data.meta || {}), seededAt: nowIso() };
  saveDb(data);
  return data;
}

async function resetDatabase() {
  const raw = await loadSeedOnce();
  const data = clone(raw);
  data.meta = { ...(data.meta || {}), seededAt: nowIso() };
  saveDb(data);
  storage.remove(SESSION_KEY);
  return data;
}

async function read(fn) {
  await wait();
  return fn(await getDb());
}

async function mutate(fn) {
  await wait();
  const db = await getDb();
  const result = fn(db);
  saveDb(db);
  return result;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function assert(condition, code, message) {
  if (!condition) throw new ApiError(code, message);
}

function requireText(value, field, min = 1, max = 5000) {
  const text = typeof value === 'string' ? value.trim() : '';
  assert(text.length >= min, 'VALIDATION', `${field} cần tối thiểu ${min} ký tự.`);
  assert(text.length <= max, 'VALIDATION', `${field} không vượt quá ${max} ký tự.`);
  return text;
}

function requireEmail(value) {
  const email = requireText(value, 'Email', 5, 120).toLowerCase();
  assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'VALIDATION', 'Email không hợp lệ.');
  return email;
}


function sha256Hex(text) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = text.length * 8;
  let hash = (sha256Hex.h = sha256Hex.h || []);
  let k = (sha256Hex.k = sha256Hex.k || []);
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate += 1) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      primeCounter += 1;
    }
  }
  text = unescape(encodeURIComponent(text));
  for (let i = 0; i < text.length; i += 1) words[i >> 2] |= text.charCodeAt(i) << ((3 - i) % 4) * 8;
  words[text.length >> 2] |= 0x80 << ((3 - text.length) % 4) * 8;
  const lengthIndex = ((text.length + 8) >> 6) * 16 + 15;
  words[lengthIndex] = asciiBitLength;
  for (let block = 0; block < words.length; block += 16) {
    const w = words.slice(block, block + 16);
    const previousHash = hash.slice(0);
    for (let i = 0; i < 64; i += 1) {
      if (i < 16) {
        hash[i] = w[i];
      } else {
        const gamma0x = hash[i - 15];
        const gamma1x = hash[i - 2];
        hash[i] =
          hash[i - 16] +
          (rightRotate(gamma0x, 7) ^ rightRotate(gamma0x, 18) ^ (gamma0x >>> 3)) +
          hash[i - 7] +
          (rightRotate(gamma1x, 17) ^ rightRotate(gamma1x, 19) ^ (gamma1x >>> 10));
      }
      const ch = (hash[i - 64] & hash[i - 32]) ^ (~hash[i - 64] & hash[i - 8]);
      const maj = (hash[i - 64] & hash[i - 32]) ^ (hash[i - 64] & hash[i - 16]) ^ (hash[i - 32] & hash[i - 16]);
      const sigma0 = rightRotate(hash[i - 64], 2) ^ rightRotate(hash[i - 64], 13) ^ rightRotate(hash[i - 64], 22);
      const sigma1 = rightRotate(hash[i - 8], 6) ^ rightRotate(hash[i - 8], 11) ^ rightRotate(hash[i - 8], 25);
      const temp1 = hash[i] + k[i] + sigma1 + ch;
      const temp2 = sigma0 + maj;
      hash[i + 64] = (temp1 + temp2) | 0;
      hash[i + 32] = (hash[i - 64] + temp1) | 0;
    }
    for (let i = 0; i < 8; i += 1) hash[i] = (hash[i] + previousHash[i]) | 0;
  }
  for (let i = 0; i < 8; i += 1) {
    let word = hash[i];
    if (word < 0) word = (word >>> 0).toString(16);
    else word = word.toString(16);
    result += word.padStart(8, '0');
  }
  return result;
}

async function hashPassword(password) {
  const text = String(password ?? '');
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Hex(text);
}

function logActivity(db, actor, action, targetType, targetId, detail) {
  db.activityLogs = db.activityLogs || [];
  db.activityLogs.unshift({
    id: newId('log'),
    actorId: actor ? actor.id : null,
    action,
    targetType,
    targetId,
    detail,
    createdAt: nowIso(),
  });
  if (db.activityLogs.length > MAX_LOGS) db.activityLogs.length = MAX_LOGS;
}

function notify(db, userId, title, body, type, link) {
  db.notifications = db.notifications || [];
  db.notifications.unshift({
    id: newId('n'),
    userId,
    title,
    body,
    type,
    read: false,
    link: link || null,
    createdAt: nowIso(),
  });
}

function getSession() {
  const raw = storage.get(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function findSessionUser(db) {
  const session = getSession();
  if (!session) return null;
  const user = db.users.find((item) => item.id === session.userId);
  if (!user || user.status !== 'active') return null;
  return user;
}

function requireUser(db, roles) {
  const user = findSessionUser(db);
  if (!user) throw new ApiError('UNAUTHORIZED', 'Vui lòng đăng nhập để tiếp tục.');
  if (roles && roles.length && !roles.includes(user.role)) {
    throw new ApiError('FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
  }
  return user;
}

function teacherClassIds(db, teacherId) {
  return db.classes.filter((item) => item.teacherId === teacherId).map((item) => item.id);
}

function sortByTimeDesc(list, key = 'createdAt') {
  return [...list].sort((a, b) => String(b[key]).localeCompare(String(a[key])));
}

function stripQuestion(question) {
  const { correctIndex, ...rest } = question;
  return rest;
}

function computeAssignmentState(assignment) {
  const due = new Date(assignment.dueAt).getTime();
  return {
    ...assignment,
    isPastDue: Date.now() > due,
    daysLeft: Math.ceil((due - Date.now()) / 86400000),
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const api = {
  /* ---------------- Auth & session ---------------- */
  auth: {
    /** Đọc user hiện tại đồng bộ (dùng để khởi tạo UI, không giả lập độ trễ). */
    current() {
      const raw = storage.get(DB_KEY);
      if (!raw) return null;
      try {
        return findSessionUser(JSON.parse(raw));
      } catch {
        return null;
      }
    },

    async login(email, password) {
      await wait();
      const db = await getDb();
      const normalized = requireEmail(email);
      assert(typeof password === 'string' && password.length >= 1, 'VALIDATION', 'Vui lòng nhập mật khẩu.');
      const user = db.users.find((item) => item.email.toLowerCase() === normalized);
      if (!user) throw new ApiError('INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
      const hashed = await hashPassword(password);
      if (hashed !== user.passwordHash) {
        throw new ApiError('INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.');
      }
      if (user.status !== 'active') {
        throw new ApiError('ACCOUNT_DISABLED', 'Tài khoản đã bị vô hiệu hóa. Liên hệ quản trị viên.');
      }
      const session = {
        token: newId('sess'),
        userId: user.id,
        role: user.role,
        issuedAt: nowIso(),
      };
      storage.set(SESSION_KEY, JSON.stringify(session));
      user.lastLoginAt = nowIso();
      logActivity(db, user, 'auth.login', 'user', user.id, 'Đăng nhập hệ thống');
      saveDb(db);
      return { user: clone(user), token: session.token };
    },

    async logout() {
      await wait();
      const db = await getDb();
      const user = findSessionUser(db);
      if (user) logActivity(db, user, 'auth.logout', 'user', user.id, 'Đăng xuất');
      storage.remove(SESSION_KEY);
      saveDb(db);
      return true;
    },

    async register({ fullName, email, password, classId }) {
      await wait();
      const db = await getDb();
      const name = requireText(fullName, 'Họ tên', 3, 80);
      const normalized = requireEmail(email);
      assert(String(password ?? '').length >= 6, 'VALIDATION', 'Mật khẩu cần tối thiểu 6 ký tự.');
      assert(!db.users.some((item) => item.email.toLowerCase() === normalized), 'CONFLICT', 'Email đã được sử dụng.');
      if (classId) {
        assert(db.classes.some((item) => item.id === classId), 'NOT_FOUND', 'Lớp học không tồn tại.');
      }
      const user = {
        id: newId('u'),
        fullName: name,
        email: normalized,
        passwordHash: await hashPassword(password),
        role: 'student',
        classId: classId || null,
        status: 'active',
        avatar: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
        lastLoginAt: null,
      };
      db.users.push(user);
      logActivity(db, user, 'auth.register', 'user', user.id, `Đăng ký tài khoản ${normalized}`);
      saveDb(db);
      return clone(user);
    },

    async updateProfile(patch) {
      return mutate((db) => {
        const user = requireUser(db);
        if (patch.fullName !== undefined) user.fullName = requireText(patch.fullName, 'Họ tên', 3, 80);
        if (patch.avatar !== undefined) user.avatar = patch.avatar || null;
        user.updatedAt = nowIso();
        logActivity(db, user, 'profile.update', 'user', user.id, 'Cập nhật hồ sơ cá nhân');
        return clone(user);
      });
    },

    async changePassword(oldPassword, newPassword) {
      await wait();
      const db = await getDb();
      const user = requireUser(db);
      const oldHash = await hashPassword(oldPassword);
      assert(oldHash === user.passwordHash, 'VALIDATION', 'Mật khẩu hiện tại không đúng.');
      assert(String(newPassword ?? '').length >= 6, 'VALIDATION', 'Mật khẩu mới cần tối thiểu 6 ký tự.');
      user.passwordHash = await hashPassword(newPassword);
      user.updatedAt = nowIso();
      logActivity(db, user, 'auth.password', 'user', user.id, 'Đổi mật khẩu');
      saveDb(db);
      return true;
    },
  },

  /* ---------------- Users ---------------- */
  users: {
    async list(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.users];
        if (me.role === 'student') list = list.filter((item) => item.id === me.id);
        if (me.role === 'teacher') {
          const ids = teacherClassIds(db, me.id);
          list = list.filter((item) => item.role === 'student' && ids.includes(item.classId));
        }
        if (filters.role) list = list.filter((item) => item.role === filters.role);
        if (filters.status) list = list.filter((item) => item.status === filters.status);
        if (filters.classId) list = list.filter((item) => item.classId === filters.classId);
        if (filters.q) {
          const q = String(filters.q).toLowerCase();
          list = list.filter(
            (item) => item.fullName.toLowerCase().includes(q) || item.email.toLowerCase().includes(q),
          );
        }
        return sortByTimeDesc(list.map(({ passwordHash, ...rest }) => rest), 'createdAt');
      });
    },

    async get(id) {
      return read((db) => {
        requireUser(db);
        const user = db.users.find((item) => item.id === id);
        assert(user, 'NOT_FOUND', 'Không tìm thấy người dùng.');
        const { passwordHash, ...rest } = user;
        return clone(rest);
      });
    },

    async create(payload) {
      await wait();
      const db = await getDb();
      const actor = requireUser(db, ['admin']);
      const name = requireText(payload.fullName, 'Họ tên', 3, 80);
      const email = requireEmail(payload.email);
      const role = payload.role || 'student';
      assert(['student', 'teacher', 'admin'].includes(role), 'VALIDATION', 'Vai trò không hợp lệ.');
      assert(!db.users.some((item) => item.email.toLowerCase() === email), 'CONFLICT', 'Email đã được sử dụng.');
      if (role === 'student') {
        assert(payload.classId, 'VALIDATION', 'Học sinh cần thuộc một lớp.');
        assert(db.classes.some((item) => item.id === payload.classId), 'NOT_FOUND', 'Lớp học không tồn tại.');
      }
      const user = {
        id: newId('u'),
        fullName: name,
        email,
        passwordHash: await hashPassword(payload.password || DEFAULT_PASSWORD),
        role,
        classId: role === 'student' ? payload.classId : null,
        status: payload.status === 'inactive' ? 'inactive' : 'active',
        avatar: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
        lastLoginAt: null,
      };
      db.users.push(user);
      logActivity(db, actor, 'user.create', 'user', user.id, `Tạo tài khoản ${email}`);
      saveDb(db);
      const { passwordHash, ...rest } = user;
      return clone(rest);
    },

    async update(id, patch) {
      await wait();
      const db = await getDb();
      const actor = requireUser(db, ['admin']);
      const user = db.users.find((item) => item.id === id);
      assert(user, 'NOT_FOUND', 'Không tìm thấy người dùng.');
      if (patch.fullName !== undefined) user.fullName = requireText(patch.fullName, 'Họ tên', 3, 80);
      if (patch.email !== undefined) {
        const email = requireEmail(patch.email);
        assert(
          !db.users.some((item) => item.id !== id && item.email.toLowerCase() === email),
          'CONFLICT',
          'Email đã được sử dụng.',
        );
        user.email = email;
      }
      if (patch.role !== undefined) {
        assert(['student', 'teacher', 'admin'].includes(patch.role), 'VALIDATION', 'Vai trò không hợp lệ.');
        user.role = patch.role;
        if (patch.role !== 'student') user.classId = null;
      }
      if (patch.classId !== undefined) {
        if (patch.classId) {
          assert(db.classes.some((item) => item.id === patch.classId), 'NOT_FOUND', 'Lớp học không tồn tại.');
          user.classId = patch.classId;
        } else {
          user.classId = null;
        }
      }
      if (patch.status !== undefined) {
        assert(['active', 'inactive'].includes(patch.status), 'VALIDATION', 'Trạng thái không hợp lệ.');
        if (user.id === actor.id && patch.status === 'inactive') {
          throw new ApiError('VALIDATION', 'Bạn không thể tự vô hiệu hóa tài khoản của mình.');
        }
        user.status = patch.status;
      }
      user.updatedAt = nowIso();
      logActivity(db, actor, 'user.update', 'user', user.id, `Cập nhật tài khoản ${user.email}`);
      saveDb(db);
      const { passwordHash, ...rest } = user;
      return clone(rest);
    },

    async setStatus(id, status) {
      return api.users.update(id, { status });
    },

    async resetPassword(id) {
      await wait();
      const db = await getDb();
      const actor = requireUser(db, ['admin']);
      const user = db.users.find((item) => item.id === id);
      assert(user, 'NOT_FOUND', 'Không tìm thấy người dùng.');
      user.passwordHash = await hashPassword(DEFAULT_PASSWORD);
      user.updatedAt = nowIso();
      logActivity(db, actor, 'user.reset-password', 'user', user.id, `Đặt lại mật khẩu cho ${user.email}`);
      saveDb(db);
      return { email: user.email, password: DEFAULT_PASSWORD };
    },

    async remove(id) {
      await wait();
      const db = await getDb();
      const actor = requireUser(db, ['admin']);
      assert(id !== actor.id, 'VALIDATION', 'Bạn không thể xóa tài khoản của mình.');
      const index = db.users.findIndex((item) => item.id === id);
      assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy người dùng.');
      const [removed] = db.users.splice(index, 1);
      db.timelines = db.timelines.filter((item) => item.ownerId !== id);
      db.submissions = db.submissions.filter((item) => item.studentId !== id);
      db.quizResults = db.quizResults.filter((item) => item.userId !== id);
      db.notifications = db.notifications.filter((item) => item.userId !== id);
      logActivity(db, actor, 'user.delete', 'user', removed.id, `Xóa tài khoản ${removed.email}`);
      saveDb(db);
      return true;
    },
  },

  /* ---------------- Classes ---------------- */
  classes: {
    async list() {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.classes];
        if (me.role === 'teacher') list = list.filter((item) => item.teacherId === me.id);
        if (me.role === 'student') list = list.filter((item) => item.id === me.classId);
        return list
          .map((item) => ({
            ...item,
            teacherName: db.users.find((user) => user.id === item.teacherId)?.fullName || 'Chưa phân công',
            studentCount: db.users.filter((user) => user.classId === item.id && user.role === 'student').length,
          }))
          .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      });
    },

    async create(payload) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const name = requireText(payload.name, 'Tên lớp', 2, 20).toUpperCase();
        assert(!db.classes.some((item) => item.name.toLowerCase() === name.toLowerCase()), 'CONFLICT', 'Lớp đã tồn tại.');
        if (payload.teacherId) {
          const teacher = db.users.find((item) => item.id === payload.teacherId && item.role === 'teacher');
          assert(teacher, 'NOT_FOUND', 'Giáo viên không tồn tại.');
        }
        const record = {
          id: newId('c'),
          name,
          schoolYear: payload.schoolYear || '2024-2025',
          teacherId: payload.teacherId || null,
          room: payload.room || '',
          studentCount: 0,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.classes.push(record);
        logActivity(db, actor, 'class.create', 'class', record.id, `Tạo lớp ${record.name}`);
        return clone(record);
      });
    },

    async update(id, patch) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const record = db.classes.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy lớp.');
        if (patch.name !== undefined) record.name = requireText(patch.name, 'Tên lớp', 2, 20).toUpperCase();
        if (patch.teacherId !== undefined) {
          if (patch.teacherId) {
            assert(
              db.users.some((item) => item.id === patch.teacherId && item.role === 'teacher'),
              'NOT_FOUND',
              'Giáo viên không tồn tại.',
            );
          }
          record.teacherId = patch.teacherId || null;
        }
        if (patch.room !== undefined) record.room = String(patch.room);
        if (patch.schoolYear !== undefined) record.schoolYear = String(patch.schoolYear);
        record.updatedAt = nowIso();
        logActivity(db, actor, 'class.update', 'class', record.id, `Cập nhật lớp ${record.name}`);
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const index = db.classes.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy lớp.');
        assert(
          !db.users.some((item) => item.classId === id && item.role === 'student'),
          'CONFLICT',
          'Không thể xóa lớp còn học sinh.',
        );
        const [removed] = db.classes.splice(index, 1);
        logActivity(db, actor, 'class.delete', 'class', removed.id, `Xóa lớp ${removed.name}`);
        return true;
      });
    },
  },

  /* ---------------- Periods & events ---------------- */
  periods: {
    async list() {
      return read((db) => [...db.periods].sort((a, b) => a.order - b.order));
    },

    async create(payload) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const record = {
          id: newId('p'),
          name: requireText(payload.name, 'Tên giai đoạn', 3, 80),
          startYear: Number(payload.startYear) || 0,
          endYear: Number(payload.endYear) || 0,
          theme: requireText(payload.theme, 'Chủ đề', 3, 200),
          description: String(payload.description || ''),
          order: db.periods.length + 1,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.periods.push(record);
        logActivity(db, actor, 'period.create', 'period', record.id, `Tạo giai đoạn ${record.name}`);
        return clone(record);
      });
    },

    async update(id, patch) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const record = db.periods.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy giai đoạn.');
        if (patch.name !== undefined) record.name = requireText(patch.name, 'Tên giai đoạn', 3, 80);
        if (patch.theme !== undefined) record.theme = requireText(patch.theme, 'Chủ đề', 3, 200);
        if (patch.description !== undefined) record.description = String(patch.description);
        if (patch.startYear !== undefined) record.startYear = Number(patch.startYear) || 0;
        if (patch.endYear !== undefined) record.endYear = Number(patch.endYear) || 0;
        record.updatedAt = nowIso();
        logActivity(db, actor, 'period.update', 'period', record.id, `Cập nhật giai đoạn ${record.name}`);
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const index = db.periods.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy giai đoạn.');
        assert(
          !db.events.some((item) => item.periodId === id),
          'CONFLICT',
          'Không thể xóa giai đoạn còn sự kiện.',
        );
        const [removed] = db.periods.splice(index, 1);
        logActivity(db, actor, 'period.delete', 'period', removed.id, `Xóa giai đoạn ${removed.name}`);
        return true;
      });
    },
  },

  events: {
    async list(filters = {}) {
      return read((db) => {
        let list = [...db.events];
        if (filters.periodId) list = list.filter((item) => item.periodId === filters.periodId);
        if (filters.tag) list = list.filter((item) => item.tag === filters.tag);
        if (filters.yearFrom) list = list.filter((item) => item.year >= Number(filters.yearFrom));
        if (filters.yearTo) list = list.filter((item) => item.year <= Number(filters.yearTo));
        if (filters.q) {
          const q = String(filters.q).toLowerCase();
          list = list.filter(
            (item) =>
              item.title.toLowerCase().includes(q) ||
              item.summary.toLowerCase().includes(q) ||
              String(item.year).includes(q),
          );
        }
        return list.sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'vi'));
      });
    },

    async get(id) {
      return read((db) => {
        const event = db.events.find((item) => item.id === id);
        assert(event, 'NOT_FOUND', 'Không tìm thấy sự kiện.');
        return clone(event);
      });
    },

    async create(payload) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin', 'teacher']);
        assert(db.periods.some((item) => item.id === payload.periodId), 'VALIDATION', 'Giai đoạn không tồn tại.');
        const record = {
          id: newId('e'),
          periodId: payload.periodId,
          title: requireText(payload.title, 'Tên sự kiện', 3, 160),
          year: Number(payload.year) || 0,
          date: payload.date || '',
          summary: requireText(payload.summary, 'Tóm tắt', 10, 400),
          description: String(payload.description || ''),
          location: String(payload.location || ''),
          image: payload.image || null,
          tag: payload.tag || 'Việt Nam',
          tone: payload.tone || 'tone-info',
          atlasPosition: payload.atlasPosition || null,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.events.push(record);
        logActivity(db, actor, 'event.create', 'event', record.id, `Thêm sự kiện ${record.title}`);
        return clone(record);
      });
    },

    async update(id, patch) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin', 'teacher']);
        const record = db.events.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy sự kiện.');
        if (patch.title !== undefined) record.title = requireText(patch.title, 'Tên sự kiện', 3, 160);
        if (patch.summary !== undefined) record.summary = requireText(patch.summary, 'Tóm tắt', 10, 400);
        if (patch.description !== undefined) record.description = String(patch.description);
        if (patch.year !== undefined) record.year = Number(patch.year) || 0;
        if (patch.date !== undefined) record.date = String(patch.date);
        if (patch.location !== undefined) record.location = String(patch.location);
        if (patch.tag !== undefined) record.tag = String(patch.tag);
        if (patch.periodId !== undefined) {
          assert(db.periods.some((item) => item.id === patch.periodId), 'VALIDATION', 'Giai đoạn không tồn tại.');
          record.periodId = patch.periodId;
        }
        record.updatedAt = nowIso();
        logActivity(db, actor, 'event.update', 'event', record.id, `Cập nhật sự kiện ${record.title}`);
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const index = db.events.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy sự kiện.');
        const [removed] = db.events.splice(index, 1);
        db.timelines = db.timelines.map((timeline) => ({
          ...timeline,
          eventIds: timeline.eventIds.filter((eventId) => eventId !== id),
        }));
        db.causalityLinks = db.causalityLinks.filter(
          (link) => link.fromEventId !== id && link.toEventId !== id,
        );
        logActivity(db, actor, 'event.delete', 'event', removed.id, `Xóa sự kiện ${removed.title}`);
        return true;
      });
    },
  },

  /* ---------------- Timelines ---------------- */
  timelines: {
    async list(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.timelines];
        if (me.role === 'student') {
          list = list.filter((item) => item.ownerId === me.id || item.isPublic);
        }
        if (filters.ownerId) list = list.filter((item) => item.ownerId === filters.ownerId);
        if (filters.mine) list = list.filter((item) => item.ownerId === me.id);
        return sortByTimeDesc(list, 'updatedAt').map((item) => ({
          ...item,
          ownerName: db.users.find((user) => user.id === item.ownerId)?.fullName || 'Ẩn danh',
          events: item.eventIds
            .map((eventId) => db.events.find((event) => event.id === eventId))
            .filter(Boolean),
        }));
      });
    },

    async get(id) {
      return read((db) => {
        const me = requireUser(db);
        const timeline = db.timelines.find((item) => item.id === id);
        assert(timeline, 'NOT_FOUND', 'Không tìm thấy dòng thời gian.');
        if (me.role === 'student' && timeline.ownerId !== me.id && !timeline.isPublic) {
          throw new ApiError('FORBIDDEN', 'Dòng thời gian này không công khai.');
        }
        return {
          ...clone(timeline),
          ownerName: db.users.find((user) => user.id === timeline.ownerId)?.fullName || 'Ẩn danh',
          events: timeline.eventIds
            .map((eventId) => db.events.find((event) => event.id === eventId))
            .filter(Boolean),
        };
      });
    },

    async save(payload) {
      return mutate((db) => {
        const me = requireUser(db);
        assert(Array.isArray(payload.eventIds) && payload.eventIds.length > 0, 'VALIDATION', 'Cần chọn ít nhất một sự kiện.');
        assert(
          payload.eventIds.every((eventId) => db.events.some((event) => event.id === eventId)),
          'VALIDATION',
          'Có sự kiện không tồn tại.',
        );
        let record;
        if (payload.id) {
          record = db.timelines.find((item) => item.id === payload.id);
          assert(record, 'NOT_FOUND', 'Không tìm thấy dòng thời gian.');
          if (me.role === 'student' && record.ownerId !== me.id) {
            throw new ApiError('FORBIDDEN', 'Bạn chỉ được sửa dòng thời gian của mình.');
          }
        } else {
          record = {
            id: newId('t'),
            ownerId: me.id,
            viewCount: 0,
            createdAt: nowIso(),
            updatedAt: nowIso(),
          };
          db.timelines.push(record);
        }
        record.title = requireText(payload.title, 'Tiêu đề', 3, 120);
        record.description = String(payload.description || '');
        record.eventIds = [...new Set(payload.eventIds)];
        record.status = ['draft', 'published', 'archived'].includes(payload.status)
          ? payload.status
          : record.status || 'draft';
        record.isPublic = Boolean(payload.isPublic);
        record.updatedAt = nowIso();
        logActivity(db, me, 'timeline.update', 'timeline', record.id, `Lưu dòng thời gian ${record.title}`);
        return clone(record);
      });
    },

    async setStatus(id, status) {
      return mutate((db) => {
        const me = requireUser(db);
        const record = db.timelines.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy dòng thời gian.');
        if (me.role === 'student' && record.ownerId !== me.id) {
          throw new ApiError('FORBIDDEN', 'Bạn chỉ được sửa dòng thời gian của mình.');
        }
        assert(['draft', 'published', 'archived'].includes(status), 'VALIDATION', 'Trạng thái không hợp lệ.');
        record.status = status;
        record.updatedAt = nowIso();
        logActivity(db, me, 'timeline.status', 'timeline', record.id, `Đổi trạng thái thành ${status}`);
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const me = requireUser(db);
        const index = db.timelines.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy dòng thời gian.');
        if (me.role === 'student' && db.timelines[index].ownerId !== me.id) {
          throw new ApiError('FORBIDDEN', 'Bạn chỉ được xóa dòng thời gian của mình.');
        }
        const [removed] = db.timelines.splice(index, 1);
        logActivity(db, me, 'timeline.delete', 'timeline', removed.id, `Xóa dòng thời gian ${removed.title}`);
        return true;
      });
    },
  },

  /* ---------------- Causality ---------------- */
  causality: {
    async list(filters = {}) {
      return read((db) => {
        let list = [...db.causalityLinks];
        if (filters.eventId) {
          list = list.filter(
            (item) => item.fromEventId === filters.eventId || item.toEventId === filters.eventId,
          );
        }
        return list.map((link) => ({
          ...link,
          from: db.events.find((event) => event.id === link.fromEventId) || null,
          to: db.events.find((event) => event.id === link.toEventId) || null,
        }));
      });
    },

    async create(payload) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin', 'teacher']);
        assert(payload.fromEventId !== payload.toEventId, 'VALIDATION', 'Hai sự kiện phải khác nhau.');
        assert(
          db.events.some((item) => item.id === payload.fromEventId) &&
            db.events.some((item) => item.id === payload.toEventId),
          'VALIDATION',
          'Sự kiện không tồn tại.',
        );
        const record = {
          id: newId('cl'),
          fromEventId: payload.fromEventId,
          toEventId: payload.toEventId,
          relation: payload.relation || 'anh-huong',
          explanation: requireText(payload.explanation, 'Giải thích', 10, 500),
          strength: Math.min(5, Math.max(1, Number(payload.strength) || 3)),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.causalityLinks.push(record);
        logActivity(db, actor, 'causality.create', 'causality', record.id, 'Thêm liên kết nhân quả');
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin', 'teacher']);
        const index = db.causalityLinks.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy liên kết.');
        const [removed] = db.causalityLinks.splice(index, 1);
        logActivity(db, actor, 'causality.delete', 'causality', removed.id, 'Xóa liên kết nhân quả');
        return true;
      });
    },
  },

  /* ---------------- Quiz ---------------- */
  quiz: {
    async getQuestions() {
      return read((db) => {
        const me = requireUser(db);
        const list = [...db.quizQuestions];
        return me.role === 'student' ? list.map(stripQuestion) : list;
      });
    },

    async submit({ answers, durationSec }) {
      return mutate((db) => {
        const me = requireUser(db, ['student']);
        const questions = [...db.quizQuestions];
        assert(Array.isArray(answers) && answers.length === questions.length, 'VALIDATION', 'Số câu trả lời không hợp lệ.');
        const maxAttempts = Number(db.settings.find((item) => item.key === 'quizMaxAttempts')?.value ?? 3);
        const attempts = db.quizResults.filter((item) => item.userId === me.id).length;
        assert(attempts < maxAttempts, 'CONFLICT', `Bạn đã dùng hết ${maxAttempts} lượt làm bài.`);
        const details = questions.map((question, index) => {
          const picked = Number(answers[index]);
          return {
            id: question.id,
            picked,
            correctIndex: question.correctIndex,
            correct: picked === question.correctIndex,
            explanation: question.explanation,
          };
        });
        const score = details.filter((item) => item.correct).length;
        const result = {
          id: newId('qr'),
          userId: me.id,
          answers: answers.map(Number),
          score,
          total: questions.length,
          durationSec: Math.max(0, Math.round(Number(durationSec) || 0)),
          submittedAt: nowIso(),
        };
        db.quizResults.push(result);
        const passScore = Number(db.settings.find((item) => item.key === 'quizPassScore')?.value ?? 7);
        logActivity(db, me, 'quiz.submit', 'quizResult', result.id, `Hoàn thành bài kiểm tra ${score}/${questions.length}`);
        if (score >= passScore) {
          notify(db, me.id, 'Hoàn thành bài kiểm tra', `Bạn đạt ${score}/${questions.length}. Chúc mừng!`, 'quiz', 'quiz');
        }
        return { result: clone(result), details, passed: score >= passScore, passScore };
      });
    },

    async results(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.quizResults];
        if (me.role === 'student') list = list.filter((item) => item.userId === me.id);
        if (me.role === 'teacher') {
          const classIds = teacherClassIds(db, me.id);
          const studentIds = db.users
            .filter((user) => classIds.includes(user.classId))
            .map((user) => user.id);
          list = list.filter((item) => studentIds.includes(item.userId));
        }
        if (filters.userId) list = list.filter((item) => item.userId === filters.userId);
        return sortByTimeDesc(list, 'submittedAt').map((item) => ({
          ...item,
          studentName: db.users.find((user) => user.id === item.userId)?.fullName || 'Ẩn danh',
        }));
      });
    },

    async createQuestion(payload) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin', 'teacher']);
        assert(Array.isArray(payload.options) && payload.options.length === 4, 'VALIDATION', 'Cần đúng 4 đáp án.');
        const record = {
          id: newId('q'),
          eventId: payload.eventId || null,
          question: requireText(payload.question, 'Câu hỏi', 10, 300),
          options: payload.options.map((option) => requireText(option, 'Đáp án', 1, 120)),
          correctIndex: Math.min(3, Math.max(0, Number(payload.correctIndex) || 0)),
          explanation: requireText(payload.explanation, 'Giải thích', 10, 400),
          difficulty: ['easy', 'medium', 'hard'].includes(payload.difficulty) ? payload.difficulty : 'medium',
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.quizQuestions.push(record);
        logActivity(db, actor, 'quiz.create', 'quizQuestion', record.id, 'Thêm câu hỏi trắc nghiệm');
        return clone(record);
      });
    },

    async removeQuestion(id) {
      return mutate((db) => {
        const actor = requireUser(db, ['admin']);
        const index = db.quizQuestions.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy câu hỏi.');
        db.quizQuestions.splice(index, 1);
        logActivity(db, actor, 'quiz.delete', 'quizQuestion', id, 'Xóa câu hỏi trắc nghiệm');
        return true;
      });
    },
  },

  /* ---------------- Assignments ---------------- */
  assignments: {
    async list(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.assignments];
        if (me.role === 'student') list = list.filter((item) => item.classId === me.classId);
        if (me.role === 'teacher') {
          const ids = teacherClassIds(db, me.id);
          list = list.filter((item) => ids.includes(item.classId));
        }
        if (filters.classId) list = list.filter((item) => item.classId === filters.classId);
        if (filters.status) list = list.filter((item) => item.status === filters.status);
        return sortByTimeDesc(list, 'dueAt').map((item) => {
          const enriched = computeAssignmentState(item);
          const submissions = db.submissions.filter((submission) => submission.assignmentId === item.id);
          return {
            ...enriched,
            className: db.classes.find((clazz) => clazz.id === item.classId)?.name || '—',
            teacherName: db.users.find((user) => user.id === item.teacherId)?.fullName || '—',
            submissionCount: submissions.length,
            gradedCount: submissions.filter((submission) => submission.status === 'graded').length,
            mySubmission:
              me.role === 'student'
                ? submissions.find((submission) => submission.studentId === me.id) || null
                : undefined,
          };
        });
      });
    },

    async get(id) {
      return read((db) => {
        requireUser(db);
        const record = db.assignments.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy bài tập.');
        return {
          ...computeAssignmentState(record),
          className: db.classes.find((clazz) => clazz.id === record.classId)?.name || '—',
          teacherName: db.users.find((user) => user.id === record.teacherId)?.fullName || '—',
        };
      });
    },

    async create(payload) {
      return mutate((db) => {
        const me = requireUser(db, ['teacher', 'admin']);
        const clazz = db.classes.find((item) => item.id === payload.classId);
        assert(clazz, 'NOT_FOUND', 'Lớp học không tồn tại.');
        if (me.role === 'teacher') {
          assert(clazz.teacherId === me.id, 'FORBIDDEN', 'Bạn chỉ giao bài cho lớp mình phụ trách.');
        }
        assert(payload.dueAt && !Number.isNaN(Date.parse(payload.dueAt)), 'VALIDATION', 'Hạn nộp không hợp lệ.');
        const record = {
          id: newId('a'),
          classId: payload.classId,
          teacherId: me.id,
          title: requireText(payload.title, 'Tiêu đề', 5, 160),
          description: requireText(payload.description, 'Mô tả', 10, 1500),
          dueAt: new Date(payload.dueAt).toISOString(),
          status: 'open',
          maxScore: Number(payload.maxScore) || 10,
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        db.assignments.push(record);
        const students = db.users.filter((user) => user.classId === payload.classId && user.role === 'student');
        students.forEach((student) => {
          notify(db, student.id, 'Bài tập mới', `${record.title} - hạn nộp ${record.dueAt.slice(0, 10)}.`, 'assignment', 'assignments');
        });
        logActivity(db, me, 'assignment.create', 'assignment', record.id, `Giao bài ${record.title}`);
        return clone(record);
      });
    },

    async update(id, patch) {
      return mutate((db) => {
        const me = requireUser(db, ['teacher', 'admin']);
        const record = db.assignments.find((item) => item.id === id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy bài tập.');
        if (me.role === 'teacher') {
          assert(record.teacherId === me.id, 'FORBIDDEN', 'Bạn chỉ sửa bài tập của mình.');
        }
        if (patch.title !== undefined) record.title = requireText(patch.title, 'Tiêu đề', 5, 160);
        if (patch.description !== undefined) record.description = requireText(patch.description, 'Mô tả', 10, 1500);
        if (patch.dueAt !== undefined) {
          assert(!Number.isNaN(Date.parse(patch.dueAt)), 'VALIDATION', 'Hạn nộp không hợp lệ.');
          record.dueAt = new Date(patch.dueAt).toISOString();
        }
        if (patch.status !== undefined) {
          assert(['open', 'closed'].includes(patch.status), 'VALIDATION', 'Trạng thái không hợp lệ.');
          record.status = patch.status;
        }
        record.updatedAt = nowIso();
        logActivity(db, me, 'assignment.update', 'assignment', record.id, `Cập nhật bài ${record.title}`);
        return clone(record);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const me = requireUser(db, ['teacher', 'admin']);
        const index = db.assignments.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy bài tập.');
        if (me.role === 'teacher') {
          assert(db.assignments[index].teacherId === me.id, 'FORBIDDEN', 'Bạn chỉ xóa bài tập của mình.');
        }
        const [removed] = db.assignments.splice(index, 1);
        db.submissions = db.submissions.filter((item) => item.assignmentId !== id);
        logActivity(db, me, 'assignment.delete', 'assignment', removed.id, `Xóa bài ${removed.title}`);
        return true;
      });
    },
  },

  /* ---------------- Submissions ---------------- */
  submissions: {
    async list(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.submissions];
        if (me.role === 'student') list = list.filter((item) => item.studentId === me.id);
        if (me.role === 'teacher') {
          const assignmentIds = db.assignments
            .filter((item) => item.teacherId === me.id)
            .map((item) => item.id);
          list = list.filter((item) => assignmentIds.includes(item.assignmentId));
        }
        if (filters.assignmentId) list = list.filter((item) => item.assignmentId === filters.assignmentId);
        if (filters.studentId) list = list.filter((item) => item.studentId === filters.studentId);
        if (filters.status) list = list.filter((item) => item.status === filters.status);
        return sortByTimeDesc(list, 'submittedAt').map((item) => {
          const assignment = db.assignments.find((entry) => entry.id === item.assignmentId);
          const student = db.users.find((user) => user.id === item.studentId);
          return {
            ...item,
            assignmentTitle: assignment?.title || '—',
            maxScore: assignment?.maxScore ?? 10,
            className: db.classes.find((clazz) => clazz.id === assignment?.classId)?.name || '—',
            studentName: student?.fullName || 'Ẩn danh',
            late: assignment ? Date.parse(item.submittedAt) > Date.parse(assignment.dueAt) : false,
          };
        });
      });
    },

    async create({ assignmentId, content, fileName }) {
      return mutate((db) => {
        const me = requireUser(db, ['student']);
        const assignment = db.assignments.find((item) => item.id === assignmentId);
        assert(assignment, 'NOT_FOUND', 'Không tìm thấy bài tập.');
        assert(assignment.classId === me.classId, 'FORBIDDEN', 'Bài tập không thuộc lớp của bạn.');
        assert(assignment.status === 'open', 'CONFLICT', 'Bài tập đã đóng nhận bài.');
        const text = requireText(content, 'Nội dung bài làm', 20, 5000);
        const existing = db.submissions.find(
          (item) => item.assignmentId === assignmentId && item.studentId === me.id,
        );
        let record = existing;
        if (existing) {
          assert(existing.status !== 'graded', 'CONFLICT', 'Bài đã được chấm, không thể nộp lại.');
          existing.content = text;
          existing.fileName = fileName || existing.fileName || null;
          existing.submittedAt = nowIso();
          existing.status = 'submitted';
          existing.score = null;
          existing.feedback = null;
          existing.gradedBy = null;
          existing.gradedAt = null;
        } else {
          record = {
            id: newId('s'),
            assignmentId,
            studentId: me.id,
            content: text,
            fileName: fileName || null,
            submittedAt: nowIso(),
            status: 'submitted',
            score: null,
            feedback: null,
            gradedBy: null,
            gradedAt: null,
          };
          db.submissions.push(record);
        }
        const teacher = db.users.find((user) => user.id === assignment.teacherId);
        if (teacher) {
          notify(db, teacher.id, 'Có bài nộp mới', `${me.fullName} nộp bài "${assignment.title}".`, 'submission', 'assignments');
        }
        logActivity(db, me, 'submission.create', 'submission', record.id, `Nộp bài ${assignment.title}`);
        return clone(record);
      });
    },

    async grade(id, { score, feedback, status }) {
      return mutate((db) => {
        const me = requireUser(db, ['teacher', 'admin']);
        const submission = db.submissions.find((item) => item.id === id);
        assert(submission, 'NOT_FOUND', 'Không tìm thấy bài nộp.');
        const assignment = db.assignments.find((item) => item.id === submission.assignmentId);
        if (me.role === 'teacher') {
          assert(assignment?.teacherId === me.id, 'FORBIDDEN', 'Bạn chỉ chấm bài do mình giao.');
        }
        const maxScore = assignment?.maxScore ?? 10;
        const numericScore = Number(score);
        assert(Number.isFinite(numericScore) && numericScore >= 0 && numericScore <= maxScore, 'VALIDATION', `Điểm phải từ 0 đến ${maxScore}.`);
        const nextStatus = status || 'graded';
        assert(['graded', 'returned'].includes(nextStatus), 'VALIDATION', 'Trạng thái không hợp lệ.');
        submission.score = numericScore;
        submission.feedback = String(feedback || '').trim();
        submission.status = nextStatus;
        submission.gradedBy = me.id;
        submission.gradedAt = nowIso();
        notify(
          db,
          submission.studentId,
          nextStatus === 'graded' ? 'Bài làm đã được chấm' : 'Bài làm được trả lại',
          nextStatus === 'graded'
            ? `Bài "${assignment?.title}" đạt ${numericScore}/${maxScore}.`
            : `Bài "${assignment?.title}" cần nộp lại. ${submission.feedback}`,
          'grade',
          'assignments',
        );
        logActivity(db, me, 'submission.grade', 'submission', submission.id, `Chấm ${numericScore}/${maxScore}`);
        return clone(submission);
      });
    },

    async remove(id) {
      return mutate((db) => {
        const me = requireUser(db, ['student']);
        const index = db.submissions.findIndex((item) => item.id === id);
        assert(index >= 0, 'NOT_FOUND', 'Không tìm thấy bài nộp.');
        assert(db.submissions[index].studentId === me.id, 'FORBIDDEN', 'Bạn chỉ được thu hồi bài của mình.');
        assert(db.submissions[index].status !== 'graded', 'CONFLICT', 'Bài đã chấm không thể thu hồi.');
        db.submissions.splice(index, 1);
        logActivity(db, me, 'submission.remove', 'submission', id, 'Thu hồi bài nộp');
        return true;
      });
    },
  },

  /* ---------------- Notifications ---------------- */
  notifications: {
    async list() {
      return read((db) => {
        const me = requireUser(db);
        return sortByTimeDesc(
          db.notifications.filter((item) => item.userId === me.id),
          'createdAt',
        );
      });
    },

    async unreadCount() {
      return read((db) => {
        const me = findSessionUser(db);
        if (!me) return 0;
        return db.notifications.filter((item) => item.userId === me.id && !item.read).length;
      });
    },

    async markRead(id) {
      return mutate((db) => {
        const me = requireUser(db);
        const record = db.notifications.find((item) => item.id === id && item.userId === me.id);
        assert(record, 'NOT_FOUND', 'Không tìm thấy thông báo.');
        record.read = true;
        return clone(record);
      });
    },

    async markAllRead() {
      return mutate((db) => {
        const me = requireUser(db);
        db.notifications.forEach((item) => {
          if (item.userId === me.id) item.read = true;
        });
        return true;
      });
    },
  },

  /* ---------------- Activity logs ---------------- */
  activity: {
    async list(filters = {}) {
      return read((db) => {
        const me = requireUser(db);
        let list = [...db.activityLogs];
        if (me.role === 'teacher') list = list.filter((item) => item.actorId === me.id);
        if (me.role === 'student') list = list.filter((item) => item.actorId === me.id);
        if (filters.limit) list = list.slice(0, filters.limit);
        return sortByTimeDesc(list, 'createdAt').map((item) => ({
          ...item,
          actorName: db.users.find((user) => user.id === item.actorId)?.fullName || 'Hệ thống',
        }));
      });
    },
  },

  /* ---------------- Settings ---------------- */
  settings: {
    async get() {
      return read((db) => clone(db.settings));
    },

    async update(key, value) {
      return mutate((db) => {
        const me = requireUser(db, ['admin']);
        const record = db.settings.find((item) => item.key === key);
        assert(record, 'NOT_FOUND', 'Không tìm thấy cấu hình.');
        record.value = value;
        record.updatedBy = me.id;
        record.updatedAt = nowIso();
        logActivity(db, me, 'settings.update', 'settings', record.id, `Đổi ${record.label} thành ${String(value)}`);
        return clone(record);
      });
    },
  },

  /* ---------------- Admin dashboard ---------------- */
  stats: {
    async overview() {
      return read((db) => {
        requireUser(db, ['admin']);
        const students = db.users.filter((user) => user.role === 'student');
        const activeStudents = students.filter((user) => user.status === 'active');
        const results = db.quizResults;
        const avgQuiz = results.length
          ? Math.round((results.reduce((sum, item) => sum + item.score, 0) / results.length) * 10) / 10
          : 0;
        return {
          users: db.users.length,
          students: students.length,
          teachers: db.users.filter((user) => user.role === 'teacher').length,
          activeStudents: activeStudents.length,
          classes: db.classes.length,
          events: db.events.length,
          timelines: db.timelines.length,
          assignments: db.assignments.length,
          openAssignments: db.assignments.filter((item) => item.status === 'open').length,
          pendingSubmissions: db.submissions.filter((item) => item.status === 'submitted').length,
          avgQuiz,
          quizAttempts: results.length,
        };
      });
    },
  },

  /* ---------------- Utilities ---------------- */
  async reset() {
    return resetDatabase();
  },

  /** Thông tin công khai cho trang chủ (không cần đăng nhập). */
  public: {
    async overview() {
      return read((db) => ({
        events: [...db.events].sort((a, b) => a.year - b.year),
        periods: [...db.periods].sort((a, b) => a.order - b.order),
        classes: db.classes.map(({ id, name, schoolYear }) => ({ id, name, schoolYear })),
        stats: {
          events: db.events.length,
          learners: db.users.filter((user) => user.role === 'student').length,
          timelines: db.timelines.filter((item) => item.isPublic).length,
          questions: db.quizQuestions.length,
        },
      }));
    },
  },
};

const hashForDemo = hashPassword;


/* Giao diện cho bản HTML/CSS/JS thuần */
window.SuViet = Object.freeze({
  api,
  ApiError,
  DB_KEY,
  SESSION_KEY,
  configureApi,
  resetDatabase,
  hashForDemo,
  getSession,
});
