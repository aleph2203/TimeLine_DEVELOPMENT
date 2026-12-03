/* =========================================================
   Sử Việt — runtime dùng chung cho bản HTML/CSS/JS thuần
   Phụ thuộc: ../js/seed.js + ../js/api.js (nạp trước, dạng script cổ điển)
   ========================================================= */

const root = window.SuViet;
if (!root) {
  throw new Error('Chưa nạp js/api.js — hãy kiểm tra thứ tự script.');
}
export const api = root.api;
export const ApiError = root.ApiError;

/* ---------------------------- DOM & format ---------------------------- */

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const fmtDate = (value) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
        new Date(value),
      )
    : '—';

export const fmtDateTime = (value) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '—';

export function relativeTime(value) {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return fmtDate(value);
}

export function initials(name) {
  const parts = String(name || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const letters = parts.length > 1 ? [parts[0][0], parts.at(-1)[0]] : [parts[0]?.[0] || '?'];
  return letters.join('').toUpperCase();
}

export const roleLabels = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên' };

export const statusLabels = {
  active: 'Hoạt động',
  inactive: 'Tạm khóa',
  open: 'Đang nhận bài',
  closed: 'Đã đóng',
  submitted: 'Đang chờ chấm',
  graded: 'Đã chấm',
  returned: 'Bị trả lại',
  draft: 'Bản nháp',
  published: 'Đã công bố',
  archived: 'Lưu trữ',
  easy: 'Dễ',
  medium: 'Trung bình',
  hard: 'Khó',
};

export const relationLabels = {
  'lan-truyen': 'Lan truyền',
  'anh-huong': 'Ảnh hưởng',
  'nguyen-nhan': 'Nguyên nhân',
  'ke-tiep': 'Kế tiếp',
  'boi-canh': 'Bối cảnh',
};

const statusTone = {
  active: 'badge-success',
  inactive: 'badge-danger',
  open: 'badge-success',
  closed: 'badge-neutral',
  submitted: 'badge-warning',
  graded: 'badge-success',
  returned: 'badge-danger',
  draft: 'badge-neutral',
  published: 'badge-success',
  archived: 'badge-neutral',
  easy: 'badge-success',
  medium: 'badge-warning',
  hard: 'badge-danger',
};

export function badge(status) {
  return `<span class="badge ${statusTone[status] || 'badge-info'}">${esc(statusLabels[status] || status)}</span>`;
}

export const homeFor = (role) =>
  role === 'teacher'
    ? 'teacher-dashboard.html'
    : role === 'admin'
      ? 'admin-dashboard.html'
      : 'student-dashboard.html';

export function toMessage(error) {
  return error?.message || 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
}

/* ---------------------------- Theme ---------------------------- */

const THEME_KEY = 'su-viet-theme';

export function themeIsDark() {
  return document.documentElement.dataset.theme === 'dark';
}

export function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  const theme = saved || 'light';
  document.documentElement.dataset.theme = theme;
  return theme;
}

export function toggleTheme() {
  const next = themeIsDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* trình duyệt chặn localStorage — bỏ qua */
  }
  $$('[data-theme-toggle]').forEach((button) => {
    button.textContent = next === 'dark' ? '☀' : '☾';
    button.title = next === 'dark' ? 'Giao diện sáng' : 'Giao diện tối';
    button.setAttribute('aria-label', button.title);
  });
  return next;
}

export function bindThemeToggles() {
  $$('[data-theme-toggle]').forEach((button) => {
    if (button.dataset.bound) return;
    button.dataset.bound = '1';
    button.textContent = themeIsDark() ? '☀' : '☾';
    button.title = themeIsDark() ? 'Giao diện sáng' : 'Giao diện tối';
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', toggleTheme);
  });
}

/* ---------------------------- Toast ---------------------------- */

export function toast(message, type = 'info', title = '') {
  let stack = $('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const node = document.createElement('div');
  node.className = `toast ${type}`;
  node.innerHTML = `<div>${title ? `<strong>${esc(title)}</strong>` : ''}<span>${esc(message)}</span></div>`;
  stack.appendChild(node);
  window.setTimeout(() => node.remove(), 4200);
}

/* ---------------------------- Modals ---------------------------- */

export function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const first = modal.querySelector('input, select, textarea, button');
  first?.focus();
}

export function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

export function bindModal(modal) {
  if (!modal || modal.dataset.bound) return;
  modal.dataset.bound = '1';
  modal.addEventListener('click', (event) => {
    if (event.target === modal || event.target.closest('[data-close]')) closeModal(modal.id);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal(modal.id);
  });
}

/* ---------------------------- Session ---------------------------- */

export function currentUser() {
  try {
    return api.auth.current();
  } catch {
    return null;
  }
}

/**
 * Chặn truy cập trang theo vai trò. Trả về user hoặc null (đã chuyển trang).
 */
export function guard(roles) {
  const user = currentUser();
  if (!user) {
    const next = location.pathname.split('/').pop() + location.search;
    location.replace(`login.html?next=${encodeURIComponent(next)}`);
    return null;
  }
  if (roles && !roles.includes(user.role)) {
    location.replace('403.html');
    return null;
  }
  return user;
}

export async function logout() {
  try {
    await api.auth.logout();
  } catch {
    /* phiên đã hết hạn — vẫn chuyển trang */
  }
  location.href = 'index.html';
}

/* ---------------------------- Header ---------------------------- */

export const AREAS = {
  student: {
    label: 'Không gian học sinh',
    nav: [
      ['student-dashboard.html', 'Tổng quan', '▦'],
      ['student-timeline.html', 'Trục thời gian', '⌁'],
      ['student-causality.html', 'Sơ đồ nhân quả', '⌘'],
      ['student-quiz.html', 'Quiz ôn tập', '✓'],
      ['student-submission.html', 'Bài tự luận', '▤'],
    ],
  },
  teacher: {
    label: 'Không gian giáo viên',
    nav: [
      ['teacher-dashboard.html', 'Dashboard', '▦'],
      ['teacher-event-manage.html', 'Quản lý sự kiện', '▤'],
      ['teacher-timeline-build.html', 'Dựng trục thời gian', '↔'],
      ['teacher-causality-build.html', 'Dựng sơ đồ nhân quả', '⑂'],
      ['teacher-assignment.html', 'Giao & chấm bài', '✓'],
    ],
  },
  admin: {
    label: 'Không gian quản trị',
    nav: [
      ['admin-dashboard.html', 'Tổng quan hệ thống', '▦'],
      ['admin-user-management.html', 'Quản lý tài khoản', '♙'],
      ['admin-config.html', 'Cấu hình nội dung', '⚙'],
    ],
  },
};

function userMenuHtml(user) {
  return `
    <details class="user-menu">
      <summary>
        <span class="avatar">${esc(initials(user.fullName))}</span>
        <span class="header-user-text"><strong>${esc(user.fullName)}</strong><small>${esc(roleLabels[user.role])}</small></span>
        <span aria-hidden="true" class="tiny muted">▾</span>
      </summary>
      <div class="user-menu-panel">
        <p class="role">${esc(roleLabels[user.role])}</p>
        <a href="${homeFor(user.role)}">Không gian của tôi</a>
        <a href="profile.html">Hồ sơ cá nhân</a>
        <a href="settings.html">Cài đặt</a>
        <a href="notifications.html">Thông báo</a>
        <button type="button" class="danger" data-logout>Đăng xuất</button>
      </div>
    </details>`;
}

/**
 * Gắn header vào phần tử #site-header.
 * @param {{ area?: 'student'|'teacher'|'admin', active?: string, guest?: boolean }} options
 */
export function mountHeader({ area, active = '', guest = false } = {}) {
  const host = document.getElementById('site-header');
  if (!host) return;
  host.className = 'site-header';
  const user = currentUser();
  const areaInfo = area ? AREAS[area] : null;
  const brandHref = areaInfo && user ? homeFor(user.role) : 'index.html';

  const guestNav = `
    <nav class="site-nav" aria-label="Điều hướng chính">
      <a href="index.html" ${guest && active === 'home' ? 'aria-current="page"' : ''}>Trang chủ</a>
      <a href="index.html#timeline">Dòng lịch sử</a>
      <a href="visitor-preview.html" ${active === 'preview' ? 'aria-current="page"' : ''}>Xem thử</a>
      <a href="index.html#about">Về dự án</a>
    </nav>`;

  const appNav = areaInfo
    ? `<div class="wrap-wide"><nav class="app-nav" aria-label="${esc(areaInfo.label)}">
        ${areaInfo.nav
          .map(
            ([href, label, icon]) =>
              `<a href="${href}" ${href === active ? 'aria-current="page"' : ''}><span aria-hidden="true">${icon}</span>${esc(label)}</a>`,
          )
          .join('')}
      </nav></div>`
    : '';

  const mobileMenu = areaInfo
    ? ''
    : `<details class="user-menu" data-mobile-menu>
        <summary aria-label="Mở menu"><span aria-hidden="true">☰</span></summary>
        <div class="user-menu-panel">
          <a href="index.html">Trang chủ</a>
          <a href="index.html#timeline">Dòng lịch sử</a>
          <a href="visitor-preview.html">Xem thử</a>
          <a href="index.html#about">Về dự án</a>
          ${user ? '' : '<a href="login.html">Đăng nhập</a>'}
        </div>
      </details>`;

  const actions = user
    ? `<a class="btn-icon" href="notifications.html" aria-label="Thông báo" title="Thông báo">♢<span class="notif-count" hidden></span></a>
       ${userMenuHtml(user)}`
    : `<a class="btn" href="login.html">Đăng nhập</a>`;

  host.innerHTML = `
    <div class="wrap-wide header-inner">
      <a class="brand" href="${brandHref}">
        <span class="brand-mark">S</span>
        <span><strong class="brand-name">Lịch Sử</strong><span class="brand-sub">${areaInfo ? esc(areaInfo.label) : 'Lịch sử THPT'}</span></span>
      </a>
      ${areaInfo ? '' : guestNav}
      <div class="header-actions">
        <button type="button" class="btn-icon" data-theme-toggle aria-label="Chuyển giao diện sáng tối">☾</button>
        ${mobileMenu}
        ${actions}
      </div>
    </div>
    ${appNav}`;

  bindThemeToggles();

  host.querySelector('[data-logout]')?.addEventListener('click', logout);

  if (user) {
    api.notifications
      .unreadCount()
      .then((count) => {
        const dot = host.querySelector('.notif-count');
        if (dot && count > 0) {
          dot.hidden = false;
          dot.textContent = String(count);
        }
      })
      .catch(() => {});
  }
}

export function mountFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  host.className = 'site-footer';
  host.innerHTML = `
    <div class="wrap footer-inner">
      <span>© 2025 Sử Việt · Đồ án Lịch sử THPT</span>
      <span>
        <a href="index.html">Trang chủ</a> ·
        <a href="visitor-preview.html">Xem thử</a> ·
        <a href="login.html">Đăng nhập</a>
      </span>
    </div>`;
}

/* ---------------------------- View helpers ---------------------------- */

export function view() {
  return document.getElementById('view');
}

export function setHtml(target, html) {
  if (target) target.innerHTML = html;
}

export function loadingHtml(label = 'Đang tải dữ liệu…') {
  return `<div class="loading"><span class="spinner" aria-hidden="true"></span>${esc(label)}</div>`;
}

export function errorHtml(message, retrySelector = 'data-retry') {
  return `<div class="error-box" role="alert">
    <h3>Không tải được dữ liệu</h3>
    <p>${esc(message)}</p>
    <button type="button" class="btn" ${retrySelector}>Thử lại</button>
  </div>`;
}

export function emptyHtml(title, text = '', action = '') {
  return `<div class="empty">
    <h3>${esc(title)}</h3>
    ${text ? `<p>${esc(text)}</p>` : ''}
    ${action}
  </div>`;
}

/** Hiển thị trạng thái lỗi trong #view và cho phép tải lại. */
export function renderError(container, error, onRetry) {
  setHtml(container, errorHtml(toMessage(error)));
  container.querySelector('[data-retry]')?.addEventListener('click', onRetry);
}

/** Chạy nhiều truy vấn song song, trả về mảng kết quả. */
export const all = (promises) => Promise.all(promises);

export function pageQuery(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

/* ---------------------------- Sự kiện ---------------------------- */

const ATLAS_INDEX = { 'e-03': '1', 'e-04': '2', 'e-07': '3' };

export const scopeOf = (event) =>
  event.tag === 'Việt Nam' ? 'Lịch sử Việt Nam' : 'Lịch sử thế giới';

/** Ảnh minh họa sự kiện: cắt từ atlas (không CSS inline) hoặc ảnh Điện Biên Phủ. */
export function eventVisual(event) {
  const index = ATLAS_INDEX[event.id];
  if (index) {
    return `<div class="atlas" data-atlas="${index}" role="img" aria-label="Minh họa ${esc(event.title)}"></div>`;
  }
  return `<img src="../assets/images/dien-bien-phu.png" alt="Minh họa ${esc(event.title)}" />`;
}

export function busy(button, label = 'Đang xử lý…') {
  if (!button) return () => {};
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = `<span class="spinner spinner-sm" aria-hidden="true"></span> ${esc(label)}`;
  return () => {
    button.disabled = false;
    button.innerHTML = original;
  };
}

initTheme();
