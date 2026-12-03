import {
  $,
  api,
  esc,
  eventVisual,
  mountFooter,
  mountHeader,
  renderError,
  scopeOf,
} from '../main.js';

mountHeader({ guest: true, active: 'home' });
mountFooter();

const body = $('#timeline-body');
const statEvents = $('#stat-events');
let events = [];
let selectedId = 'e-06';

function featureHtml(event) {
  return `<div class="feature-card">
    <div class="feature-visual">
      ${eventVisual(event)}
      <span class="scope">${esc(scopeOf(event))} · ${event.year}</span>
    </div>
    <div class="feature-body">
      <span class="eyebrow">${esc(scopeOf(event))} · Chương trình THPT</span>
      <h3>${esc(event.title)}</h3>
      <p class="meta">⌖ ${esc(event.location || 'Việt Nam')}</p>
      <p class="summary">${esc(event.summary)}</p>
      <a class="link-arrow" href="event.html?id=${encodeURIComponent(event.id)}">Xem chi tiết sự kiện <span aria-hidden="true">→</span></a>
    </div>
  </div>`;
}

function render() {
  if (!events.length) {
    body.innerHTML = `<div class="empty"><h3>Chưa có sự kiện</h3><p>Dữ liệu mẫu chưa được nạp. Hãy thử tải lại trang.</p></div>`;
    return;
  }
  const active = events.find((item) => item.id === selectedId) || events[0];
  body.innerHTML = `
    <div class="timeline-strip" role="group" aria-label="Chọn mốc lịch sử">
      ${events
        .map(
          (item) => `<button type="button" class="tick" data-id="${esc(item.id)}" aria-pressed="${item.id === active.id}">
            <strong>${item.year}</strong><span>${esc(item.title)}</span>
          </button>`,
        )
        .join('')}
    </div>
    <div id="feature">${featureHtml(active)}</div>`;

  body.querySelectorAll('.tick').forEach((button) => {
    const select = () => {
      selectedId = button.dataset.id;
      body.querySelectorAll('.tick').forEach((item) => {
        item.setAttribute('aria-pressed', String(item.dataset.id === selectedId));
      });
      const event = events.find((item) => item.id === selectedId);
      if (event) $('#feature').innerHTML = featureHtml(event);
    };
    button.addEventListener('mouseenter', select);
    button.addEventListener('focus', select);
    button.addEventListener('click', select);
  });
}

async function load() {
  body.innerHTML = `<div class="loading"><span class="spinner" aria-hidden="true"></span>Đang tải dòng lịch sử…</div>`;
  try {
    const data = await api.public.overview();
    events = data.events;
    if (!events.some((item) => item.id === selectedId)) selectedId = events[0]?.id || '';
    if (statEvents) statEvents.textContent = String(data.stats.events);
    render();
  } catch (error) {
    renderError(body, error, load);
  }
}

load();
