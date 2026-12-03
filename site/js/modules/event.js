import {
  $,
  api,
  currentUser,
  esc,
  eventVisual,
  fmtDate,
  loadingHtml,
  mountFooter,
  mountHeader,
  pageQuery,
  scopeOf,
  toast,
  toMessage,
} from '../main.js';

mountHeader({ guest: true });
mountFooter();

const root = $('#event-root');
const id = pageQuery('id');

function relatedHtml(list) {
  if (!list.length) {
    return '<p class="muted tiny">Chưa có sự kiện cùng giai đoạn.</p>';
  }
  return `<div class="related-list">${list
    .map(
      (item) => `<a class="related-item" href="event.html?id=${encodeURIComponent(item.id)}">
        <span class="year">${item.year}</span>
        <span class="label-text">${esc(item.title)}</span>
        <span aria-hidden="true">→</span>
      </a>`,
    )
    .join('')}</div>`;
}

function articleHtml(event, related) {
  const paragraphs = String(event.description || '')
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const me = currentUser();

  return `
    <section class="event-hero">
      <div class="bg">${eventVisual(event)}</div>
      <div class="wrap">
        <a class="back" href="index.html#timeline">← Trở về dòng thời gian</a><br />
        <span class="scope-badge">${esc(scopeOf(event))} · Năm ${event.year}</span>
        <h1>${esc(event.title)}</h1>
        <div class="event-meta">
          <span>▦ ${event.date ? fmtDate(event.date) : `Năm ${event.year}`}</span>
          <span>⌖ ${esc(event.location || 'Đang cập nhật')}</span>
          <span>◈ ${esc(event.tag)}</span>
        </div>
      </div>
    </section>

    <div class="wrap split split-350 band">
      <article class="stack">
        <section class="story-section"><span>01</span>
          <div><h2>Tóm tắt sự kiện</h2><p>${esc(event.summary)}</p></div>
        </section>
        <section class="story-section"><span>02</span>
          <div><h2>Diễn biến &amp; bối cảnh</h2>
            ${paragraphs.length ? paragraphs.map((part) => `<p>${esc(part)}</p>`).join('') : '<p>Nội dung chi tiết đang được biên soạn.</p>'}
          </div>
        </section>
        <section class="story-section"><span>03</span>
          <div><h2>Giá trị lịch sử</h2>
            <p>Sự kiện năm ${event.year} là một mắt xích quan trọng trong tiến trình lịch sử ${event.tag === 'Việt Nam' ? 'dân tộc' : 'thế giới'}, giúp người học kết nối nguyên nhân, diễn biến và hệ quả với các mốc xung quanh.</p>
            <blockquote>“Dân ta phải biết sử ta, cho tường gốc tích nước nhà Việt Nam.”<cite>— Chủ tịch Hồ Chí Minh</cite></blockquote>
          </div>
        </section>
        <section>
          <div class="page-head">
            <div><span class="kicker">Tư liệu đa phương tiện</span><h2 class="section-title">Khoảnh khắc lịch sử</h2></div>
            <span class="muted tiny">Tư liệu minh họa</span>
          </div>
          <button type="button" class="media-cover" data-media>
            <img src="../assets/images/dien-bien-phu.png" alt="Tư liệu lịch sử minh họa" />
            <span class="media-play" aria-hidden="true">▶</span>
            <span class="media-label">Xem phim tư liệu: ${esc(event.title)}</span>
          </button>
        </section>
      </article>

      <aside>
        <div class="card side-sticky">
          <span class="kicker">Đề xuất tìm hiểu</span>
          <h3 class="card-title-sm">Sự kiện liên quan</h3>
          ${relatedHtml(related)}
          <div class="note-box">
            <strong>Ghi chú học tập</strong>
            ${me
              ? 'Bạn đã đăng nhập. Hãy ghi lại suy nghĩ của mình trong phần bài tự luận hoặc ôn tập bằng quiz.'
              : 'Đăng nhập để tạo dòng thời gian, làm quiz và nộp bài tập về sự kiện này.'}
            <br />
            <a class="inline-link mt-8" href="${me ? 'student-dashboard.html' : 'login.html'}">${me ? 'Vào không gian học tập →' : 'Đăng nhập ngay →'}</a>
          </div>
        </div>
      </aside>
    </div>`;
}

async function load() {
  root.innerHTML = `<div class="wrap band">${loadingHtml('Đang tải sự kiện…')}</div>`;
  if (!id) {
    root.innerHTML = `<div class="wrap band"><div class="error-box"><h3>Thiếu mã sự kiện</h3><p>Đường dẫn chưa có tham số <code>id</code>.</p><a class="btn mt-16" href="visitor-preview.html">Xem danh sách sự kiện</a></div></div>`;
    return;
  }
  try {
    const event = await api.events.get(id);
    let related = [];
    try {
      const list = await api.events.list({ periodId: event.periodId });
      related = list.filter((item) => item.id !== event.id).slice(0, 4);
    } catch {
      related = [];
    }
    document.title = `${event.title} — Sử Việt`;
    root.innerHTML = articleHtml(event, related);
    root.querySelector('[data-media]')?.addEventListener('click', () => {
      toast('Tư liệu video tương tác sẽ sớm được cập nhật.', 'info', 'Tư liệu đang biên tập');
    });
  } catch (error) {
    root.innerHTML = `<div class="wrap band">
      <div class="error-box">
        <h3>Không tìm thấy sự kiện</h3>
        <p>${esc(toMessage(error))}</p>
        <a class="btn mt-16" href="visitor-preview.html">Xem danh sách sự kiện</a>
      </div>
    </div>`;
  }
}

load();
