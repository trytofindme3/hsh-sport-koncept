/* =========================================================
   main.js – общее поведение для всех страниц:
   1) мобильное меню, 2) счётчик корзины, 3) уведомление (toast),
   4) ссылки на страницы, которых нет в концепте, 5) карусель.
   ========================================================= */

/* ---------- 1. Мобильное меню ---------- */
const menuBtn = document.querySelector("[data-menu-btn]");
const menu = document.querySelector("[data-menu]");
if (menuBtn && menu) {
  const iconUse = menuBtn.querySelector("use");
  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    iconUse.setAttribute("href", open ? "#i-close" : "#i-menu");
  };
  menuBtn.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
  // Закрываем меню после перехода по якорю и по Esc
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* ---------- 2. Корзина: число в шапке, хранится в браузере ---------- */
const CART_KEY = "hsh-koncept-kosik";
function readCart() {
  try { return Number(localStorage.getItem(CART_KEY)) || 0; } catch { return 0; }
}
function renderCart(count) {
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
    el.classList.toggle("is-filled", count > 0);
  });
}
window.addToCart = function (qty) {
  const count = readCart() + qty;
  try { localStorage.setItem(CART_KEY, String(count)); } catch { /* приватный режим */ }
  renderCart(count);
};
renderCart(readCart());

/* ---------- 3. Уведомление внизу экрана ---------- */
const toast = document.querySelector("[data-toast]");
let toastTimer;
window.showToast = function (text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
};

/* ---------- 4. Ссылки и формы вне объёма концепта ---------- */
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-koncept]");
  if (!link) return;
  e.preventDefault();
  showToast("Tato stránka není součástí konceptu");
});
document.querySelectorAll("[data-koncept-form]").forEach((form) =>
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("Vyhledávání není součástí konceptu");
  })
);

/* ---------- 5. Карусель ----------
   Лента прокручивается нативно (scroll-snap). JS только считает
   страницы, рисует столько же делений и двигает ленту кнопками. */
document.querySelectorAll("[data-carousel]").forEach((root) => {
  const track = root.querySelector("[data-track]");
  const ticks = root.querySelector("[data-ticks]");
  const prev = root.querySelector("[data-prev]");
  const next = root.querySelector("[data-next]");
  const cards = track.children;
  let pages = 1;
  let step = 1; // ширина одной «страницы» в пикселях

  const current = () => Math.round(track.scrollLeft / step);

  // Считаем по карточкам: сколько помещается целиком = одна страница.
  // Деления перестраиваются, их ровно столько, сколько страниц.
  function build() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const cardStep = cards[0].getBoundingClientRect().width + gap;
    const perView = Math.max(1, Math.floor((track.clientWidth + gap + 1) / cardStep));
    step = perView * cardStep;
    pages = Math.max(1, Math.ceil(cards.length / perView));
    ticks.innerHTML = "";
    for (let i = 0; i < pages; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Stránka ${i + 1} z ${pages}`);
      b.addEventListener("click", () => go(i));
      ticks.append(b);
    }
    ticks.hidden = pages < 2;
    update();
  }

  function update() {
    // На последней странице scrollLeft может не делиться ровно – учитываем конец ленты
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const i = atEnd ? pages - 1 : current();
    [...ticks.children].forEach((b, n) => b.setAttribute("aria-current", String(n === i)));
    if (prev) prev.disabled = track.scrollLeft <= 4;
    if (next) next.disabled = atEnd;
  }

  function go(i) {
    track.scrollTo({ left: i * step, behavior: "smooth" });
  }

  prev && prev.addEventListener("click", () => go(Math.max(0, current() - 1)));
  next && next.addEventListener("click", () => go(Math.min(pages - 1, current() + 1)));

  let raf;
  track.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
  new ResizeObserver(build).observe(track);
});
