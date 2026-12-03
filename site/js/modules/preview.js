import {
  $,
  $$,
  api,
  emptyHtml,
  esc,
  eventVisual,
  loadingHtml,
  mountFooter,
  mountHeader,
  renderError,
  scopeOf,
} from '../main.js';

mountHeader({ guest: true, active: 'preview' });
mountFooter();

const grid = $('#event-grid');
const periodGrid = $('#period-grid');
const periodSelect = $('#period-filter');
const search = $('#search');
const count = $('#result-count');

let events = [];
let periods = [];
const filters = { tag: '', periodId: '', q: '' };

function cardHtml(event) {
  return `<a class="gallery-card" href="event.html?id=${encodeURIComponent(event.id)}">
    <div class="thumb">${eventVisual(event)}</div>
    <div class="body">
      <strong>${esc(event.title)}</strong>
      <small>${esc(scopeOf(event))} · ${event.year}</small>
    </div>
  </a>`;
}

function render() {
  const q = filters.q.trim().toLowerCase();
  const list = events.filter((event) => {
    if (filters.tag && event.tag !== filters.tag) return false;
    if (filters.periodId && event.periodId !== filters.periodId) return false;
    if (q) {
      const haystack = `${event.title} ${event.summary} ${event.year}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (count) count.textContent = `${list.length}/${events.length} sự kiện`;
  grid.innerHTML = list.length
    ? `<div class="gallery">${list.map(cardHtml).join('')}</div>`
    : emptyHtml('Không tìm thấy sự kiện', 'Thử bỏ bớt bộ lọc hoặc từ khóa khác.', '<button type="button" class="btn" data-clear>Xóa bộ lọc</button>');
  grid.querySelector('[data-clear]')?.addEventListener('click', () => {
    filters.tag = '';
    filters.periodId = '';
    filters.q = '';
    search.value = '';
    periodSelect.value = '';
    $$('#tag-filter .filter-btn').forEach((button) => {
      button.classList.toggle('active', button.dataset.tag === '');
    });
    render();
  });
}

function renderPeriods() {
  periodGrid.innerHTML = periods
    .map((period) => {
      const total = events.filter((event) => event.periodId === period.id).length;
      return `<article class="chapter">
        <div class="top">
          <span class="num">${String(period.order).padStart(2, '0')}</span>
          <span class="badge badge-neutral">${period.startYear} – ${period.endYear}</span>
        </div>
        <h3>${esc(period.name)}</h3>
        <p class="theme">${esc(period.theme)}</p>
        <p class="muted tiny mt-8">${total} sự kiện trong giai đoạn</p>
        <button type="button" class="btn btn-sm mt-8" data-period="${esc(period.id)}">Xem các sự kiện</button>
      </article>`;
    })
    .join('');

  periodGrid.querySelectorAll('[data-period]').forEach((button) => {
    button.addEventListener('click', () => {
      filters.periodId = button.dataset.period;
      periodSelect.value = button.dataset.period;
      render();
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

async function load() {
  grid.innerHTML = loadingHtml();
  try {
    const data = await api.public.overview();
    events = data.events;
    periods = data.periods;
    periodSelect.innerHTML =
      '<option value="">Mọi giai đoạn</option>' +
      periods.map((period) => `<option value="${esc(period.id)}">${esc(period.name)}</option>`).join('');
    renderPeriods();
    render();
  } catch (error) {
    renderError(grid, error, load);
  }
}

$$('#tag-filter .filter-btn').forEach((button) => {
  button.addEventListener('click', () => {
    filters.tag = button.dataset.tag;
    $$('#tag-filter .filter-btn').forEach((item) => {
      item.classList.toggle('active', item === button);
    });
    render();
  });
});

periodSelect.addEventListener('change', () => {
  filters.periodId = periodSelect.value;
  render();
});

search.addEventListener('input', () => {
  filters.q = search.value;
  render();
});

load();
