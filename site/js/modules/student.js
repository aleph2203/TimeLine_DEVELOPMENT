import {
  $,
  $$,
  api,
  badge,
  emptyHtml,
  esc,
  eventVisual,
  fmtDate,
  fmtDateTime,
  guard,
  loadingHtml,
  mountHeader,
  pageQuery,
  relationLabels,
  renderError,
  scopeOf,
  statusLabels,
  toast,
  toMessage,
} from '../main.js';

const user = guard(['student']);
const page = document.body.dataset.page;
const view = $('#view');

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

function submissionBadge(sub) {
  if (!sub) return '<span class="badge badge-neutral">Chưa nộp</span>';
  return badge(sub.status);
}

const actions = {
  dashboard,
  timeline,
  causality,
  quiz,
  submission: submissionPage,
};

if (user) {
  mountHeader({ area: 'student', active: `student-${page === 'submission' ? 'submission' : page}.html` });
  actions[page]?.();
}

/* ------------------------------ Tổng quan ------------------------------ */

async function dashboard() {
  try {
    const [results, assignments, mine, classes, settings] = await Promise.all([
      api.quiz.results(),
      api.assignments.list(),
      api.timelines.list({ mine: true }),
      api.classes.list(),
      api.settings.get(),
    ]);
    const passScore = Number(settings.find((item) => item.key === 'quizPassScore')?.value ?? 7);
    const maxAttempts = Number(settings.find((item) => item.key === 'quizMaxAttempts')?.value ?? 3);
    const classRoom = classes[0];
    const teacherName = classRoom?.teacherName || 'giáo viên bộ môn';

    const best = results.length ? Math.max(...results.map((item) => item.score)) : null;
    const submitted = assignments.filter((item) => item.mySubmission).length;
    const graded = assignments.filter((item) => item.mySubmission?.status === 'graded').length;
    const pending = assignments.filter((item) => item.mySubmission?.status === 'submitted').length;
    const openTasks = assignments.filter((item) => item.status === 'open' && item.mySubmission?.status !== 'graded');

    view.innerHTML = `
      ${appHead(
        `Học sinh${classRoom ? ` · ${classRoom.name}` : ''}`,
        `Xin chào, ${user.fullName.split(' ').at(-1)}`,
        'Nhìn lại tiến độ học tập và chọn bước tiếp theo cho hôm nay.',
        '<span class="data-chip">Dữ liệu lưu trên trình duyệt</span>',
      )}
      <div class="grid-4">
        <div class="stat"><div class="stat-top"><span class="stat-value">${best === null ? '—' : `${best}/10`}</span><span class="dot red"></span></div><span class="stat-label">Điểm quiz cao nhất</span><span class="stat-meta">${results.length}/${maxAttempts} lượt đã dùng</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${submitted}</span><span class="dot"></span></div><span class="stat-label">Bài tự luận đã nộp</span><span class="stat-meta">${graded} bài đã được chấm</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${pending}</span><span class="dot"></span></div><span class="stat-label">Đang chờ chấm</span><span class="stat-meta">${esc(teacherName)} phản hồi sớm</span></div>
        <div class="stat"><div class="stat-top"><span class="stat-value">${mine.length}</span><span class="dot red"></span></div><span class="stat-label">Trục thời gian của tôi</span><span class="stat-meta">${mine.filter((item) => item.isPublic).length} bản công khai</span></div>
      </div>

      <div class="split split-350 mt-24">
        <div class="stack">
          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Tiến độ ôn tập</h2>
              <a class="btn btn-sm" href="student-quiz.html">Làm quiz</a>
            </div>
            ${
              results.length
                ? `<div class="table-wrap mt-16"><table class="data">
                    <thead><tr><th>Lần</th><th>Ngày nộp</th><th>Điểm</th><th>Kết quả</th></tr></thead>
                    <tbody>${results
                      .map(
                        (item, index) => `<tr>
                          <td class="num">${results.length - index}</td>
                          <td><strong>${esc(fmtDateTime(item.submittedAt))}</strong><small>${item.durationSec ? `${Math.round(item.durationSec / 60)} phút` : 'Không giới hạn'}</small></td>
                          <td><strong>${item.score}/${item.total}</strong></td>
                          <td>${item.score >= passScore ? '<span class="badge badge-success">Đạt</span>' : '<span class="badge badge-danger">Chưa đạt</span>'}</td>
                        </tr>`,
                      )
                      .join('')}</tbody>
                  </table></div>`
                : emptyHtml('Chưa có lượt làm bài', 'Bắt đầu bài quiz 10 câu để đo mức độ nắm bài.', '<a class="btn-primary" href="student-quiz.html">Bắt đầu quiz</a>')
            }
          </div>

          <div class="card">
            <div class="row-between">
              <h2 class="card-title-sm">Bài tập cần nộp</h2>
              <a class="btn btn-sm" href="student-submission.html">Tất cả bài tập</a>
            </div>
            ${
              openTasks.length
                ? `<div class="stack-sm mt-16">${openTasks
                    .map(
                      (item) => `<div class="row-between">
                        <div>
                          <strong class="tiny">${esc(item.title)}</strong>
                          <span class="muted tiny block">Hạn nộp ${esc(fmtDate(item.dueAt))} · ${esc(item.className)}</span>
                        </div>
                        <div class="row">
                          ${submissionBadge(item.mySubmission)}
                          <a class="btn btn-sm" href="student-submission.html?id=${encodeURIComponent(item.id)}">Mở bài</a>
                        </div>
                      </div>`,
                    )
                    .join('')}</div>`
                : `<p class="muted mt-8">Không còn bài tập nào cần xử lý.</p>`
            }
          </div>
        </div>

        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Lối tắt</h2>
            <div class="stack-sm mt-16">
              <a class="btn btn-block" href="student-timeline.html">⌁ Trục thời gian</a>
              <a class="btn btn-block" href="student-causality.html">⌘ Sơ đồ nhân quả</a>
              <a class="btn btn-block" href="student-quiz.html">✓ Quiz ôn tập</a>
              <a class="btn btn-block" href="student-submission.html">▤ Bài tự luận</a>
            </div>
          </div>
          <div class="note-box">
            <strong>Mẹo học tập</strong>
            Hãy đọc sự kiện, ghi lại 3 ý chính rồi tự đặt câu hỏi “vì sao” và “dẫn đến điều gì”. Cách này giúp bạn nhớ
            lâu hơn khi làm quiz.
          </div>
        </aside>
      </div>`;
  } catch (error) {
    renderError(view, error, dashboard);
  }
}

/* ------------------------------ Trục thời gian ------------------------------ */

async function timeline() {
  try {
    const [events, mine] = await Promise.all([api.events.list(), api.timelines.list({ mine: true })]);
    let selectedId = events.find((item) => item.id === 'e-06')?.id || events[0]?.id || '';
    let tag = '';

    view.innerHTML = `
      ${appHead('Không gian học sinh', 'Trục thời gian', 'Nhìn toàn cảnh các mốc lịch sử và đi sâu vào từng sự kiện.', '<span class="data-chip">Dữ liệu lưu trên trình duyệt</span>')}
      <div class="split split-350">
        <div class="card">
          <div class="toolbar mb-16">
            <div class="filter-group" id="tag-filter" aria-label="Lọc theo mạch kiến thức">
              <button type="button" class="filter-btn active" data-tag="">Tất cả</button>
              <button type="button" class="filter-btn" data-tag="Việt Nam">Việt Nam</button>
              <button type="button" class="filter-btn" data-tag="Thế giới">Thế giới</button>
            </div>
            <span class="muted tiny" id="count"></span>
          </div>
          <div id="track"></div>
          <div id="detail"></div>
        </div>
        <aside class="stack">
          <div class="card">
            <h2 class="card-title-sm">Bộ sưu tập của tôi</h2>
            ${
              mine.length
                ? `<div class="stack-sm mt-16">${mine
                    .map(
                      (item) => `<div class="row-between">
                        <div>
                          <strong class="tiny">${esc(item.title)}</strong>
                          <span class="muted tiny block">${item.eventIds.length} sự kiện · cập nhật ${esc(fmtDate(item.updatedAt))}</span>
                        </div>
                        ${badge(item.status)}
                      </div>`,
                    )
                    .join('')}</div>`
                : '<p class="muted mt-8">Giáo viên sẽ giao trục thời gian cho lớp của bạn.</p>'
            }
          </div>
          <div class="note-box">
            <strong>Cách đọc trục thời gian</strong>
            Mỗi điểm tròn là một mốc. Di chuyển theo chiều ngang để so sánh dòng chảy Việt Nam và thế giới trong cùng
            một giai đoạn.
          </div>
        </aside>
      </div>`;

    const track = $('#track');
    const detail = $('#detail');
    const count = $('#count');

    const renderDetail = () => {
      const event = events.find((item) => item.id === selectedId);
      if (!event) {
        detail.innerHTML = emptyHtml('Chưa có sự kiện', 'Chọn một mốc khác trên trục thời gian.');
        return;
      }
      detail.innerHTML = `<div class="feature-card mt-16">
        <div class="feature-visual">${eventVisual(event)}<span class="scope">${esc(scopeOf(event))} · ${event.year}</span></div>
        <div class="feature-body">
          <span class="eyebrow">${esc(event.tag)} · Chương trình THPT</span>
          <h3>${esc(event.title)}</h3>
          <p class="meta">⌖ ${esc(event.location || 'Đang cập nhật')}</p>
          <p class="summary">${esc(event.summary)}</p>
          <a class="link-arrow" href="event.html?id=${encodeURIComponent(event.id)}">Xem chi tiết sự kiện <span aria-hidden="true">→</span></a>
        </div>
      </div>`;
    };

    const render = () => {
      const list = events.filter((item) => !tag || item.tag === tag);
      count.textContent = `${list.length} mốc`;
      if (!list.some((item) => item.id === selectedId)) selectedId = list[0]?.id || '';
      track.innerHTML = list.length
        ? `<div class="timeline-track" role="group" aria-label="Chọn mốc thời gian">${list
            .map(
              (item) => `<button type="button" data-id="${esc(item.id)}" aria-pressed="${item.id === selectedId}">
                <span class="line"></span>
                <strong>${item.year}</strong>
                <span class="title">${esc(item.title)}</span>
              </button>`,
            )
            .join('')}</div>`
        : emptyHtml('Không có mốc phù hợp', 'Thử chọn mạch kiến thức khác.');
      track.querySelectorAll('button').forEach((button) => {
        button.addEventListener('click', () => {
          selectedId = button.dataset.id;
          track.querySelectorAll('button').forEach((item) => {
            item.setAttribute('aria-pressed', String(item.dataset.id === selectedId));
          });
          renderDetail();
        });
      });
      renderDetail();
    };

    $$('#tag-filter .filter-btn').forEach((button) => {
      button.addEventListener('click', () => {
        tag = button.dataset.tag;
        $$('#tag-filter .filter-btn').forEach((item) => item.classList.toggle('active', item === button));
        render();
      });
    });

    render();
  } catch (error) {
    renderError(view, error, timeline);
  }
}

/* ------------------------------ Sơ đồ nhân quả ------------------------------ */

async function causality() {
  try {
    const links = await api.causality.list();
    const nodeMap = new Map();
    links.forEach((link) => {
      if (link.from) nodeMap.set(link.from.id, link.from);
      if (link.to) nodeMap.set(link.to.id, link.to);
    });
    const nodes = [...nodeMap.values()].sort((a, b) => a.year - b.year);
    let tracing = false;

    view.innerHTML = `
      ${appHead('Không gian học sinh', 'Sơ đồ nhân quả', 'Truy vết chuỗi nguyên nhân – kết quả giữa các sự kiện lịch sử.', '<span class="data-chip">Dữ liệu lưu trên trình duyệt</span>')}
      <div class="row-between mb-16">
        <div class="toolbar">
          <div class="filter-group" role="group" aria-label="Thu phóng sơ đồ">
            <button type="button" class="filter-btn" data-zoom="80">−</button>
            <button type="button" class="filter-btn active" data-zoom="100">100%</button>
            <button type="button" class="filter-btn" data-zoom="120">+</button>
          </div>
          <button type="button" class="btn" id="trace-toggle" aria-pressed="false">◈ Bật truy vết</button>
        </div>
        <span class="muted tiny">${nodes.length} sự kiện · ${links.length} liên kết</span>
      </div>
      ${
        links.length
          ? `<div class="graph-card"><div class="graph zoom-100" id="graph">${nodes
              .map(
                (event, index) => `<a class="node" href="event.html?id=${encodeURIComponent(event.id)}">
                  <span class="node-top"><span class="node-index">${String(index + 1).padStart(2, '0')}</span><span class="node-year">${event.year}</span></span>
                  <h3>${esc(event.title)}</h3>
                  <p>${esc(event.summary)}</p>
                </a>`,
              )
              .join('')}</div></div>
            <div class="card mt-24">
              <h2 class="card-title-sm">Giải thích liên kết</h2>
              <div id="link-list">${links
                .map(
                  (link) => `<div class="link-row" data-link="${esc(link.id)}">
                    <span class="year">${link.from?.year ?? '—'}</span> ${esc(link.from?.title ?? 'Không rõ')}
                    <span class="arrow" aria-hidden="true">→</span>
                    <span class="year">${link.to?.year ?? '—'}</span> ${esc(link.to?.title ?? 'Không rõ')}
                    <span class="badge badge-info">${esc(relationLabels[link.relation] || link.relation)}</span>
                    <span class="badge badge-neutral">Độ mạnh ${'●'.repeat(Number(link.strength) || 3)}</span>
                    <p>${esc(link.explanation)}</p>
                  </div>`,
                )
                .join('')}</div>
            </div>`
          : `<div class="card">${emptyHtml('Chưa có liên kết nhân quả', 'Giáo viên chưa công bố sơ đồ nhân quả cho lớp của bạn.')}</div>`
      }`;

    if (!links.length) return;

    const graph = $('#graph');
    view.querySelectorAll('[data-zoom]').forEach((button) => {
      button.addEventListener('click', () => {
        view.querySelectorAll('[data-zoom]').forEach((item) => item.classList.toggle('active', item === button));
        graph.className = `graph zoom-${button.dataset.zoom}`;
      });
    });

    $('#trace-toggle').addEventListener('click', (event) => {
      tracing = !tracing;
      event.currentTarget.setAttribute('aria-pressed', String(tracing));
      event.currentTarget.textContent = tracing ? '◈ Tắt truy vết' : '◈ Bật truy vết';
      graph.querySelectorAll('.node').forEach((node) => node.classList.toggle('tracing', tracing));
    });
  } catch (error) {
    renderError(view, error, causality);
  }
}

/* ------------------------------ Quiz ------------------------------ */

async function quiz() {
  try {
    const [questions, results, settings] = await Promise.all([
      api.quiz.getQuestions(),
      api.quiz.results(),
      api.settings.get(),
    ]);
    const passScore = Number(settings.find((item) => item.key === 'quizPassScore')?.value ?? 7);
    const maxAttempts = Number(settings.find((item) => item.key === 'quizMaxAttempts')?.value ?? 3);
    let answers = new Array(questions.length).fill(null);
    let current = 0;
    let startedAt = 0;
    let lastResult = null;

    const remaining = () => maxAttempts - results.length;

    const intro = () => {
      view.innerHTML = `
        ${appHead('Ôn tập', 'Quiz ôn tập', 'Kiểm tra 10 câu trắc nghiệm, đạt từ ' + passScore + '/' + questions.length + ' để ghi nhận hoàn thành.', '<span class="data-chip">Dữ liệu lưu trên trình duyệt</span>')}
        <div class="split split-350">
          <div class="stack">
            <div class="card">
              <div class="grid-3">
                <div class="stat"><span class="stat-value">${questions.length}</span><span class="stat-label">câu hỏi</span></div>
                <div class="stat"><span class="stat-value">${passScore}/${questions.length}</span><span class="stat-label">điểm đạt</span></div>
                <div class="stat"><span class="stat-value">${remaining()}</span><span class="stat-label">lượt còn lại</span></div>
              </div>
              <p class="muted mt-16">
                Bài làm được chấm tự động, kèm giải thích cho từng câu. Bạn có tối đa ${maxAttempts} lượt; điểm cao nhất
                sẽ được ghi nhận.
              </p>
              ${
                remaining() > 0
                  ? '<button type="button" class="btn-primary btn-lg mt-16" id="start">Bắt đầu làm bài</button>'
                  : '<div class="form-error mt-16">Bạn đã dùng hết lượt làm bài. Hãy trao đổi với giáo viên nếu cần mở thêm.</div>'
              }
            </div>
            ${
              results.length
                ? `<div class="card"><h2 class="card-title-sm">Lịch sử làm bài</h2>
                    <div class="table-wrap mt-16"><table class="data">
                      <thead><tr><th>Lần</th><th>Thời điểm</th><th>Điểm</th><th>Kết quả</th></tr></thead>
                      <tbody>${results
                        .map(
                          (item, index) => `<tr>
                            <td class="num">${results.length - index}</td>
                            <td><strong>${esc(fmtDateTime(item.submittedAt))}</strong><small>${item.durationSec ? `${Math.round(item.durationSec / 60)} phút` : ''}</small></td>
                            <td><strong>${item.score}/${item.total}</strong></td>
                            <td>${item.score >= passScore ? '<span class="badge badge-success">Đạt</span>' : '<span class="badge badge-danger">Chưa đạt</span>'}</td>
                          </tr>`,
                        )
                        .join('')}</tbody>
                    </table></div>
                  </div>`
                : ''
            }
          </div>
          <aside class="stack">
            <div class="note-box"><strong>Trước khi bắt đầu</strong>Chọn đáp án bạn thấy đúng nhất. Bạn có thể quay lại
              các câu trước để sửa trước khi nộp.</div>
            <div class="card"><h2 class="card-title-sm">Chủ đề</h2><p class="muted mt-8">Các câu hỏi trải đều từ Cận
              đại thế giới đến Việt Nam hiện đại, bám sát chương trình THPT.</p></div>
          </aside>
        </div>`;
      $('#start')?.addEventListener('click', () => {
        answers = new Array(questions.length).fill(null);
        current = 0;
        startedAt = Date.now();
        taking();
      });
    };

    const taking = () => {
      const question = questions[current];
      const percent = Math.round(((current + 1) / questions.length) * 10) * 10;
      view.innerHTML = `
        ${appHead('Đang làm bài', `Câu ${current + 1} / ${questions.length}`, 'Chọn một đáp án cho mỗi câu hỏi.', '<span class="data-chip">' + remaining() + ' lượt còn lại</span>')}
        <div class="card">
          <div class="quiz-meta">Mức độ: <strong>${esc(statusLabels[question.difficulty] || 'Trung bình')}</strong></div>
          <div class="quiz-progress"><span class="qp-${percent}"></span></div>
          <h2 class="quiz-question">${esc(question.question)}</h2>
          <div class="quiz-options">
            ${question.options
              .map(
                (option, index) => `<button type="button" class="quiz-option" data-index="${index}" aria-pressed="${answers[current] === index}">
                  <span class="letter">${String.fromCharCode(65 + index)}</span><span>${esc(option)}</span>
                </button>`,
              )
              .join('')}
          </div>
          <div class="quiz-nav">
            <button type="button" class="btn" id="prev" ${current === 0 ? 'disabled' : ''}>← Câu trước</button>
            ${
              current === questions.length - 1
                ? '<button type="button" class="btn-primary" id="submit">Nộp bài</button>'
                : '<button type="button" class="btn-primary" id="next">Câu tiếp →</button>'
            }
          </div>
        </div>`;

      view.querySelectorAll('.quiz-option').forEach((button) => {
        button.addEventListener('click', () => {
          answers[current] = Number(button.dataset.index);
          view.querySelectorAll('.quiz-option').forEach((item) => {
            item.setAttribute('aria-pressed', String(Number(item.dataset.index) === answers[current]));
          });
        });
      });

      $('#prev')?.addEventListener('click', () => {
        current = Math.max(0, current - 1);
        taking();
      });
      $('#next')?.addEventListener('click', () => {
        if (answers[current] === null) {
          toast('Hãy chọn một đáp án trước khi sang câu tiếp.', 'info');
          return;
        }
        current = Math.min(questions.length - 1, current + 1);
        taking();
      });
      $('#submit')?.addEventListener('click', submit);
    };

    const submit = async () => {
      const missing = answers.filter((answer) => answer === null).length;
      if (missing && !window.confirm(`Còn ${missing} câu chưa trả lời. Vẫn nộp bài?`)) return;
      const button = $('#submit');
      if (button) {
        button.disabled = true;
        button.textContent = 'Đang nộp…';
      }
      try {
        const outcome = await api.quiz.submit({
          answers: answers.map((answer) => (answer === null ? -1 : answer)),
          durationSec: Math.round((Date.now() - startedAt) / 1000),
        });
        lastResult = outcome;
        results.unshift(outcome.result);
        showResult();
      } catch (error) {
        if (button) {
          button.disabled = false;
          button.textContent = 'Nộp bài';
        }
        toast(toMessage(error), 'error');
      }
    };

    const showResult = () => {
      const { result, details, passed, passScore: pass } = lastResult;
      view.innerHTML = `
        ${appHead('Kết quả', passed ? 'Chúc mừng, bạn đã đạt!' : 'Cố thêm một chút nhé', `Bạn hoàn thành ${details.filter((item) => item.correct).length}/${result.total} câu.`, '<span class="data-chip">Điểm đạt: ' + pass + '/' + result.total + '</span>')}
        <div class="split split-350">
          <div class="stack">
            <div class="card">
              <div class="score-box">
                <div class="score">${result.score}<span class="max">/${result.total}</span></div>
                <p class="muted mt-8">${passed ? 'Kết quả đạt yêu cầu' : `Cần tối thiểu ${pass} câu đúng để đạt`}</p>
                <p class="muted tiny mt-8">Thời gian làm bài: ${Math.max(1, Math.round(result.durationSec / 60))} phút</p>
              </div>
              <div class="row mt-16">
                ${remaining() > 0 ? '<button type="button" class="btn-primary" id="retry">Làm lại</button>' : '<span class="badge badge-warning">Đã hết lượt làm bài</span>'}
                <a class="btn" href="student-dashboard.html">Về tổng quan</a>
              </div>
            </div>
            <div class="card">
              <h2 class="card-title-sm">Chi tiết bài làm</h2>
              ${details
                .map((item, index) => {
                  const question = questions[index];
                  const correctText = question?.options?.[item.correctIndex] ?? '';
                  const pickedText = item.picked >= 0 && item.picked !== null ? question?.options?.[item.picked] : null;
                  return `<div class="result-item ${item.correct ? 'correct' : 'wrong'}">
                    <div class="head"><span>Câu ${index + 1} · ${item.correct ? 'Đúng' : 'Sai'}</span>${item.correct ? '<span class="badge badge-success">+1</span>' : '<span class="badge badge-danger">0</span>'}</div>
                    <p>${esc(question?.question || '')}</p>
                    <p><strong>Đáp án đúng:</strong> ${esc(correctText)}${pickedText ? ` · <strong>Bạn chọn:</strong> ${esc(pickedText)}` : ' · <strong>Bạn bỏ trống</strong>'}</p>
                    <p>${esc(item.explanation || '')}</p>
                  </div>`;
                })
                .join('')}
            </div>
          </div>
          <aside class="stack">
            <div class="note-box"><strong>Gợi ý</strong>Đọc lại phần giải thích của những câu sai, sau đó mở sự kiện
              tương ứng trong trục thời gian để ghi nhớ theo câu chuyện.</div>
          </aside>
        </div>`;
      $('#retry')?.addEventListener('click', () => {
        answers = new Array(questions.length).fill(null);
        current = 0;
        startedAt = Date.now();
        taking();
      });
    };

    intro();
  } catch (error) {
    renderError(view, error, quiz);
  }
}

/* ------------------------------ Bài tự luận ------------------------------ */

async function submissionPage() {
  try {
    let assignments = await api.assignments.list();
    let selectedId = pageQuery('id') || assignments[0]?.id || '';

    if (!assignments.length) {
      view.innerHTML = `${appHead('Không gian học sinh', 'Bài tự luận', 'Giao bài và theo dõi kết quả chấm bài.', '')}
        <div class="card">${emptyHtml('Chưa có bài tập', 'Khi giáo viên giao bài, nội dung sẽ xuất hiện tại đây.')}</div>`;
      return;
    }

    const render = () => {
      if (!assignments.some((item) => item.id === selectedId)) selectedId = assignments[0].id;
      const assignment = assignments.find((item) => item.id === selectedId);
      const submission = assignment.mySubmission;
      const graded = submission?.status === 'graded';
      const closed = assignment.status === 'closed';
      const disabled = graded || closed;

      view.innerHTML = `
        ${appHead('Không gian học sinh', 'Bài tự luận', 'Chọn bài giáo viên giao, viết bài và theo dõi phản hồi.', '<span class="data-chip">' + assignments.length + ' bài tập</span>')}
        <div class="split split-300">
          <aside class="card">
            <h2 class="card-title-sm">Bài tập của lớp</h2>
            <div class="essay-list mt-16">
              ${assignments
                .map(
                  (item) => `<button type="button" class="essay-pick" data-id="${esc(item.id)}" aria-pressed="${item.id === selectedId}">
                    <span class="top"><span>${esc(item.className)}</span><span>Hạn ${esc(fmtDate(item.dueAt))}</span></span>
                    <strong>${esc(item.title)}</strong>
                    <span class="block mt-8">${submissionBadge(item.mySubmission)} ${badge(item.status)}</span>
                  </button>`,
                )
                .join('')}
            </div>
          </aside>

          <div class="stack">
            <div class="card">
              <div class="row-between">
                <div>
                  <span class="kicker">${esc(assignment.className)} · ${esc(assignment.teacherName)}</span>
                  <h2 class="card-title">${esc(assignment.title)}</h2>
                </div>
                <div class="row">${badge(assignment.status)}<span class="badge badge-neutral">Tối đa ${assignment.maxScore} điểm</span></div>
              </div>
              <p class="muted mt-16">${esc(assignment.description)}</p>
              <p class="muted tiny mt-8">Hạn nộp: ${esc(fmtDateTime(assignment.dueAt))}${assignment.isPastDue ? ' · Đã quá hạn' : ''}</p>
            </div>

            <div class="card">
              <h2 class="card-title-sm">${submission ? (graded ? 'Bài đã chấm' : 'Cập nhật bài nộp') : 'Nộp bài'}</h2>
              ${
                graded
                  ? `<div class="form-success mt-16">Bài của bạn đã được chấm ${submission.score}/${assignment.maxScore} điểm. Không thể nộp lại.</div>`
                  : closed
                    ? '<div class="form-error mt-16">Bài tập đã đóng nhận bài. Liên hệ giáo viên nếu cần hỗ trợ.</div>'
                    : ''
              }
              <form class="mt-16" id="submit-form" novalidate>
                <div class="form-error" id="submit-error" role="alert" hidden></div>
                <label class="field">
                  <span class="label">Nội dung bài làm</span>
                  <textarea class="textarea" name="content" minlength="20" maxlength="5000" placeholder="Trình bày bài làm của bạn (tối thiểu 20 ký tự)…" ${disabled ? 'disabled' : ''}>${submission ? esc(submission.content) : ''}</textarea>
                  <span class="hint"><span id="counter">${submission ? submission.content.length : 0}</span>/5000 ký tự</span>
                </label>
                <label class="field">
                  <span class="label">Tên tệp đính kèm (nếu có)</span>
                  <input class="input" name="fileName" placeholder="vi-du-bai-lam.pdf" value="${submission?.fileName ? esc(submission.fileName) : ''}" ${disabled ? 'disabled' : ''} />
                  <span class="hint">Bản thử nghiệm lưu tên tệp, chưa tải nội dung tệp lên máy chủ.</span>
                </label>
                <button class="btn-primary" type="submit" ${disabled ? 'disabled' : ''}>${submission ? 'Nộp lại bài' : 'Nộp bài'}</button>
              </form>
            </div>

            ${
              submission
                ? `<div class="card">
                    <h2 class="card-title-sm">Trạng thái bài nộp</h2>
                    <dl class="meta-list">
                      <div><dt>Trạng thái</dt><dd>${submissionBadge(submission)}</dd></div>
                      <div><dt>Thời điểm nộp</dt><dd>${esc(fmtDateTime(submission.submittedAt))}</dd></div>
                      <div><dt>Tệp đính kèm</dt><dd>${esc(submission.fileName || '—')}</dd></div>
                      <div><dt>Điểm</dt><dd>${submission.score !== null ? `${submission.score}/${assignment.maxScore}` : 'Chưa chấm'}</dd></div>
                    </dl>
                    <div class="note-box"><strong>Nhận xét của giáo viên</strong>${esc(submission.feedback || 'Chưa có nhận xét.')}</div>
                  </div>`
                : ''
            }
          </div>
        </div>`;

      view.querySelectorAll('.essay-pick').forEach((button) => {
        button.addEventListener('click', () => {
          selectedId = button.dataset.id;
          render();
        });
      });

      if (disabled) return;

      const form = $('#submit-form');
      const textarea = form.content;
      const counter = $('#counter');
      textarea.addEventListener('input', () => {
        counter.textContent = String(textarea.value.length);
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const error = $('#submit-error');
        error.hidden = true;
        const content = textarea.value.trim();
        if (content.length < 20) {
          error.hidden = false;
          error.textContent = 'Nội dung bài làm cần tối thiểu 20 ký tự.';
          return;
        }
        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        button.textContent = 'Đang nộp…';
        try {
          await api.submissions.create({
            assignmentId: assignment.id,
            content,
            fileName: form.fileName.value.trim() || null,
          });
          toast('Đã nộp bài thành công.', 'success');
          assignments = await api.assignments.list();
          render();
        } catch (err) {
          button.disabled = false;
          button.textContent = submission ? 'Nộp lại bài' : 'Nộp bài';
          error.hidden = false;
          error.textContent = toMessage(err);
        }
      });
    };

    render();
  } catch (error) {
    renderError(view, error, submissionPage);
  }
}

/* Nạp lại khi cần — các hàm được tham chiếu từ bảng actions phía trên. */
