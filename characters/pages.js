const type = location.pathname.endsWith("locations.html")
  ? "location"
  : "episode";
const list = document.querySelector("#data-list");
const count = document.querySelector("#result-count");
const more = document.querySelector("#load-more");
const scrollSentinel = document.querySelector("#scroll-sentinel");
let page = 1;
let loading = false;
let failed = false;
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );

function render(items) {
  const markup = items
    .map((item) =>
      type === "location"
        ? `<article class="data-card"><span class="data-index">#${String(item.id).padStart(3, "0")}</span><small>${escapeHtml(item.type || "НЕИЗВЕСТНЫЙ ТИП")}</small><h3>${escapeHtml(item.name)}</h3><p>Измерение: ${escapeHtml(item.dimension)}</p><p>Жителей в базе: ${item.residents.length}</p></article>`
        : `<article class="data-card"><span class="data-index">${escapeHtml(item.episode)}</span><small>${escapeHtml(item.air_date || "ДАТА НЕИЗВЕСТНА")}</small><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.air_date)}</p><p>Персонажей: ${item.characters.length}</p></article>`,
    )
    .join("");
  list.insertAdjacentHTML("beforeend", markup);
}

async function loadPage() {
  if (loading || !page) return;
  loading = true;
  more.disabled = true;
  more.textContent = "Загружаем...";
  try {
    const response = await fetch(
      `https://rickandmortyapi.com/api/${type}?page=${page}`,
    );
    if (!response.ok) throw new Error("Ошибка загрузки данных");
    const data = await response.json();
    render(data.results);
    count.textContent = `${list.children.length} / ${data.info.count}`;
    page = data.info.next ? page + 1 : null;
    failed = false;
    more.hidden = !page;
  } catch (error) {
    more.textContent = "Не удалось загрузить — нажмите, чтобы повторить";
    more.disabled = false;
    failed = true;
    loading = false;
    return;
  }
  loading = false;
  more.disabled = false;
  more.innerHTML = "Загрузить ещё <span>↓</span>";
}

more.addEventListener("click", loadPage);
const pageObserver = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting) && !failed) loadPage();
}, { rootMargin: "500px 0px" });
pageObserver.observe(scrollSentinel);
document.querySelector(".menu-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const open = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!open));
  document.querySelector(".main-nav").classList.toggle("open", !open);
});
loadPage();
