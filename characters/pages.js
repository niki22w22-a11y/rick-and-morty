const type = location.pathname.endsWith('locations.html') ? 'location' : 'episode';
const catalog = window.RM_DATA;
const list = document.querySelector('#data-list');
const count = document.querySelector('#result-count');
const more = document.querySelector('#load-more');
let shown = 0;

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function card(item) {
  const index = type === 'location' ? `#${String(item.id).padStart(3, '0')}` : item.episode;
  const label = type === 'location' ? item.type : item.air_date;
  const details = type === 'location'
    ? `<p>Измерение: ${escapeHtml(item.dimension || 'Неизвестно')}</p><p>Жителей в базе: ${item.residents.length}</p>`
    : `<p>Дата выхода: ${escapeHtml(item.air_date)}</p><p>Персонажей: ${item.characterCount}</p>`;
  return `<article class="data-card"><span class="data-index">${escapeHtml(index)}</span><small>${escapeHtml(label || 'Неизвестно')}</small><h3>${escapeHtml(item.name)}</h3>${details}</article>`;
}

function loadPage() {
  const items = catalog.slice(shown, shown + 20);
  list.insertAdjacentHTML('beforeend', items.map(card).join(''));
  shown += items.length;
  count.textContent = `${shown} / ${catalog.length}`;
  more.hidden = shown >= catalog.length;
}

more.addEventListener('click', loadPage);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting) && shown < catalog.length) loadPage();
  }, { rootMargin: '250px 0px' });
  observer.observe(document.querySelector('#scroll-sentinel'));
}
document.querySelector('.menu-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const open = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!open));
  document.querySelector('.main-nav').classList.toggle('open', !open);
});
loadPage();
