import {
  $,
  $$,
  api,
  badge,
  bindModal,
  closeModal,
  emptyHtml,
  esc,
  eventVisual,
  fmtDate,
  fmtDateTime,
  guard,
  mountHeader,
  openModal,
  pageQuery,
  relationLabels,
  renderError,
  toast,
  toMessage,
} from '../main.js';

const user = guard(['teacher']);
const page = document.body.dataset.page;
const view = $('#view');

const ACTIVE_PAGE = {
  dashboard: 'teacher-dashboard.html',
  events: 'teacher-event-manage.html',
  timeline: 'teacher-timeline-build.html',
  causality: 'teacher-causality-build.html',
  assignments: 'teacher-assignment.html',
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

function byYear(a, b) {
  return a.year - b.year || a.title.localeCompare(b.title, 'vi');
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function toLocalInput(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes(),
  )}`;
}

const actions = {
  dashboard,
  events: eventManage,
  timeline,
  causality,
  assignments: assignmentPage,
};

if (user) {
  mountHeader({ area: 'teacher', active: ACTIVE_PAGE[page] || 'teacher-dashboard.html' });
  actions[page]?.();
}

/* ------------------------------ Tổng quan ------------------------------ */

async function dashboard() {
  try {
    const [classes, students, results, submissions, assignments] = await Promise.all([
      api.classes.list(),
      api.users.list({ role: 'student' }),
      api.quiz.results(),
      api.submissions.list(),
      api.assignments.list(),
    ]);

    const className = (id) => classes.find((item) => item.id === id)?.name || '—';
    const quizOf = (studentId) => results.filter((item) => item.userId === studentId);

    const rows = students
      .map((student) => {
        const quiz = quizOf(student.id);
        const avgQuiz = quiz.length ? quiz.reduce((sum, item) => sum + item.score, 0) / quiz.length : null;
        const total = assignments.filter((item) => item.classId === student.classId).length;
        const done = submissions.filter((item) => item.studentId === student.id).length;
        const progress = total ? Math.round((done / total) * 100) : 0;
        return { student, avgQuiz, total, done, progress };
      })
      .sort((a, b) => a.progress - b.progress || a.student.fullName.localeCompare(b.student.fullName, 'vi'));

    const avgProgress = rows.length ? rows.reduce((sum, row) => sum + row.progress, 0) / rows.length : 0;
    const avgQuiz = results.length ? results.reduce((sum, item) => sum + item.score, 0) / results.length : null;
    const pending = submissions.filter((item) => item.status === 'submitted');
    const needHelp = rows.filter((row) => row.progress < 50 || (row.avgQuiz !== null && row.avgQuiz < 5));

    let classFilter = 'all';

    view.innerHTML = `
      ${appHead(
        'Không gian giáo viên',
        `Xin chào, ${user.fullName.split(' ').at(-1)}`,
        'Theo dõi tiến độ lớp phụ trách và xử lý bài nộp còn tồn.',
        '<span class="data-chip">Dữ liệu lưu trên trình duyệt</span>',
      )}
      <div class="grid-4">
        <div class="stat"><div class="stat-top"><span class="stat-value">${students.length}</span><span class="dot red"></span></div><span class="stat-label">Học sinh phụ trách</span><span class="stat-meta">${classes.length} lớp đang dạy</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${Math.round(avgProgress)}%</span><span class="dot"></span></div><span class="stat-label">Tỉ lệ nộp bài trung bình</span><span class="stat-meta">${assignments.length} bài tập đã giao</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${avgQuiz === null ? '—' : avgQuiz.toFixed(1)}</span><span class="dot"></span></div><span class="stat-label">Điểm quiz trung bình</span><span class="stat-meta">${results.length} lượt làm bài</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${pending.length}</span><span class="dot red"></span></div><span class="stat-label">Bài chờ chấm</span><span class="stat-meta"><a class="inline-link" href="teacher-assignment.html">Chấm ngay</a></span></div>
      </div>

      <div class="split split-350 mt-24">
        <div class="stack">
          <div class="card">
            <div class="toolbar mb-16">
              <div class="filter-group" id="class-filter" aria-label="Lọc theo lớp">
                <button type="button" class="filter-btn active" data-class="all" aria-pressed="true">Tất cả</button>
                ${classes
                  .map(
                    (clazz) =>
                      `<button type="button" class="filter-btn" data-class="${clazz.id}" aria-pressed="false">${esc(clazz.name)}</button>`,
                  )
                  .join('')}
              </div>
              <span class="muted tiny" id="student-count"></span>
            </div>
            <div id="student-table"></div>
          </div>

          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Cần hỗ trợ thêm</h2>
              <span class="badge badge-warning">${needHelp.length} học sinh</span>
            </div>
            ${
              needHelp.length
                ? `<div class="stack-sm mt-16">${needHelp
                    .slice(0, 5)
                    .map(
                      (row) => `<div class="row-between">
                        <div>
                          <strong class="tiny">${esc(row.student.fullName)}</strong>
                          <span class="muted tiny block">${esc(className(row.student.classId))} · nộp ${row.done}/${row.total} bài</span>
                        </div>
                        <span class="badge badge-neutral">${row.avgQuiz === null ? 'Chưa làm quiz' : `Quiz ${row.avgQuiz.toFixed(1)}`}</span>
                      </div>`,
                    )
                    .join('')}</div>`
                : '<p class="muted mt-8">Cả lớp đang giữ tiến độ tốt. Tiếp tục động viên học sinh nhé.</p>'
            }
          </div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">So sánh tiến độ lớp</h2>
            <div class="h-bars">
              ${classes
                .map((clazz) => {
                  const members = rows.filter((row) => row.student.classId === clazz.id);
                  const value = members.length
                    ? members.reduce((sum, row) => sum + row.progress, 0) / members.length
                    : 0;
                  return `<div class="h-bar">
                    <div class="top"><span>${esc(clazz.name)}</span><strong>${Math.round(value)}%</strong></div>
                    <div class="track"><span class="${widthClass(value)}"></span></div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>

          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Bài nộp mới nhất</h2>
              <a class="btn btn-sm" href="teacher-assignment.html">Tất cả</a>
            </div>
            ${
              pending.length
                ? `<div class="stack-sm mt-16">${pending
                    .slice(0, 4)
                    .map(
                      (item) => `<div class="row-between">
                        <div>
                          <strong class="tiny">${esc(item.studentName)}</strong>
                          <span class="muted tiny block">${esc(item.assignmentTitle)} · ${esc(fmtDateTime(item.submittedAt))}</span>
                        </div>
                        <a class="btn btn-sm" href="teacher-assignment.html?id=${encodeURIComponent(item.assignmentId)}">Chấm</a>
                      </div>`,
                    )
                    .join('')}</div>`
                : '<p class="muted mt-8">Không có bài nào đang chờ chấm.</p>'
            }
          </div>

          <div class="note-box">
            <strong>Gợi ý sư phạm</strong>
            Hãy ưu tiên chấm các bài nộp muộn trước để học sinh kịp nhận xét và nộp lại. Nhóm “Cần hỗ trợ thêm” nên
            được giao thêm trục thời gian ngắn để luyện tập.
          </div>
        </aside>
      </div>`;

    const table = $('#student-table');
    const counter = $('#student-count');

    const renderTable = () => {
      const list = classFilter === 'all' ? rows : rows.filter((row) => row.student.classId === classFilter);
      counter.textContent = `${list.length} học sinh`;
      table.innerHTML = list.length
        ? `<div class="table-wrap"><table class="data">
            <thead><tr><th>Học sinh</th><th>Lớp</th><th>Quiz TB</th><th>Tiến độ nộp bài</th><th>Trạng thái</th></tr></thead>
            <tbody>${list
              .map(
                (row) => `<tr>
                  <td><strong>${esc(row.student.fullName)}</strong><small>${esc(row.student.email)}</small></td>
                  <td>${esc(className(row.student.classId))}</td>
                  <td>${row.avgQuiz === null ? '<span class="muted">Chưa có</span>' : `<strong>${row.avgQuiz.toFixed(1)}</strong>/10`}</td>
                  <td><div class="progress"><div class="progress-bar"><span class="${widthClass(row.progress)}"></span></div><span class="progress-label">${row.progress}%</span></div><small>${row.done}/${row.total} bài</small></td>
                  <td>${
                    row.progress >= 80
                      ? '<span class="badge badge-success">Đúng tiến độ</span>'
                      : row.progress >= 50
                        ? '<span class="badge badge-warning">Cần nhắc nhở</span>'
                        : '<span class="badge badge-danger">Cần hỗ trợ</span>'
                  }</td>
                </tr>`,
              )
              .join('')}</tbody>
          </table></div>`
        : emptyHtml('Chưa có học sinh trong lớp này', 'Học sinh sẽ xuất hiện khi được phân vào lớp phụ trách.');
    };

    renderTable();

    $('#class-filter')?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-class]');
      if (!button) return;
      classFilter = button.dataset.class;
      $$('#class-filter .filter-btn').forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
      });
      renderTable();
    });
  } catch (error) {
    renderError(view, error, dashboard);
  }
}

/* ------------------------------ Quản lý sự kiện ------------------------------ */

async function eventManage() {
  try {
    let [events, periods] = await Promise.all([api.events.list(), api.periods.list()]);
    let editingId = null;
    let query = '';
    let periodId = '';

    view.innerHTML = `
      ${appHead(
        'Dựng học liệu',
        'Quản lý sự kiện',
        'Biên tập các mốc lịch sử dùng chung cho trục thời gian và sơ đồ nhân quả.',
        '<span class="data-chip">Giáo viên có quyền thêm và sửa</span>',
      )}
      <div class="card">
        <div class="toolbar">
          <input class="input" id="event-search" type="search" placeholder="Tìm theo tên hoặc năm…" aria-label="Tìm sự kiện" />
          <select class="select" id="period-filter" aria-label="Lọc theo giai đoạn"></select>
          <button type="button" class="btn-primary" id="add-event">+ Thêm sự kiện</button>
        </div>
        <div class="row-between mt-8">
          <span class="muted tiny" id="event-count"></span>
          <span class="muted tiny">Sự kiện đang dùng trong trục thời gian sẽ cập nhật ngay khi lưu.</span>
        </div>
        <div id="event-table" class="mt-16"></div>
      </div>`;

    const tbodyHost = $('#event-table');
    const searchInput = $('#event-search');
    const periodSelect = $('#period-filter');
    const count = $('#event-count');

    const periodName = (id) => periods.find((item) => item.id === id)?.name || '—';

    const renderPeriodOptions = () => {
      periodSelect.innerHTML = `<option value="">Tất cả giai đoạn</option>${periods
        .map((item) => `<option value="${item.id}">${esc(item.name)}</option>`)
        .join('')}`;
      periodSelect.value = periodId;
    };

    const renderTable = () => {
      const q = query.trim().toLowerCase();
      const list = events.filter((item) => {
        if (periodId && item.periodId !== periodId) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          String(item.year).includes(q)
        );
      });
      count.textContent = `${list.length}/${events.length} sự kiện`;
      tbodyHost.innerHTML = list.length
        ? `<div class="table-wrap"><table class="data">
            <thead><tr><th>Sự kiện</th><th>Năm</th><th>Giai đoạn</th><th>Mạch</th><th>Địa điểm</th><th></th></tr></thead>
            <tbody>${list
              .map(
                (item) => `<tr>
                  <td><div class="event-cell"><span class="thumb">${eventVisual(item)}</span><div><strong>${esc(item.title)}</strong><small>${esc(item.summary.slice(0, 72))}${item.summary.length > 72 ? '…' : ''}</small></div></div></td>
                  <td class="num">${item.year}</td>
                  <td>${esc(periodName(item.periodId))}</td>
                  <td><span class="badge badge-neutral">${esc(item.tag)}</span></td>
                  <td><span class="muted tiny">${esc(item.location || '—')}</span></td>
                  <td class="actions"><button type="button" class="btn btn-sm" data-edit="${item.id}">Sửa</button></td>
                </tr>`,
              )
              .join('')}</tbody>
          </table></div>`
        : emptyHtml('Không tìm thấy sự kiện', 'Thử từ khóa khác hoặc bỏ bộ lọc giai đoạn.');
    };

    const fillPeriodSelect = (form) => {
      const select = form.elements.periodId;
      select.innerHTML = periods
        .map((item) => `<option value="${item.id}">${esc(item.name)}</option>`)
        .join('');
    };

    const openForm = (event) => {
      const modal = $('#event-modal');
      const form = $('#event-form');
      const title = $('#event-modal-title');
      bindModal(modal);
      form.reset();
      $('#event-error').hidden = true;
      fillPeriodSelect(form);
      editingId = event?.id || null;
      title.textContent = event ? 'Sửa sự kiện' : 'Thêm sự kiện';
      if (event) {
        form.elements.title.value = event.title;
        form.elements.year.value = event.year;
        form.elements.date.value = event.date || '';
        form.elements.periodId.value = event.periodId;
        form.elements.tag.value = event.tag;
        form.elements.location.value = event.location || '';
        form.elements.summary.value = event.summary;
        form.elements.description.value = event.description || '';
      }
      openModal('event-modal');
    };

    renderPeriodOptions();
    renderTable();

    searchInput.addEventListener('input', () => {
      query = searchInput.value;
      renderTable();
    });

    periodSelect.addEventListener('change', () => {
      periodId = periodSelect.value;
      renderTable();
    });

    $('#add-event').addEventListener('click', () => openForm(null));

    tbodyHost.addEventListener('click', (event) => {
      const button = event.target.closest('[data-edit]');
      if (!button) return;
      openForm(events.find((item) => item.id === button.dataset.edit));
    });

    $('#event-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const errorBox = $('#event-error');
      const submit = form.querySelector('button[type="submit"]');
      errorBox.hidden = true;
      submit.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const payload = {
          title: data.title,
          year: Number(data.year),
          date: data.date || '',
          periodId: data.periodId,
          tag: data.tag,
          location: data.location || '',
          summary: data.summary,
          description: data.description || '',
        };
        if (editingId) {
          await api.events.update(editingId, payload);
          toast('Đã cập nhật sự kiện.', 'success');
        } else {
          await api.events.create(payload);
          toast('Đã thêm sự kiện mới.', 'success');
        }
        closeModal('event-modal');
        events = await api.events.list();
        renderTable();
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  } catch (error) {
    renderError(view, error, eventManage);
  }
}

/* ------------------------------ Dựng trục thời gian ------------------------------ */

async function timeline() {
  try {
    let [events, mine] = await Promise.all([api.events.list(), api.timelines.list({ mine: true })]);
    events = [...events].sort(byYear);
    let editingId = null;

    view.innerHTML = `
      ${appHead(
        'Dựng học liệu',
        'Dựng trục thời gian',
        'Chọn các sự kiện then chốt, đặt tiêu đề và công bố học liệu cho học sinh.',
        '<span class="data-chip">Lưu trực tiếp vào dữ liệu lớp</span>',
      )}
      <div class="split split-350">
        <div class="stack">
          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm" id="timeline-form-title">Trục thời gian mới</h2>
              <button type="button" class="btn btn-sm" id="timeline-reset">Tạo mới</button>
            </div>
            <form id="timeline-form" class="stack mt-16" novalidate>
              <label class="field"><span class="label">Tiêu đề</span><input class="input" name="title" required minlength="3" maxlength="120" /></label>
              <label class="field"><span class="label">Mô tả</span><textarea class="textarea" name="description" maxlength="1000" placeholder="Mục tiêu học liệu, gợi ý cách khai thác…"></textarea></label>
              <div class="form-grid">
                <label class="field"><span class="label">Trạng thái</span><select class="select" name="status"><option value="draft">Bản nháp</option><option value="published">Đã công bố</option><option value="archived">Lưu trữ</option></select></label>
                <label class="field"><span class="label">Hiển thị</span><select class="select" name="isPublic"><option value="0">Nội bộ lớp</option><option value="1">Công khai cho học sinh</option></select></label>
              </div>
              <div class="field">
                <span class="label">Chọn sự kiện <span class="muted" id="picked-count">0 đã chọn</span></span>
                <div class="check-list" id="event-checks">
                  ${events
                    .map(
                      (item) => `<label class="check-row"><input type="checkbox" value="${item.id}" /><span>${esc(item.title)}</span><span class="year">${item.year}</span></label>`,
                    )
                    .join('')}
                </div>
              </div>
              <div class="form-error" id="timeline-error" role="alert" hidden></div>
              <div class="form-actions">
                <button class="btn-primary" type="submit">Lưu trục thời gian</button>
                <button type="button" class="btn" id="timeline-clear">Bỏ chọn tất cả</button>
              </div>
            </form>
          </div>

          <div class="card">
            <h2 class="card-title-sm">Trục thời gian của tôi</h2>
            <div id="timeline-list" class="stack-sm mt-16"></div>
          </div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Xem trước</h2>
            <div id="timeline-preview" class="stack-sm mt-16"></div>
          </div>
          <div class="note-box">
            <strong>Cấu trúc gợi ý</strong>
            Một trục nên có 4–6 mốc, bắt đầu bằng bối cảnh, tiếp đến biến cố chính và kết thúc bằng ý nghĩa lịch sử.
            Học sinh sẽ dùng chính trục này để luyện sơ đồ nhân quả.
          </div>
        </aside>
      </div>`;

    const form = $('#timeline-form');
    const errorBox = $('#timeline-error');
    const checks = $('#event-checks');
    const preview = $('#timeline-preview');
    const pickedLabel = $('#picked-count');
    const listHost = $('#timeline-list');

    const selectedIds = () =>
      $$('#event-checks input:checked')
        .map((input) => input.value)
        .sort((a, b) => events.find((item) => item.id === a).year - events.find((item) => item.id === b).year);

    const renderPreview = () => {
      const picked = selectedIds()
        .map((id) => events.find((item) => item.id === id))
        .filter(Boolean);
      pickedLabel.textContent = `${picked.length} đã chọn`;
      preview.innerHTML = picked.length
        ? picked
            .map(
              (item, index) => `<div class="mini-card"><strong>${String(index + 1).padStart(2, '0')} · ${item.year} — ${esc(item.title)}</strong><p>${esc(item.summary.slice(0, 90))}${item.summary.length > 90 ? '…' : ''}</p></div>`,
            )
            .join('')
        : '<p class="muted tiny">Chọn sự kiện ở cột bên trái để xem trước nội dung trục.</p>';
    };

    const renderList = () => {
      listHost.innerHTML = mine.length
        ? mine
            .map(
              (item) => `<div class="row-between">
                <div>
                  <strong class="tiny">${esc(item.title)}</strong>
                  <span class="muted tiny block">${item.eventIds.length} sự kiện · cập nhật ${esc(fmtDate(item.updatedAt))}</span>
                </div>
                <div class="row">
                  ${badge(item.status)}
                  <button type="button" class="btn btn-sm" data-load="${item.id}">Sửa</button>
                  <button type="button" class="btn btn-sm" data-publish="${item.id}">${item.status === 'published' ? 'Thu hồi' : 'Công bố'}</button>
                  <button type="button" class="btn btn-sm btn-ghost-danger" data-remove="${item.id}">Xóa</button>
                </div>
              </div>`,
            )
            .join('')
        : emptyHtml('Chưa có trục thời gian', 'Chọn sự kiện và lưu trục đầu tiên để giao cho học sinh.');
    };

    const uncheckAll = () => {
      $$('#event-checks input').forEach((input) => {
        input.checked = false;
      });
      renderPreview();
    };

    const resetForm = () => {
      editingId = null;
      form.reset();
      errorBox.hidden = true;
      $('#timeline-form-title').textContent = 'Trục thời gian mới';
      uncheckAll();
    };

    const loadTimeline = (item) => {
      editingId = item.id;
      form.elements.title.value = item.title;
      form.elements.description.value = item.description || '';
      form.elements.status.value = item.status;
      form.elements.isPublic.value = item.isPublic ? '1' : '0';
      $$('#event-checks input').forEach((input) => {
        input.checked = item.eventIds.includes(input.value);
      });
      $('#timeline-form-title').textContent = 'Chỉnh sửa trục thời gian';
      errorBox.hidden = true;
      renderPreview();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    renderList();
    renderPreview();

    checks.addEventListener('change', renderPreview);

    $('#timeline-clear').addEventListener('click', uncheckAll);
    $('#timeline-reset').addEventListener('click', resetForm);

    listHost.addEventListener('click', async (event) => {
      const loadBtn = event.target.closest('[data-load]');
      if (loadBtn) {
        loadTimeline(mine.find((item) => item.id === loadBtn.dataset.load));
        return;
      }
      const publishBtn = event.target.closest('[data-publish]');
      if (publishBtn) {
        const target = mine.find((item) => item.id === publishBtn.dataset.publish);
        try {
          await api.timelines.setStatus(target.id, target.status === 'published' ? 'draft' : 'published');
          mine = await api.timelines.list({ mine: true });
          renderList();
          toast(target.status === 'published' ? 'Đã thu hồi học liệu.' : 'Đã công bố học liệu.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể đổi trạng thái');
        }
        return;
      }
      const removeBtn = event.target.closest('[data-remove]');
      if (removeBtn) {
        const target = mine.find((item) => item.id === removeBtn.dataset.remove);
        if (!window.confirm(`Xóa trục thời gian “${target.title}”?`)) return;
        try {
          await api.timelines.remove(target.id);
          mine = await api.timelines.list({ mine: true });
          if (editingId === target.id) resetForm();
          renderList();
          toast('Đã xóa trục thời gian.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể xóa');
        }
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorBox.hidden = true;
      const submit = form.querySelector('button[type="submit"]');
      const eventIds = selectedIds();
      if (!eventIds.length) {
        errorBox.textContent = 'Cần chọn ít nhất một sự kiện cho trục thời gian.';
        errorBox.hidden = false;
        return;
      }
      submit.disabled = true;
      try {
        const saved = await api.timelines.save({
          id: editingId || undefined,
          title: form.elements.title.value,
          description: form.elements.description.value,
          status: form.elements.status.value,
          isPublic: form.elements.isPublic.value === '1',
          eventIds,
        });
        editingId = saved.id;
        $('#timeline-form-title').textContent = 'Chỉnh sửa trục thời gian';
        mine = await api.timelines.list({ mine: true });
        renderList();
        toast(editingId ? 'Đã lưu trục thời gian.' : 'Đã tạo trục thời gian.', 'success');
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  } catch (error) {
    renderError(view, error, timeline);
  }
}

/* ------------------------------ Dựng sơ đồ nhân quả ------------------------------ */

async function causality() {
  try {
    let [links, events] = await Promise.all([api.causality.list(), api.events.list()]);
    events = [...events].sort(byYear);
    const options = events
      .map((item) => `<option value="${item.id}">${item.year} — ${esc(item.title)}</option>`)
      .join('');

    view.innerHTML = `
      ${appHead(
        'Dựng học liệu',
        'Dựng sơ đồ nhân quả',
        'Nối các sự kiện theo quan hệ nguyên nhân — kết quả để học sinh luyện tư duy lịch sử.',
        '<span class="data-chip">Quan hệ hiển thị trên sơ đồ học sinh</span>',
      )}
      <div class="split split-350">
        <div class="stack">
          <div class="card">
            <h2 class="card-title-sm">Thêm liên kết</h2>
            <form id="causality-form" class="stack mt-16" novalidate>
              <div class="form-grid">
                <label class="field"><span class="label">Từ sự kiện</span><select class="select" name="fromEventId" required>${options}</select></label>
                <label class="field"><span class="label">Đến sự kiện</span><select class="select" name="toEventId" required>${options}</select></label>
                <label class="field"><span class="label">Quan hệ</span><select class="select" name="relation"><option value="nguyen-nhan">Nguyên nhân</option><option value="anh-huong">Ảnh hưởng</option><option value="lan-truyen">Lan truyền</option><option value="ke-tiep">Kế tiếp</option><option value="boi-canh">Bối cảnh</option></select></label>
                <label class="field"><span class="label">Độ mạnh (1–5)</span><select class="select" name="strength"><option value="1">1 — Rất lỏng</option><option value="2">2 — Lỏng</option><option value="3" selected>3 — Trung bình</option><option value="4">4 — Mạnh</option><option value="5">5 — Rất mạnh</option></select></label>
              </div>
              <label class="field"><span class="label">Giải thích mối liên hệ</span><textarea class="textarea" name="explanation" required minlength="10" maxlength="500" placeholder="Vì sao sự kiện này dẫn đến sự kiện kia?"></textarea></label>
              <div class="form-error" id="causality-error" role="alert" hidden></div>
              <div class="form-actions"><button class="btn-primary" type="submit">Thêm liên kết</button></div>
            </form>
          </div>

          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Liên kết hiện có</h2>
              <span class="muted tiny" id="link-count"></span>
            </div>
            <div id="link-list" class="stack-sm mt-16"></div>
          </div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Sự kiện có thể nối</h2>
            <p class="muted tiny mt-8">${events.length} sự kiện đang có trong kho học liệu.</p>
            <div class="stack-sm mt-16">
              ${events
                .slice(0, 8)
                .map(
                  (item) => `<div class="row-between">
                    <strong class="tiny">${esc(item.title)}</strong>
                    <span class="badge badge-neutral">${item.year}</span>
                  </div>`,
                )
                .join('')}
            </div>
          </div>
          <div class="note-box">
            <strong>Mẹo đặt câu hỏi</strong>
            Với mỗi mũi nối, hãy viết phần giải thích thành một câu “Vì … nên …”. Học sinh đọc câu này sẽ hiểu ngay
            lý do xuất hiện liên kết trên sơ đồ.
          </div>
        </aside>
      </div>`;

    const form = $('#causality-form');
    const errorBox = $('#causality-error');
    const listHost = $('#link-list');
    const count = $('#link-count');

    const renderLinks = () => {
      count.textContent = `${links.length} liên kết`;
      listHost.innerHTML = links.length
        ? links
            .map(
              (link) => `<div class="row-between">
                <div>
                  <strong class="tiny">${link.from ? `${link.from.year} ${esc(link.from.title)}` : '?'} → ${link.to ? `${link.to.year} ${esc(link.to.title)}` : '?'}</strong>
                  <span class="muted tiny block">${esc(relationLabels[link.relation] || link.relation)} · độ mạnh ${link.strength}/5</span>
                  <span class="tiny block mt-8">${esc(link.explanation)}</span>
                </div>
                <div class="row">
                  <span class="badge badge-neutral">${esc(relationLabels[link.relation] || link.relation)}</span>
                  <button type="button" class="btn btn-sm btn-ghost-danger" data-remove="${link.id}">Xóa</button>
                </div>
              </div>`,
            )
            .join('')
        : emptyHtml('Chưa có liên kết', 'Thêm liên kết đầu tiên để sơ đồ nhân quả có dữ liệu hiển thị.');
    };

    renderLinks();

    if (form.elements.toEventId.options.length > 1) {
      form.elements.toEventId.selectedIndex = 1;
    }

    listHost.addEventListener('click', async (event) => {
      const button = event.target.closest('[data-remove]');
      if (!button) return;
      if (!window.confirm('Xóa liên kết nhân quả này?')) return;
      try {
        await api.causality.remove(button.dataset.remove);
        links = await api.causality.list();
        renderLinks();
        toast('Đã xóa liên kết.', 'success');
      } catch (error) {
        toast(toMessage(error), 'danger', 'Không thể xóa');
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorBox.hidden = true;
      const submit = form.querySelector('button[type="submit"]');
      const data = Object.fromEntries(new FormData(form).entries());
      if (data.fromEventId === data.toEventId) {
        errorBox.textContent = 'Hai sự kiện phải khác nhau.';
        errorBox.hidden = false;
        return;
      }
      submit.disabled = true;
      try {
        await api.causality.create({
          fromEventId: data.fromEventId,
          toEventId: data.toEventId,
          relation: data.relation,
          strength: Number(data.strength),
          explanation: data.explanation,
        });
        form.elements.explanation.value = '';
        links = await api.causality.list();
        renderLinks();
        toast('Đã thêm liên kết nhân quả.', 'success');
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  } catch (error) {
    renderError(view, error, causality);
  }
}

/* ------------------------------ Giao & chấm bài ------------------------------ */

async function assignmentPage() {
  try {
    let [assignments, submissions, classes] = await Promise.all([
      api.assignments.list(),
      api.submissions.list(),
      api.classes.list(),
    ]);
    let selectedId = pageQuery('id');
    if (!assignments.some((item) => item.id === selectedId)) {
      selectedId = assignments[0]?.id || '';
    }
    let gradingId = null;

    view.innerHTML = `
      ${appHead(
        'Giao & chấm bài',
        'Giao & chấm bài',
        'Tạo bài tự luận, theo dõi bài nộp và phản hồi cho từng học sinh.',
        '<button type="button" class="btn-primary" id="new-assignment">+ Giao bài mới</button>',
      )}
      <div class="split split-350">
        <div class="stack">
          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Bài tập đã giao</h2>
              <span class="muted tiny" id="assignment-count"></span>
            </div>
            <div id="assignment-list" class="stack-sm mt-16"></div>
          </div>
        </div>
        <aside class="stack">
          <div class="card" id="assignment-detail"></div>
          <div class="note-box">
            <strong>Quy trình chấm</strong>
            Chọn bài tập, mở một bài nộp, nhập điểm theo thang của bài và ghi nhận xét ngắn. Chọn “Trả lại để nộp lại”
            nếu bài cần bổ sung minh chứng.
          </div>
        </aside>
      </div>`;

    const listHost = $('#assignment-list');
    const count = $('#assignment-count');
    const detail = $('#assignment-detail');

    const subsOf = (assignmentId) => submissions.filter((item) => item.assignmentId === assignmentId);

    const renderList = () => {
      count.textContent = `${assignments.length} bài`;
      listHost.innerHTML = assignments.length
        ? assignments
            .map(
              (item) => `<div class="row-between">
                <div>
                  <strong class="tiny">${esc(item.title)}</strong>
                  <span class="muted tiny block">${esc(item.className)} · hạn ${esc(fmtDate(item.dueAt))} · ${item.submissionCount} bài nộp</span>
                </div>
                <div class="row">
                  ${badge(item.status)}
                  <button type="button" class="btn btn-sm ${item.id === selectedId ? 'btn-primary' : ''}" data-pick="${item.id}">Xem</button>
                </div>
              </div>`,
            )
            .join('')
        : emptyHtml('Chưa giao bài tập', 'Nhấn “Giao bài mới” để tạo bài tự luận đầu tiên cho lớp.');
    };

    const renderDetail = () => {
      const assignment = assignments.find((item) => item.id === selectedId);
      if (!assignment) {
        detail.innerHTML = emptyHtml('Chọn một bài tập', 'Danh sách bài nộp và thao tác chấm sẽ hiện ở đây.');
        return;
      }
      const list = subsOf(assignment.id);
      detail.innerHTML = `
        <div class="row-between">
          <h2 class="card-title-sm">${esc(assignment.title)}</h2>
          ${badge(assignment.status)}
        </div>
        <div class="row mt-8">
          <span class="badge badge-neutral">${esc(assignment.className)}</span>
          <span class="badge badge-neutral">Thang ${assignment.maxScore} điểm</span>
          <span class="badge ${assignment.isPastDue ? 'badge-warning' : 'badge-neutral'}">Hạn ${esc(fmtDate(assignment.dueAt))}</span>
        </div>
        <p class="tiny mt-8">${esc(assignment.description)}</p>
        <div class="row mt-16">
          <button type="button" class="btn btn-sm" data-toggle="${assignment.id}">${assignment.status === 'open' ? 'Đóng nhận bài' : 'Mở nhận bài'}</button>
          <span class="muted tiny">${list.length} bài nộp · ${assignment.gradedCount} đã chấm</span>
        </div>
        <div class="mt-16" id="submission-host"></div>`;

      const host = $('#submission-host');
      host.innerHTML = list.length
        ? `<div class="table-wrap"><table class="data">
            <thead><tr><th>Học sinh</th><th>Nộp lúc</th><th>Trạng thái</th><th>Điểm</th><th></th></tr></thead>
            <tbody>${list
              .map(
                (item) => `<tr>
                  <td><strong>${esc(item.studentName)}</strong>${item.late ? '<small class="badge badge-warning">Nộp muộn</small>' : ''}</td>
                  <td><span class="tiny">${esc(fmtDateTime(item.submittedAt))}</span></td>
                  <td>${badge(item.status)}</td>
                  <td><strong>${item.score === null || item.score === undefined ? '—' : `${item.score}/${item.maxScore}`}</strong></td>
                  <td class="actions"><button type="button" class="btn btn-sm" data-grade="${item.id}">${item.status === 'submitted' ? 'Chấm' : 'Chấm lại'}</button></td>
                </tr>`,
              )
              .join('')}</tbody>
          </table></div>`
        : emptyHtml('Chưa có bài nộp', 'Học sinh sẽ xuất hiện ở đây sau khi nộp bài.');
    };

    const renderAll = () => {
      renderList();
      renderDetail();
    };

    const fillClassSelect = () => {
      const select = $('#assign-form').elements.classId;
      select.innerHTML = classes
        .map((item) => `<option value="${item.id}">${esc(item.name)} · ${item.studentCount} học sinh</option>`)
        .join('');
    };

    const openGrade = (submission) => {
      const modal = $('#grade-modal');
      bindModal(modal);
      gradingId = submission.id;
      $('#grade-error').hidden = true;
      const form = $('#grade-form');
      form.reset();
      $('#grade-info').innerHTML = `<strong>${esc(submission.studentName)}</strong> — ${esc(submission.assignmentTitle)}<br /><span class="muted tiny">Nộp ${esc(fmtDateTime(submission.submittedAt))}${submission.late ? ' · nộp muộn' : ''}</span>`;
      form.elements.score.max = submission.maxScore;
      form.elements.score.value = submission.score ?? '';
      form.elements.status.value = submission.status === 'returned' ? 'returned' : 'graded';
      form.elements.feedback.value = submission.feedback || '';
      modal.dataset.maxScore = String(submission.maxScore);
      openModal('grade-modal');
    };

    renderAll();

    $('#new-assignment').addEventListener('click', () => {
      const modal = $('#assign-modal');
      bindModal(modal);
      const form = $('#assign-form');
      form.reset();
      fillClassSelect();
      form.elements.maxScore.value = '10';
      form.elements.dueAt.value = toLocalInput(new Date(Date.now() + 7 * 86400000));
      $('#assign-error').hidden = true;
      openModal('assign-modal');
    });

    listHost.addEventListener('click', (event) => {
      const button = event.target.closest('[data-pick]');
      if (!button) return;
      selectedId = button.dataset.pick;
      renderAll();
    });

    detail.addEventListener('click', async (event) => {
      const toggle = event.target.closest('[data-toggle]');
      if (toggle) {
        const assignment = assignments.find((item) => item.id === toggle.dataset.toggle);
        try {
          await api.assignments.update(assignment.id, {
            status: assignment.status === 'open' ? 'closed' : 'open',
          });
          assignments = await api.assignments.list();
          renderAll();
          toast(assignment.status === 'open' ? 'Đã đóng nhận bài.' : 'Đã mở nhận bài.', 'success');
        } catch (error) {
          toast(toMessage(error), 'danger', 'Không thể cập nhật');
        }
        return;
      }
      const gradeBtn = event.target.closest('[data-grade]');
      if (gradeBtn) {
        const submission = submissions.find((item) => item.id === gradeBtn.dataset.grade);
        if (submission) openGrade(submission);
      }
    });

    $('#assign-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const errorBox = $('#assign-error');
      const submit = form.querySelector('button[type="submit"]');
      errorBox.hidden = true;
      submit.disabled = true;
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const created = await api.assignments.create({
          classId: data.classId,
          title: data.title,
          description: data.description,
          dueAt: data.dueAt,
          maxScore: Number(data.maxScore),
        });
        closeModal('assign-modal');
        assignments = await api.assignments.list();
        selectedId = created.id;
        renderAll();
        toast('Đã giao bài tập mới.', 'success');
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });

    $('#grade-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const errorBox = $('#grade-error');
      const submit = form.querySelector('button[type="submit"]');
      const maxScore = Number($('#grade-modal').dataset.maxScore || 10);
      errorBox.hidden = true;
      const data = Object.fromEntries(new FormData(form).entries());
      const score = Number(data.score);
      if (!Number.isFinite(score) || score < 0 || score > maxScore) {
        errorBox.textContent = `Điểm phải từ 0 đến ${maxScore}.`;
        errorBox.hidden = false;
        return;
      }
      submit.disabled = true;
      try {
        await api.submissions.grade(gradingId, {
          score,
          feedback: data.feedback,
          status: data.status,
        });
        closeModal('grade-modal');
        [assignments, submissions] = await Promise.all([api.assignments.list(), api.submissions.list()]);
        renderAll();
        toast('Đã lưu kết quả chấm bài.', 'success');
      } catch (error) {
        errorBox.textContent = toMessage(error);
        errorBox.hidden = false;
      } finally {
        submit.disabled = false;
      }
    });
  } catch (error) {
    renderError(view, error, assignmentPage);
  }
}
