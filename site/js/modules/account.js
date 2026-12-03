import {
  $,
  api,
  badge,
  esc,
  fmtDate,
  fmtDateTime,
  guard,
  homeFor,
  initials,
  logout,
  mountFooter,
  mountHeader,
  relativeTime,
  roleLabels,
  themeIsDark,
  toast,
  toggleTheme,
  toMessage,
} from '../main.js';

const mode = document.body.dataset.account;
mountHeader({ guest: true });
mountFooter();

const user = guard();
if (user) {
  if (mode === 'profile') initProfile();
  if (mode === 'settings') initSettings();
  if (mode === 'notifications') initNotifications();
}

/* ------------------------------ Hồ sơ ------------------------------ */

function initProfile() {
  const card = $('#profile-card');
  const body = $('#profile-body');

  const renderCard = (current, classRoom) => {
    card.innerHTML = `
      <div class="profile-avatar">${esc(initials(current.fullName))}</div>
      <h2 class="card-title mt-16">${esc(current.fullName)}</h2>
      <p class="muted mt-8">${esc(current.email)}</p>
      <div class="row mt-16">
        <span class="badge badge-info">${esc(roleLabels[current.role])}</span>
        ${badge(current.status)}
      </div>
      <dl class="meta-list">
        ${
          current.role === 'student'
            ? `<div><dt>Lớp</dt><dd>${esc(classRoom?.name || '—')}</dd></div>
               <div><dt>Giáo viên chủ nhiệm</dt><dd>${esc(classRoom?.teacherName || '—')}</dd></div>`
            : `<div><dt>Quyền hạn</dt><dd>${esc(roleLabels[current.role])}</dd></div>`
        }
        <div><dt>Tham gia</dt><dd>${esc(fmtDate(current.createdAt))}</dd></div>
        <div><dt>Đăng nhập gần nhất</dt><dd>${esc(fmtDateTime(current.lastLoginAt))}</dd></div>
      </dl>`;
  };

  const renderForm = (current, classRoom) => {
    body.innerHTML = `
      <div class="card">
        <h2 class="card-title-sm">Thông tin hiển thị</h2>
        <form class="mt-16" id="profile-form" novalidate>
          <div class="form-error" id="profile-error" role="alert" hidden></div>
          <label class="field">
            <span class="label">Họ và tên</span>
            <input class="input" name="fullName" value="${esc(current.fullName)}" minlength="3" maxlength="80" required />
          </label>
          <label class="field">
            <span class="label">Email</span>
            <input class="input" value="${esc(current.email)}" disabled />
            <span class="hint">Email dùng để đăng nhập. Liên hệ quản trị viên nếu cần thay đổi.</span>
          </label>
          <div class="form-actions">
            <button class="btn-primary" type="submit">Lưu thay đổi</button>
            <a class="btn" href="settings.html">Đổi mật khẩu</a>
          </div>
        </form>
      </div>
      <div class="card">
        <h2 class="card-title-sm">Lối tắt</h2>
        <div class="grid-3 mt-16">
          <a class="btn" href="${homeFor(current.role)}">Không gian của tôi</a>
          <a class="btn" href="notifications.html">Thông báo</a>
          <a class="btn" href="settings.html">Cài đặt</a>
        </div>
      </div>`;

    const form = $('#profile-form');
    const error = $('#profile-error');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      error.hidden = true;
      const fullName = form.fullName.value.trim();
      if (fullName.length < 3) {
        error.hidden = false;
        error.textContent = 'Họ tên cần tối thiểu 3 ký tự.';
        return;
      }
      const button = form.querySelector('[type="submit"]');
      button.disabled = true;
      button.textContent = 'Đang lưu…';
      try {
        const updated = await api.auth.updateProfile({ fullName });
        renderCard(updated, classRoom);
        renderForm(updated, classRoom);
        toast('Đã cập nhật hồ sơ cá nhân.', 'success');
      } catch (err) {
        button.disabled = false;
        button.textContent = 'Lưu thay đổi';
        error.hidden = false;
        error.textContent = toMessage(err);
      }
    });
  };

  (async () => {
    let classRoom = null;
    if (user.role === 'student') {
      try {
        const classes = await api.classes.list();
        classRoom = classes[0] || null;
      } catch {
        classRoom = null;
      }
    }
    renderCard(user, classRoom);
    renderForm(user, classRoom);
  })();
}

/* ------------------------------ Cài đặt ------------------------------ */

function initSettings() {
  const grid = $('#settings-grid');
  grid.innerHTML = `
    <div class="card">
      <h2 class="card-title-sm">Giao diện</h2>
      <p class="muted mt-8">Chuyển giữa giao diện sáng và tối. Lựa chọn được lưu trên thiết bị.</p>
      <div class="row-between mt-16">
        <div><strong class="tiny">Chế độ hiện tại</strong><span class="muted tiny block" id="theme-label">${themeIsDark() ? 'Tối' : 'Sáng'}</span></div>
        <button type="button" class="btn" data-theme-toggle aria-label="Chuyển giao diện sáng tối">${themeIsDark() ? '☀ Chuyển sáng' : '☾ Chuyển tối'}</button>
      </div>
    </div>
    <div class="card">
      <h2 class="card-title-sm">Đổi mật khẩu</h2>
      <form class="mt-16" id="password-form" novalidate>
        <div class="form-error" id="password-error" role="alert" hidden></div>
        <div class="form-success" id="password-success" role="status" hidden></div>
        <label class="field"><span class="label">Mật khẩu hiện tại</span><input class="input" type="password" name="oldPassword" autocomplete="current-password" required /></label>
        <label class="field"><span class="label">Mật khẩu mới</span><input class="input" type="password" name="newPassword" minlength="6" autocomplete="new-password" required /></label>
        <label class="field"><span class="label">Xác nhận mật khẩu mới</span><input class="input" type="password" name="confirm" autocomplete="new-password" required /></label>
        <button class="btn-primary" type="submit">Cập nhật mật khẩu</button>
      </form>
    </div>
    <div class="card">
      <h2 class="card-title-sm">Phiên đăng nhập</h2>
      <p class="muted mt-8">Bạn đang đăng nhập với <strong>${esc(user.email)}</strong> · ${esc(roleLabels[user.role])}.</p>
      <div class="row mt-16">
        <a class="btn" href="profile.html">Xem hồ sơ</a>
        <button type="button" class="btn" data-settings-logout>Đăng xuất</button>
      </div>
    </div>
    <div class="card">
      <h2 class="card-title-sm">Dữ liệu mẫu</h2>
      <p class="muted mt-8">
        Website chạy với dữ liệu mô phỏng lưu trong trình duyệt (localStorage), khởi tạo từ <strong>db.json</strong>.
        ${user.role === 'admin' ? 'Bạn có thể khôi phục dữ liệu về trạng thái ban đầu.' : 'Liên hệ quản trị viên để khôi phục dữ liệu.'}
      </p>
      ${user.role === 'admin' ? '<button type="button" class="btn mt-16" id="reset-data">Khôi phục dữ liệu mẫu</button>' : ''}
    </div>`;

  grid.querySelector('[data-theme-toggle]').addEventListener('click', () => {
    toggleTheme();
    const label = grid.querySelector('#theme-label');
    const button = grid.querySelector('[data-theme-toggle]');
    const dark = themeIsDark();
    if (label) label.textContent = dark ? 'Tối' : 'Sáng';
    if (button) button.textContent = dark ? '☀ Chuyển sáng' : '☾ Chuyển tối';
  });

  grid.querySelector('[data-settings-logout]').addEventListener('click', () => {
    if (window.confirm('Đăng xuất khỏi Sử Việt?')) logout();
  });

  grid.querySelector('#reset-data')?.addEventListener('click', async () => {
    if (!window.confirm('Đặt lại toàn bộ dữ liệu về bản mẫu? Bạn sẽ được đăng xuất.')) return;
    try {
      await api.reset();
      sessionStorage.setItem('su-viet-flash', 'Đã khôi phục dữ liệu mẫu.');
      location.href = 'index.html';
    } catch (error) {
      toast(toMessage(error), 'error');
    }
  });

  const form = $('#password-form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const error = $('#password-error');
    const success = $('#password-success');
    error.hidden = true;
    success.hidden = true;
    const oldPassword = form.oldPassword.value;
    const newPassword = form.newPassword.value;
    const confirm = form.confirm.value;
    if (newPassword.length < 6) {
      error.hidden = false;
      error.textContent = 'Mật khẩu mới cần tối thiểu 6 ký tự.';
      return;
    }
    if (newPassword !== confirm) {
      error.hidden = false;
      error.textContent = 'Mật khẩu xác nhận không khớp.';
      return;
    }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    button.textContent = 'Đang cập nhật…';
    try {
      await api.auth.changePassword(oldPassword, newPassword);
      form.reset();
      success.hidden = false;
      success.textContent = 'Đã đổi mật khẩu thành công.';
      toast('Đã đổi mật khẩu thành công.', 'success');
    } catch (err) {
      error.hidden = false;
      error.textContent = toMessage(err);
    } finally {
      button.disabled = false;
      button.textContent = 'Cập nhật mật khẩu';
    }
  });
}

/* ------------------------------ Thông báo ------------------------------ */

const notifIcons = { grade: '✓', deadline: '◷', submission: '▤', account: '♙', quiz: '✓', assignment: '▤', system: '⚙' };

function initNotifications() {
  const list = $('#notif-list');
  const countLabel = $('#notif-count');
  const markAllButton = $('#mark-all');
  let items = [];

  const linkFor = (link) => {
    if (link === 'assignments') {
      return user.role === 'teacher'
        ? 'teacher-assignment.html'
        : user.role === 'admin'
          ? 'admin-dashboard.html'
          : 'student-submission.html';
    }
    if (link === 'quiz') return user.role === 'student' ? 'student-quiz.html' : homeFor(user.role);
    if (link === 'users') return user.role === 'admin' ? 'admin-user-management.html' : homeFor(user.role);
    return '';
  };

  const render = () => {
    const unread = items.filter((item) => !item.read).length;
    countLabel.textContent = items.length
      ? `${items.length} thông báo · ${unread} chưa đọc`
      : '';
    markAllButton.disabled = unread === 0;

    if (!items.length) {
      list.innerHTML = `<div class="empty"><h3>Hộp thư trống</h3><p>Bạn sẽ nhận thông báo khi có bài tập, điểm số hoặc cập nhật tài khoản.</p><a class="btn mt-16" href="${homeFor(user.role)}">Về không gian của tôi</a></div>`;
      return;
    }

    list.innerHTML = `<div class="notif-list">${items
      .map(
        (item) => `<button type="button" class="notif ${item.read ? '' : 'unread'}" data-id="${esc(item.id)}">
          <span class="icon" aria-hidden="true">${notifIcons[item.type] || '◈'}</span>
          <span class="grow">
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.body)}</p>
            <span class="meta"><span>${esc(relativeTime(item.createdAt))}</span><span>${item.read ? 'Đã đọc' : 'Chưa đọc →'}</span></span>
          </span>
        </button>`,
      )
      .join('')}</div>`;

    list.querySelectorAll('.notif').forEach((button) => {
      button.addEventListener('click', async () => {
        const item = items.find((entry) => entry.id === button.dataset.id);
        if (!item) return;
        try {
          if (!item.read) await api.notifications.markRead(item.id);
          const target = linkFor(item.link);
          if (target) {
            location.href = target;
            return;
          }
          await refresh();
        } catch (error) {
          toast(toMessage(error), 'error');
        }
      });
    });
  };

  const refresh = async () => {
    try {
      items = await api.notifications.list();
      render();
    } catch (error) {
      list.innerHTML = `<div class="error-box"><h3>Không tải được thông báo</h3><p>${esc(toMessage(error))}</p></div>`;
    }
  };

  markAllButton.addEventListener('click', async () => {
    try {
      await api.notifications.markAllRead();
      toast('Đã đánh dấu tất cả là đã đọc.', 'success');
      await refresh();
    } catch (error) {
      toast(toMessage(error), 'error');
    }
  });

  refresh();
}

/* Thông báo flash sau khi đặt lại dữ liệu */
const flash = sessionStorage.getItem('su-viet-flash');
if (flash) {
  sessionStorage.removeItem('su-viet-flash');
  toast(flash, 'success');
}
