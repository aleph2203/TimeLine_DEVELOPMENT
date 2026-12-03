import {
  $,
  api,
  currentUser,
  esc,
  homeFor,
  mountHeader,
  pageQuery,
  toMessage,
} from '../main.js';

const mode = document.body.dataset.auth;
mountHeader({ guest: true });

const errorBox = $('#form-error');
const successBox = $('#form-success');

function showError(message) {
  if (successBox) successBox.hidden = true;
  errorBox.hidden = false;
  errorBox.textContent = message;
}

function showSuccess(message) {
  errorBox.hidden = true;
  if (successBox) {
    successBox.hidden = false;
    successBox.textContent = message;
  }
}

function safeNext() {
  const next = pageQuery('next');
  return /^[a-z0-9-]+\.html(\?.*)?$/i.test(next) ? next : '';
}

function setBusy(button, busyLabel) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = busyLabel;
  return () => {
    button.disabled = false;
    button.textContent = original;
  };
}

/* ------------------------------ Đăng nhập ------------------------------ */
if (mode === 'login') {
  const me = currentUser();
  if (me) location.replace(safeNext() || homeFor(me.role));

  const form = $('#auth-form');

  document.querySelectorAll('[data-demo]').forEach((button) => {
    button.addEventListener('click', () => {
      form.email.value = button.dataset.demo;
      form.password.value = '123456';
      form.email.focus();
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const email = form.email.value.trim();
    const password = form.password.value;
    if (!email || !password) {
      showError('Vui lòng nhập email và mật khẩu.');
      return;
    }
    const restore = setBusy(form.querySelector('[type="submit"]'), 'Đang đăng nhập…');
    try {
      const { user } = await api.auth.login(email, password);
      location.href = safeNext() || homeFor(user.role);
    } catch (error) {
      restore();
      showError(toMessage(error));
    }
  });
}

/* ------------------------------ Đăng ký ------------------------------ */
if (mode === 'register') {
  const form = $('#auth-form');
  const classSelect = form.classId;
  const me = currentUser();
  if (me) location.replace(homeFor(me.role));

  api.public
    .overview()
    .then((data) => {
      classSelect.innerHTML =
        '<option value="">Chọn lớp của bạn</option>' +
        data.classes
          .map(
            (item) =>
              `<option value="${esc(item.id)}">${esc(item.name)} · ${esc(item.schoolYear)}</option>`,
          )
          .join('');
    })
    .catch(() => {
      classSelect.innerHTML = '<option value="">Không tải được danh sách lớp</option>';
    });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.hidden = true;

    const fullName = form.fullName.value.trim();
    const email = form.email.value.trim();
    const classId = form.classId.value;
    const password = form.password.value;
    const confirm = form.confirm.value;

    if (fullName.length < 3) return showError('Họ tên cần tối thiểu 3 ký tự.');
    if (!email.includes('@')) return showError('Email chưa hợp lệ.');
    if (!classId) return showError('Vui lòng chọn lớp học.');
    if (password.length < 6) return showError('Mật khẩu cần tối thiểu 6 ký tự.');
    if (password !== confirm) return showError('Mật khẩu nhập lại không khớp.');

    const restore = setBusy(form.querySelector('[type="submit"]'), 'Đang tạo tài khoản…');
    try {
      await api.auth.register({ fullName, email, password, classId });
      await api.auth.login(email, password);
      location.href = 'student-dashboard.html';
    } catch (error) {
      restore();
      showError(toMessage(error));
    }
  });
}

/* ------------------------------ Quên mật khẩu ------------------------------ */
if (mode === 'forgot') {
  const form = $('#auth-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.hidden = true;
    const email = form.email.value.trim();
    if (!email.includes('@')) {
      showError('Vui lòng nhập email hợp lệ.');
      return;
    }
    showSuccess(
      `Đã ghi nhận yêu cầu cho ${email}. Trong bản thử nghiệm, giáo viên hoặc quản trị viên sẽ cấp lại mật khẩu (mặc định 123456) trực tiếp cho bạn.`,
    );
    form.reset();
  });
}
