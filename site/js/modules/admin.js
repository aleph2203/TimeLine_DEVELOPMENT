import {
  $,
  $$,
  api,
  badge,
  bindModal,
  closeModal,
  emptyHtml,
  esc,
  fmtDate,
  fmtDateTime,
  guard,
  mountHeader,
  openModal,
  renderError,
  roleLabels,
  toast,
  toMessage,
} from '../main.js';

const user = guard(['admin']);
const page = document.body.dataset.page;
const view = $('#view');

const ACTIVE_PAGE = {
  dashboard: 'admin-dashboard.html',
  users: 'admin-user-management.html',
  config: 'admin-config.html',
};

function appHead(kicker, title, desc, extra = '') {
  return `<div class="app-head">
    <div>
      <span class="kicker">${esc(kicker)}</span>
      <h1>${esc(title)}</h1>
      <p>${esc(desc)}</p>
    </div>
    <div class="row">${extra}</div>
  </div>`;
}

function widthClass(value) {
  return `w-${Math.max(0, Math.min(100, Math.round(value / 5) * 5))}`;
}

function emailLooksValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

const CURRICULUM = [
  {
    id: 'history-10',
    grade: 10,
    chapters: [
      {
        title: 'Chương I · Nhập môn lịch sử',
        theme: 'Nhận thức và phương pháp học tập',
        lessons: [
          'Hiện thực lịch sử và nhận thức lịch sử',
          'Tri thức lịch sử và cuộc sống',
          'Sử học với các lĩnh vực khoa học',
        ],
      },
      {
        title: 'Chương II · Các nền văn minh thế giới',
        theme: 'Từ phương Đông cổ đại đến thời Phục hưng',
        lessons: [
          'Văn minh Ai Cập và Lưỡng Hà cổ đại',
          'Văn minh Ấn Độ và Trung Hoa cổ – trung đại',
          'Văn minh Hy Lạp – La Mã và Phục hưng',
        ],
      },
      {
        title: 'Chương III · Văn minh Việt Nam',
        theme: 'Cộng đồng dân tộc và di sản',
        lessons: ['Văn minh Văn Lang – Âu Lạc', 'Văn minh Đại Việt', 'Cộng đồng các dân tộc Việt Nam'],
      },
    ],
  },
  {
    id: 'history-11',
    grade: 11,
    chapters: [
      {
        title: 'Chương I · Cách mạng tư sản',
        theme: 'Sự hình thành chủ nghĩa tư bản',
        lessons: [
          'Một số vấn đề chung về cách mạng tư sản',
          'Cách mạng tư sản Anh và chiến tranh giành độc lập ở Bắc Mỹ',
          'Cách mạng Pháp cuối thế kỷ XVIII',
        ],
      },
      {
        title: 'Chương II · Chủ nghĩa xã hội',
        theme: 'Từ Cách mạng Tháng Mười Nga đến hiện nay',
        lessons: [
          'Sự ra đời của Liên bang Cộng hòa XHCN Xô viết',
          'Sự phát triển của chủ nghĩa xã hội sau năm 1945',
          'Chủ nghĩa xã hội từ năm 1991 đến nay',
        ],
      },
      {
        title: 'Chương III · Lịch sử giữ nước',
        theme: 'Chiến tranh bảo vệ Tổ quốc và khởi nghĩa',
        lessons: [
          'Các cuộc chiến tranh bảo vệ Tổ quốc trước năm 1945',
          'Các cuộc khởi nghĩa và chiến tranh giải phóng',
          'Lịch sử bảo vệ chủ quyền biển đảo Việt Nam',
        ],
      },
    ],
  },
  {
    id: 'history-12',
    grade: 12,
    chapters: [
      {
        title: 'Chương I · Thế giới từ năm 1945',
        theme: 'Trật tự thế giới và quan hệ quốc tế',
        lessons: ['Liên Hợp Quốc', 'Trật tự thế giới trong Chiến tranh lạnh', 'ASEAN: Những chặng đường lịch sử'],
      },
      {
        title: 'Chương II · Việt Nam từ năm 1930 đến 1975',
        theme: 'Độc lập dân tộc và thống nhất đất nước',
        lessons: [
          'Cách mạng Tháng Tám năm 1945',
          'Kháng chiến chống thực dân Pháp (1945–1954)',
          'Kháng chiến chống Mỹ, cứu nước (1954–1975)',
        ],
      },
      {
        title: 'Chương III · Việt Nam từ năm 1975 đến nay',
        theme: 'Xây dựng, đổi mới và hội nhập',
        lessons: [
          'Xây dựng và bảo vệ Tổ quốc sau năm 1975',
          'Công cuộc Đổi mới từ năm 1986',
          'Hội nhập quốc tế và vị thế Việt Nam',
        ],
      },
    ],
  },
];

const actions = {
  dashboard,
  users: usersPage,
  config,
};

if (user) {
  mountHeader({ area: 'admin', active: ACTIVE_PAGE[page] || 'admin-dashboard.html' });
  actions[page]?.();
}

/* ------------------------------ Tổng quan hệ thống ------------------------------ */

async function dashboard() {
  try {
    const [stats, users, activity, classes] = await Promise.all([
      api.stats.overview(),
      api.users.list(),
      api.activity.list({ limit: 8 }),
      api.classes.list(),
    ]);

    const roleCounts = ['student', 'teacher', 'admin'].map((role) => ({
      role,
      count: users.filter((item) => item.role === role).length,
    }));

    view.innerHTML = `
      ${appHead(
        'Quản trị · Lịch sử THPT',
        'Tổng quan hệ thống',
        'Người dùng, nội dung và hoạt động trong một góc nhìn.',
        '<span class="data-chip">Dữ liệu cục bộ · db.json</span>',
      )}
      <div class="grid-4">
        <a class="stat" href="admin-user-management.html"><div class="stat-top"><span class="stat-value">${stats.users}</span><span class="dot red"></span></div><span class="stat-label">Tổng tài khoản</span><span class="stat-meta">${stats.activeStudents} học sinh đang hoạt động</span></a>
        <a class="stat" href="admin-user-management.html"><div class="stat-top"><span class="stat-value">${stats.classes}</span><span class="dot"></span></div><span class="stat-label">Lớp học</span><span class="stat-meta">${stats.teachers} giáo viên phụ trách</span></a>
        <a class="stat" href="admin-config.html"><div class="stat-top"><span class="stat-value">${stats.events}</span><span class="dot"></span></div><span class="stat-label">Sự kiện lịch sử</span><span class="stat-meta">${stats.timelines} trục thời gian</span></a>
        <a class="stat" href="admin-dashboard.html"><div class="stat-top"><span class="stat-value">${stats.pendingSubmissions}</span><span class="dot red"></span></div><span class="stat-label">Bài chờ chấm</span><span class="stat-meta">${stats.openAssignments} bài tập đang mở</span></a>
      </div>

      <div class="split split-350 mt-24">
        <div class="card">
          <div class="row-between">
            <h2 class="card-title-sm">Phân bổ người dùng</h2>
            <a class="btn btn-sm" href="admin-user-management.html">Quản lý tài khoản →</a>
          </div>
          <div class="role-bars mt-16">
            ${roleCounts
              .map(
                (item) => `<div class="role-bar">
                  <div class="top"><span>${roleLabels[item.role]}</span><strong>${item.count} tài khoản · ${users.length ? Math.round((item.count / users.length) * 100) : 0}%</strong></div>
                  <div class="track"><span class="${widthClass(users.length ? (item.count / users.length) * 100 : 0)}"></span></div>
                </div>`,
              )
              .join('')}
          </div>

          <div class="grid-2 mt-24">
            <div class="mini-card"><strong>Điểm quiz trung bình</strong><p class="stat-value mt-8">${stats.avgQuiz}/10</p><p>${stats.quizAttempts} lượt làm bài</p></div>
            <div class="mini-card"><strong>Bài nộp chờ xử lý</strong><p class="stat-value mt-8">${stats.pendingSubmissions}</p><p>${stats.assignments} bài tập đã giao</p></div>
          </div>

          <div class="row-between mt-24">
            <h3 class="card-title-sm">Lớp học</h3>
            <span class="muted tiny">${classes.length} lớp</span>
          </div>
          <div class="class-chips mt-8">
            ${classes
              .map(
                (clazz) => `<span class="class-chip"><strong>${esc(clazz.name)}</strong><span class="count">${clazz.studentCount} HS</span></span>`,
              )
              .join('')}
          </div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Hoạt động gần đây</h2>
            <p class="muted tiny mt-8">Nhật ký thao tác trên hệ thống.</p>
            ${
              activity.length
                ? `<ol class="activity-list">${activity
                    .map(
                      (log) => `<li>${esc(log.detail)}<span class="meta">${esc(fmtDateTime(log.createdAt))} · ${esc(log.actorName)}</span></li>`,
                    )
                    .join('')}</ol>`
                : '<p class="muted mt-16">Chưa có hoạt động nào.</p>'
            }
            <p class="row-note mt-16">Toàn bộ thao tác được ghi nhận trong nhật ký cục bộ và không gửi ra ngoài trình duyệt.</p>
          </div>
        </aside>
      </div>`;
  } catch (error) {
    renderError(view, error, dashboard);
  }
}

/* ------------------------------ Quản lý tài khoản ------------------------------ */

async function usersPage() {
  try {
    let [users, classes] = await Promise.all([api.users.list(), api.classes.list()]);
    let editingId = null;
    let query = '';
    let roleFilter = 'all';
    let classFilter = 'all';

    view.innerHTML = `
      ${appHead(
        'Quản trị · Thành viên',
        'Quản lý tài khoản',
        'Quản lý thành viên, phân quyền và tổ chức lớp học.',
        '<button type="button" class="btn-primary" id="new-account">+ Thêm tài khoản</button>',
      )}
      <div class="split split-350">
        <div class="card">
          <div class="toolbar mb-16">
            <input class="input" id="user-search" type="search" placeholder="Tìm họ tên hoặc email…" aria-label="Tìm tài khoản" />
            <select class="select" id="role-filter" aria-label="Lọc theo vai trò">
              <option value="all">Tất cả vai trò</option>
              <option value="student">Học sinh</option>
              <option value="teacher">Giáo viên</option>
              <option value="admin">Quản trị viên</option>
            </select>
            <select class="select" id="class-filter" aria-label="Lọc theo lớp"></select>
          </div>
          <span class="muted tiny" id="user-count"></span>
          <div id="user-table" class="mt-8"></div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Tổ chức lớp học</h2>
            <div class="class-chips mt-16" id="class-chips"></div>
            <form id="class-form" class="stack mt-16" novalidate>
              <label class="field"><span class="label">Tên lớp mới</span><input class="input" name="name" placeholder="Ví dụ: 10A1" required minlength="2" maxlength="20" /></label>
              <label class="field"><span class="label">Giáo viên phụ trách</span><select class="select" name="teacherId"></select></label>
              <label class="field"><span class="label">Năm học</span><input class="input" name="schoolYear" value="2024-2025" maxlength="12" /></label>
              <div class="form-error" id="class-error" role="alert" hidden></div>
              <div class="form-actions"><button class="btn" type="submit">+ Thêm lớp</button></div>
            </form>
          </div>
          <div class="note-box">
            <strong>Lưu ý phân quyền</strong>
            Tài khoản đang đăng nhập không thể tự khóa hoặc tự xóa. Học sinh bắt buộc thuộc một lớp trước khi nhận bài
            tập.
          </div>
        </aside>
      </div>`;

    const tableHost = $('#user-table');
    const countLabel = $('#user-count');
    const classChips = $('#class-chips');
    const classSelect = $('#class-filter');
    const classForm = $('#class-form');

    const classNameOf = (id) => classes.find((item) => item.id === id)?.name || '—';

    const renderClassSelect = () => {
      classSelect.innerHTML = `<option value="all">Tất cả lớp</option>${classes
        .map((clazz) => `<option value="${clazz.id}">${esc(clazz.name)}</option>`)
        .join('')}`;
      classSelect.value = classes.some((clazz) => clazz.id === classFilter) ? classFilter : 'all';
      if (classSelect.value === 'all') classFilter = 'all';

      classForm.elements.teacherId.innerHTML = `<option value="">Chưa phân công</option>${users
        .filter((item) => item.role === 'teacher')
        .map((item) => `<option value="${item.id}">${esc(item.fullName)}</option>`)
        .join('')}`;
    };

    const renderChips = () => {
      classChips.innerHTML = classes.length
        ? classes
            .map(
              (clazz) => `<span class="class-chip"><strong>${esc(clazz.name)}</strong><span class="count">${clazz.studentCount} HS</span><button type="button" data-remove-class="${clazz.id}" aria-label="Xóa lớp ${esc(clazz.name)}">×</button></span>`,
            )
            .join('')
        : '<span class="muted tiny">Chưa có lớp học.</span>';
    };

    const renderTable = () => {
      const q = query.trim().toLowerCase();
      const list = users.filter((item) => {
        const text = `${item.fullName} ${item.email}`.toLowerCase();
        if (q && !text.includes(q)) return false;
        if (roleFilter !== 'all' && item.role !== roleFilter) return false;
        if (classFilter !== 'all' && item.classId !== classFilter) return false;
        return true;
      });
      countLabel.textContent = `${list.length}/${users.length} tài khoản`;
      tableHost.innerHTML = list.length
        ? `<div class="table-wrap"><table class="data">
            <thead><tr><th>Thành viên</th><th>Vai trò</th><th>Lớp</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>${list
              .map(
                (item) => `<tr>
                  <td><strong>${esc(item.fullName)}${item.id === user.id ? ' (bạn)' : ''}</strong><small>${esc(item.email)}</small></td>
                  <td>${esc(roleLabels[item.role])}</td>
                  <td>${item.classId ? esc(classNameOf(item.classId)) : '—'}</td>
                  <td>${badge(item.status)}</td>
                  <td><div class="row">
                    <button type="button" class="btn btn-sm" data-edit-user="${item.id}">Sửa</button>
                    <button type="button" class="btn btn-sm" data-toggle-user="${item.id}" ${item.id === user.id ? 'disabled' : ''}>${item.status === 'active' ? 'Khóa' : 'Mở'}</button>
                    <button type="button" class="btn btn-sm" data-reset-user="${item.id}">Mật khẩu</button>
                    <button type="button" class="btn btn-sm btn-ghost-danger" data-remove-user="${item.id}" ${item.id === user.id ? 'disabled' : ''}>Xóa</button>
                  </div></td>
                </tr>`,
              )
              .join('')}</tbody>
          </table></div>`
        : emptyHtml('Không có tài khoản phù hợp', 'Thử đổi từ khóa hoặc bỏ bộ lọc vai trò / lớp học.');
    };

    const toggleClassField = () => {
      const form = $('#account-form');
      $('#account-class-field').hidden = form.elements.role.value !== 'student';
      $('#account-password-field').hidden = Boolean(editingId);
    };

    const openAccount = (target) => {
      const modal = $('#account-modal');
      bindModal(modal);
      const form = $('#account-form');
      form.reset();
      $('#account-error').hidden = true;
      editingId = target?.id || null;
      $('#account-modal-title').textContent = target ? 'Chỉnh sửa tài khoản' : 'Tài khoản mới';
      form.elements.classId.innerHTML = `<option value="">Chọn lớp…</option>${classes
        .map((clazz) => `<option value="${clazz.id}">${esc(clazz.name)}</option>`)
        .join('')}`;
      if (target) {
        form.elements.fullName.value = target.fullName;
        form.elements.email.value = target.email;
        form.elements.role.value = target.role;
        form.elements.status.value = target.status;
        form.elements.classId.value = target.classId || '';
        form.elements.password.value = '';
      } else {
        form.elements.classId.value = classes[0]?.id || '';
      }
      toggleClassField();
      openModal('account-modal');
    };

    renderClassSelect();
    renderChips();
    renderTable();

    $('#user-search').addEventListener('input', (event) => {
      query = event.target.value;
      renderTable();
    });

    $('#role-filter').addEventListener('change', (event) => {
      roleFilter = event.target.value;
      renderTable();
    });

    classSelect.addEventListener('change', (event) => {
      classFilter = event.target.value;
      renderTable();
    });

    tableHost.addEventListener('click', async (event) => {
      const editBtn = event.target.closest('[data-edit-user]');
      if (editBtn) {
        openAccount(users.find((item) => item.id === editBtn.dataset.editUser));
        return;
      }
      const toggleBtn = event.target.closest('[data-toggle-user]');
      if (toggleBtn) {
        const target = users.find((item) => item.id === toggleBtn.dataset.toggleUser);
        try {
          await api.users.setStatus(target.id, target.status === 'active' ? 'inactive' : 'active');
          users = await api.users.list();
          renderTable();
          toast(target.status === 'active' ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể đổi trạng thái');
        }
        return;
      }
      const resetBtn = event.target.closest('[data-reset-user]');
      if (resetBtn) {
        const target = users.find((item) => item.id === resetBtn.dataset.resetUser);
        if (!window.confirm(`Đặt lại mật khẩu của ${target.fullName} về 123456?`)) return;
        try {
          const result = await api.users.resetPassword(target.id);
          toast(`Đã đặt lại mật khẩu ${result.email} thành ${result.password}.`, 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể đặt lại mật khẩu');
        }
        return;
      }
      const removeBtn = event.target.closest('[data-remove-user]');
      if (removeBtn) {
        const target = users.find((item) => item.id === removeBtn.dataset.removeUser);
        if (!window.confirm(`Xóa tài khoản ${target.fullName}? Hành động này không thể hoàn tác.`)) return;
        try {
          await api.users.remove(target.id);
          if (editingId === target.id) closeModal('account-modal');
          [users, classes] = await Promise.all([api.users.list(), api.classes.list()]);
          renderClassSelect();
          renderChips();
          renderTable();
          toast('Đã xóa tài khoản.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể xóa tài khoản');
        }
      }
    });

    $('#new-account').addEventListener('click', () => openAccount(null));

    $('#account-form').addEventListener('change', (event) => {
      if (event.target.name === 'role') toggleClassField();
    });

    $('#account-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const errorBox = $('#account-error');
      const submit = form.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(form).entries());
      errorBox.hidden = true;

      if (String(data.fullName).trim().length < 3) {
        errorBox.textContent = 'Họ tên cần tối thiểu 3 ký tự.';
        errorBox.hidden = false;
        return;
      }
      if (!emailLooksValid(data.email)) {
        errorBox.textContent = 'Email chưa hợp lệ.';
        errorBox.hidden = false;
        return;
      }
      if (data.role === 'student' && !data.classId) {
        errorBox.textContent = 'Học sinh cần được xếp lớp.';
        errorBox.hidden = false;
        return;
      }
      if (!editingId && data.password && data.password.length < 6) {
        errorBox.textContent = 'Mật khẩu tối thiểu 6 ký tự.';
        errorBox.hidden = false;
        return;
      }

      submit.disabled = true;
      try {
        const payload = {
          fullName: data.fullName,
          email: data.email,
          role: data.role,
          status: data.status,
          classId: data.role === 'student' ? data.classId : null,
        };
        if (editingId) {
          await api.users.update(editingId, payload);
          toast('Đã cập nhật tài khoản.', 'success');
        } else {
          await api.users.create({ ...payload, password: data.password || undefined });
          toast('Đã tạo tài khoản mới (mật khẩu mặc định 123456 nếu để trống).', 'success');
        }
        closeModal('account-modal');
        [users, classes] = await Promise.all([api.users.list(), api.classes.list()]);
        renderClassSelect();
        renderChips();
        renderTable();
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });

    classForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const errorBox = $('#class-error');
      const submit = classForm.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(classForm).entries());
      errorBox.hidden = true;
      if (String(data.name).trim().length < 2) {
        errorBox.textContent = 'Tên lớp cần tối thiểu 2 ký tự.';
        errorBox.hidden = false;
        return;
      }
      submit.disabled = true;
      try {
        await api.classes.create({
          name: data.name,
          schoolYear: data.schoolYear || '2024-2025',
          teacherId: data.teacherId || null,
        });
        classForm.reset();
        classForm.elements.schoolYear.value = '2024-2025';
        [users, classes] = await Promise.all([api.users.list(), api.classes.list()]);
        renderClassSelect();
        renderChips();
        renderTable();
        toast('Đã tạo lớp học.', 'success');
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });

    classChips.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-remove-class]');
      if (!button) return;
      const target = classes.find((item) => item.id === button.dataset.removeClass);
      if (!window.confirm(`Xóa lớp ${target.name}?`)) return;
      try {
        await api.classes.remove(target.id);
        [users, classes] = await Promise.all([api.users.list(), api.classes.list()]);
        renderClassSelect();
        renderChips();
        renderTable();
        toast('Đã xóa lớp.', 'success');
      } catch (error) {
        toast(toMessage(error), 'danger', 'Không thể xóa lớp');
      }
    });
  } catch (error) {
    renderError(view, error, usersPage);
  }
}

/* ------------------------------ Cấu hình nội dung ------------------------------ */

async function config() {
  try {
    let [periods, settings] = await Promise.all([api.periods.list(), api.settings.get()]);
    let bookIndex = 0;
    let editingPeriodId = null;
    const hiddenLessons = new Set();
    const drafts = Object.fromEntries(settings.map((item) => [item.key, String(item.value)]));

    view.innerHTML = `
      ${appHead(
        'Quản trị · Lịch sử THPT',
        'Cấu hình nội dung',
        'Tổ chức giai đoạn lịch sử, chương trình và thiết lập hệ thống.',
        '<span class="data-chip">Cấu hình áp dụng tức thì</span>',
      )}
      <div class="card">
        <div class="row-between">
          <div>
            <span class="kicker">Cấu trúc giáo trình THPT</span>
            <h2 class="card-title-sm mt-8">3 quyển · 27 bài học</h2>
            <p class="muted tiny mt-8">Kiểm soát chương, bài và trạng thái hiển thị trong toàn hệ thống.</p>
          </div>
          <div class="book-tabs" id="book-tabs" aria-label="Chọn quyển giáo trình"></div>
        </div>
        <div class="chapter-grid" id="book-chapters"></div>
      </div>

      <div class="split split-350 mt-24">
        <div>
          <div class="row-between">
            <h2 class="card-title-sm">Giai đoạn lịch sử</h2>
            <button type="button" class="btn-primary" id="new-period">+ Thêm giai đoạn</button>
          </div>
          <div class="grid-2 mt-16" id="period-grid"></div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Thiết lập hệ thống</h2>
            <p class="muted tiny mt-8">Áp dụng ngay cho toàn bộ người dùng.</p>
            <div class="settings-grid mt-16" id="settings-grid"></div>
          </div>
          <div class="card">
            <h2 class="card-title-sm">Dữ liệu mẫu</h2>
            <p class="muted tiny mt-8">Khôi phục toàn bộ dữ liệu về trạng thái ban đầu trong db.json. Tài khoản demo dùng mật khẩu 123456.</p>
            <button type="button" class="btn btn-block mt-16" id="reset-data">Đặt lại dữ liệu mẫu</button>
          </div>
          <div class="note-box">
            <strong>Ẩn bài học</strong>
            Nút Ẩn/Hiện chỉ thay đổi trong phiên làm việc hiện tại để bạn duyệt nhanh giáo trình. Cấu trúc chính thức
            vẫn lưu trong db.json.
          </div>
        </aside>
      </div>`;

    const tabsHost = $('#book-tabs');
    const chaptersHost = $('#book-chapters');
    const periodHost = $('#period-grid');
    const settingsHost = $('#settings-grid');

    const renderTabs = () => {
      tabsHost.innerHTML = CURRICULUM.map(
        (book, index) =>
          `<button type="button" class="book-tab" aria-pressed="${index === bookIndex}" data-book="${index}">Lịch sử ${book.grade}</button>`,
      ).join('');
    };

    const renderChapters = () => {
      const book = CURRICULUM[bookIndex];
      chaptersHost.innerHTML = book.chapters
        .map((chapter, chapterIndex) => {
          const lessons = chapter.lessons.map((title, lessonIndex) => ({
            id: `${book.id}-${chapterIndex + 1}-${lessonIndex + 1}`,
            number: chapterIndex * 3 + lessonIndex + 1,
            title,
          }));
          return `<article class="chapter">
            <div class="top">
              <span class="num">${String(chapterIndex + 1).padStart(2, '0')}</span>
              <span class="badge badge-neutral">${lessons.length} bài</span>
            </div>
            <h3>${esc(chapter.title)}</h3>
            <p class="theme">${esc(chapter.theme)}</p>
            <ul class="lesson-list">
              ${lessons
                .map((lesson) => {
                  const hidden = hiddenLessons.has(lesson.id);
                  return `<li class="${hidden ? 'hidden-lesson' : ''}">
                    <span class="num">${lesson.number}</span>
                    <span class="lesson-title">${esc(lesson.title)}</span>
                    <button type="button" class="hide-btn" data-lesson="${lesson.id}">${hidden ? 'Hiện' : 'Ẩn'}</button>
                  </li>`;
                })
                .join('')}
            </ul>
          </article>`;
        })
        .join('');
    };

    const renderPeriods = () => {
      periodHost.innerHTML = periods.length
        ? periods
            .map(
              (period, index) => `<div class="card">
                <div class="row-between">
                  <span class="badge badge-neutral">${period.startYear} – ${period.endYear}</span>
                  <span class="badge badge-info">${String(index + 1).padStart(2, '0')}</span>
                </div>
                <h3 class="card-title-sm mt-8">${esc(period.name)}</h3>
                <p class="muted tiny mt-8">${esc(period.theme)}</p>
                ${period.description ? `<p class="tiny mt-8">${esc(period.description)}</p>` : ''}
                <div class="row mt-16">
                  <button type="button" class="btn btn-sm" data-edit-period="${period.id}">Chỉnh sửa</button>
                  <button type="button" class="btn btn-sm btn-ghost-danger" data-remove-period="${period.id}">Xóa</button>
                </div>
              </div>`,
            )
            .join('')
        : emptyHtml('Chưa có giai đoạn', 'Thêm giai đoạn đầu tiên để tổ chức sự kiện lịch sử.');
    };

    const renderSettings = () => {
      settingsHost.innerHTML = settings
        .map((setting) => {
          const draft = drafts[setting.key] ?? String(setting.value);
          const control =
            typeof setting.value === 'boolean'
              ? `<select class="select" data-setting="${setting.key}"><option value="true" ${draft === 'true' ? 'selected' : ''}>Bật</option><option value="false" ${draft !== 'true' ? 'selected' : ''}>Tắt</option></select>`
              : `<input class="input" type="${typeof setting.value === 'number' ? 'number' : 'text'}" data-setting="${setting.key}" value="${esc(draft)}" />`;
          return `<div class="setting-row">
            <div>
              <span class="label block">${esc(setting.label)}</span>
              <span class="hint">Cập nhật ${esc(fmtDate(setting.updatedAt))}</span>
            </div>
            ${control}
            <button type="button" class="btn" data-save-setting="${setting.key}">Lưu</button>
          </div>`;
        })
        .join('');
    };

    const openPeriod = (period) => {
      const modal = $('#period-modal');
      bindModal(modal);
      const form = $('#period-form');
      form.reset();
      $('#period-error').hidden = true;
      editingPeriodId = period?.id || null;
      $('#period-modal-title').textContent = period ? 'Biên tập giai đoạn' : 'Giai đoạn mới';
      if (period) {
        form.elements.name.value = period.name;
        form.elements.startYear.value = period.startYear;
        form.elements.endYear.value = period.endYear;
        form.elements.theme.value = period.theme;
        form.elements.description.value = period.description || '';
      } else {
        form.elements.startYear.value = '1800';
        form.elements.endYear.value = '1900';
      }
      openModal('period-modal');
    };

    renderTabs();
    renderChapters();
    renderPeriods();
    renderSettings();

    tabsHost.addEventListener('click', (event) => {
      const button = event.target.closest('[data-book]');
      if (!button) return;
      bookIndex = Number(button.dataset.book);
      renderTabs();
      renderChapters();
    });

    chaptersHost.addEventListener('click', (event) => {
      const button = event.target.closest('[data-lesson]');
      if (!button) return;
      const id = button.dataset.lesson;
      if (hiddenLessons.has(id)) {
        hiddenLessons.delete(id);
        toast('Đã hiển thị bài học.', 'info');
      } else {
        hiddenLessons.add(id);
        toast('Đã ẩn bài học (chỉ trong phiên).', 'info');
      }
      renderChapters();
    });

    $('#new-period').addEventListener('click', () => openPeriod(null));

    periodHost.addEventListener('click', async (event) => {
      const editBtn = event.target.closest('[data-edit-period]');
      if (editBtn) {
        openPeriod(periods.find((item) => item.id === editBtn.dataset.editPeriod));
        return;
      }
      const removeBtn = event.target.closest('[data-remove-period]');
      if (removeBtn) {
        const target = periods.find((item) => item.id === removeBtn.dataset.removePeriod);
        if (!window.confirm(`Xóa giai đoạn ${target.name}?`)) return;
        try {
          await api.periods.remove(target.id);
          periods = await api.periods.list();
          renderPeriods();
          toast('Đã xóa giai đoạn.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể xóa giai đoạn');
        }
      }
    });

    $('#period-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const errorBox = $('#period-error');
      const submit = form.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(form).entries());
      errorBox.hidden = true;
      if (String(data.name).trim().length < 3 || String(data.theme).trim().length < 3) {
        errorBox.textContent = 'Tên và chủ đề cần tối thiểu 3 ký tự.';
        errorBox.hidden = false;
        return;
      }
      submit.disabled = true;
      try {
        const payload = {
          name: data.name,
          startYear: Number(data.startYear),
          endYear: Number(data.endYear),
          theme: data.theme,
          description: data.description || '',
        };
        if (editingPeriodId) {
          await api.periods.update(editingPeriodId, payload);
          toast('Đã cập nhật giai đoạn.', 'success');
        } else {
          await api.periods.create(payload);
          toast('Đã thêm giai đoạn.', 'success');
        }
        closeModal('period-modal');
        periods = await api.periods.list();
        renderPeriods();
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });

    const onSettingChange = (event) => {
      const key = event.target.dataset.setting;
      if (!key) return;
      drafts[key] = event.target.value;
    };
    settingsHost.addEventListener('input', onSettingChange);
    settingsHost.addEventListener('change', onSettingChange);

    settingsHost.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-save-setting]');
      if (!button) return;
      const key = button.dataset.saveSetting;
      const setting = settings.find((item) => item.key === key);
      let value = drafts[key];
      if (typeof setting.value === 'number') value = Number(value);
      if (typeof setting.value === 'boolean') value = value === 'true';
      button.disabled = true;
      try {
        await api.settings.update(key, value);
        settings = await api.settings.get();
        settings.forEach((item) => {
          drafts[item.key] = String(item.value);
        });
        renderSettings();
        toast(`Đã lưu ${setting.label}.`, 'success');
      } catch (error) {
        toast(toMessage(error), 'danger', 'Không thể lưu cấu hình');
      } finally {
        button.disabled = false;
      }
    });

    $('#reset-data').addEventListener('click', async (event) => {
      if (!window.confirm('Đặt lại toàn bộ dữ liệu mẫu? Mọi thay đổi sẽ mất và bạn sẽ được đăng xuất.')) return;
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await api.reset();
        toast('Đã khôi phục dữ liệu mẫu. Vui lòng đăng nhập lại.', 'success');
        setTimeout(() => {
          location.href = 'login.html';
        }, 900);
      } catch (error) {
        toast(toMessage(error), 'danger', 'Không thể đặt lại dữ liệu');
        button.disabled = false;
      }
    });
  } catch (error) {
    renderError(view, error, config);
  }
}
