const API = 'https://rickandmortyapi.com/api';
const section = document.querySelector('#characters_list');
const search = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
const totalCount = document.querySelector('#total-count');
const loadMore = document.querySelector('#load-more');
const scrollSentinel = document.querySelector('#scroll-sentinel');

let characters = [];
let nextPage = 1;
let activeStatus = 'all';
let query = '';
let loading = false;

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const statusLabel = status => ({ Alive: 'Жив', Dead: 'Погиб', unknown: 'Неизвестно' })[status] || status;

function card(character) {
  const statusClass = character.status.toLowerCase();
  return `<article class="character-card">
    <div class="card-image-wrap">
      <img class="card-image" src="${escapeHtml(character.image)}" alt="${escapeHtml(character.name)}" loading="lazy">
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

function render() {
  const visible = characters.filter(character => {
    const matchesStatus = activeStatus === 'all' || character.status === activeStatus;
    const haystack = `${character.name} ${character.species} ${character.location.name} ${character.origin.name}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });
  section.innerHTML = visible.length ? visible.map(card).join('') : '<div class="empty-state"><span>⌕</span><h3>Никого не нашли</h3><p>Попробуй другое имя или сбрось фильтр.</p></div>';
  resultCount.textContent = `${visible.length}${characters.length ? ` / ${characters.length}` : ''}`;
  totalCount.textContent = characters.length || '—';
  loadMore.hidden = !nextPage || Boolean(query) || activeStatus !== 'all';
}

async function loadCharacters() {
  if (!nextPage || loading) return;
  loading = true;
  loadMore.disabled = true;
  loadMore.innerHTML = '<span class="spinner"></span> Загружаем...';
  try {
    const response = await fetch(`${API}/character?page=${nextPage}`);
    if (!response.ok) throw new Error('Не удалось получить данные');
    const data = await response.json();
    characters = [...characters, ...data.results];
    nextPage = data.info.next ? nextPage + 1 : null;
    render();
  } catch (error) {
    section.innerHTML = `<div class="error-state"><h3>Портал пока не открывается</h3><p>${escapeHtml(error.message)}. Проверь подключение и попробуй ещё раз.</p><button class="retry-button" id="retry">Повторить</button></div>`;
    document.querySelector('#retry')?.addEventListener('click', loadCharacters, { once: true });
  } finally {
    loading = false;
    loadMore.disabled = false;
    loadMore.innerHTML = 'Загрузить ещё <span>↓</span>';
    loadMore.hidden = !nextPage || Boolean(query) || activeStatus !== 'all';
  }
}

search.addEventListener('input', event => { query = event.target.value.trim(); render(); });
document.querySelectorAll('.filter-chip').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.filter-chip.selected')?.classList.remove('selected');
  button.classList.add('selected');
  activeStatus = button.dataset.status;
  render();
}));
loadMore.addEventListener('click', loadCharacters);
const pageObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting) && !query && activeStatus === 'all') loadCharacters();
}, { rootMargin: '500px 0px' });
pageObserver.observe(scrollSentinel);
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

loadCharacters();
