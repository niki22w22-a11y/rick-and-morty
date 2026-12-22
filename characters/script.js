const catalog = window.RM_DATA;
const section = document.querySelector('#characters_list');
const search = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
const totalCount = document.querySelector('#total-count');
const loadMore = document.querySelector('#load-more');
const scrollSentinel = document.querySelector('#scroll-sentinel');

let shown = 0;
const pageSize = 20;
let activeStatus = 'all';
let query = '';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const statusLabel = status => ({ Alive: 'Жив', Dead: 'Погиб', unknown: 'Неизвестно' })[status] || status;

function card(character) {
  const statusClass = character.status.toLowerCase();
  return `<article class="character-card">
    <div class="card-image-wrap">
      <img class="card-image" src="${escapeHtml(character.id <= 20 ? `./avatars/${character.id}.jpeg` : character.image)}" alt="${escapeHtml(character.name)}" loading="lazy" decoding="async">
      <span class="card-id">#${String(character.id).padStart(3, '0')}</span>
      <span class="card-status ${statusClass}"><i class="status-dot ${statusClass}"></i>${escapeHtml(statusLabel(character.status))}</span>
    </div>
    <div class="card-content">
      <p class="card-species">${escapeHtml(character.species)}${character.type ? ` <span>· ${escapeHtml(character.type)}</span>` : ''}</p>
      <h3>${escapeHtml(character.name)}</h3>
      <div class="card-details">
        <div class="detail-row"><span class="detail-icon">⌖</span><span><small>ПОСЛЕДНЕЕ МЕСТО</small><strong title="${escapeHtml(character.location.name)}">${escapeHtml(character.location.name)}</strong></span></div>
        <div class="detail-row"><span class="detail-icon">✧</span><span><small>ПРОИСХОЖДЕНИЕ</small><strong title="${escapeHtml(character.origin.name)}">${escapeHtml(character.origin.name)}</strong></span></div>
      </div>
      <div class="card-footer"><span>${escapeHtml(character.gender === 'Male' ? 'Мужской' : character.gender === 'Female' ? 'Женский' : character.gender === 'Genderless' ? 'Бесполый' : 'Неизвестно')}</span><span class="card-arrow" aria-hidden="true">↗</span></div>
    </div>
  </article>`;
}

function matchingCharacters() {
  return catalog.filter(character => {
    const matchesStatus = activeStatus === 'all' || character.status === activeStatus;
    const haystack = `${character.name} ${character.species} ${character.location.name} ${character.origin.name}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });
}

function loadCharacters() {
  const matches = matchingCharacters();
  const batch = matches.slice(shown, shown + pageSize);
  section.insertAdjacentHTML('beforeend', batch.map(card).join(''));
  shown += batch.length;
  resultCount.textContent = `${shown} / ${matches.length}`;
  totalCount.textContent = catalog.length;
  loadMore.hidden = shown >= matches.length;
  if (!matches.length) section.innerHTML = '<div class="empty-state"><span>⌕</span><h3>Никого не нашли</h3><p>Попробуй другое имя или сбрось фильтр.</p></div>';
}

function showFiltered() {
  shown = 0;
  section.replaceChildren();
  loadCharacters();
}
search.addEventListener('input', event => { query = event.target.value.trim(); showFiltered(); });
document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter-chip.selected')?.classList.remove('selected');
  button.classList.add('selected');
  activeStatus = button.dataset.status;
  showFiltered();
}));
loadMore.addEventListener('click', loadCharacters);
if ('IntersectionObserver' in window) {
  const pageObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting) && !loadMore.hidden) loadCharacters();
  }, { rootMargin: '250px 0px' });
  pageObserver.observe(scrollSentinel);
}
document.querySelector('.menu-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const isOpen = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!isOpen));
  document.querySelector('.main-nav').classList.toggle('open', !isOpen);
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); search.focus(); }
  if (event.key === 'Escape') { search.blur(); document.querySelector('.main-nav').classList.remove('open'); document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false'); }
});

section.addEventListener('error', event => {
  if (event.target.matches('.card-image') && !event.target.dataset.fallback) {
    event.target.dataset.fallback = 'true';
    event.target.src = './avatar-fallback.svg';
  }
}, true);
loadCharacters();
