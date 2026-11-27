/* =========================================================
   product.js – страница Suunto Race:
   1) варианты (цвет × балení) меняют название, цену, наличие,
   2) галерея: набор фото меняется с цветом, миниатюры переключают фото,
   3) количество и «в корзину», 4) липкая панель на телефоне,
   5) подсветка текущего раздела в навигации страницы.
   ========================================================= */

/* ---------- 1. Данные вариантов (с hshsport.cz, ноябрь 2026) ----------
   null = такой комбинации в магазине нет, кнопка становится неактивной. */
const COLORS = {
  charcoal: "Titanium Charcoal",
  amethyst: "Titanium Amethyst",
  birch: "Birch",
};
const VARIANTS = {
  "charcoal/watch":       { price: 8550, old: 13390, code: "SS050932000", stock: "ok" },
  "amethyst/watch":       { price: 8550, old: 13390, code: null, stock: "low" }, // код на сайте не дочитан – не выдумываем
  "birch/watch":          { price: 7330, old: 10960, code: "SS050931000", stock: "low" },
  "charcoal/performance": { price: 9950, old: 15350, code: null, stock: "ok" },
  "amethyst/performance": { price: 9950, old: 15350, code: null, stock: "ask" },
  "birch/performance":    null,
};
const STOCK_TEXT = {
  ok: "Skladem, odeslání ihned",
  low: "Skladem poslední kusy",
  ask: "Dostupnost ověříme",
};

// Формат цены по-чешски: «8 550 Kč» (неразрывный пробел)
const czk = (n) => n.toLocaleString("cs-CZ") + " Kč";

const form = document.querySelector("[data-buy-form]");
const $all = (key) => document.querySelectorAll(`[data-v="${key}"]`);
const setText = (key, text) => $all(key).forEach((el) => (el.textContent = text));

function selected() {
  const color = form.color.value;
  const pack = form.pack.value;
  return { color, pack, data: VARIANTS[`${color}/${pack}`] };
}

function render() {
  let { color, pack, data } = selected();

  // Недоступные комбинации: блокируем «Performance» для Birch
  const perfInput = form.querySelector('input[name="pack"][value="performance"]');
  perfInput.disabled = VARIANTS[`${color}/performance`] === null;
  perfInput.closest(".opt").title = perfInput.disabled ? "Pro Birch tato varianta není v nabídce" : "";
  if (!data) {
    form.querySelector('input[name="pack"][value="watch"]').checked = true;
    ({ color, pack, data } = selected());
  }

  const name = `Suunto Race ${COLORS[color]}${pack === "performance" ? " Performance" : ""}`;
  const off = Math.round((1 - data.price / data.old) * 100);

  setText("name", name);
  setText("colorName", COLORS[color]);
  setText("price", czk(data.price));
  setText("old", czk(data.old));
  setText("off", `Black Friday −${off} %`);
  setText("stock", STOCK_TEXT[data.stock]);
  $all("stock").forEach((el) => (el.dataset.state = data.stock));

  // Код товара показываем, только если он известен
  const codeWrap = document.querySelector('[data-v-wrap="code"]');
  codeWrap.hidden = !data.code;
  if (data.code) setText("code", data.code);

  // Галерея: перестраиваем, только если сменился цвет
  if (color !== shownColor) showPhotos(color);
  document.title = `${name} – neoficiální koncept redesignu HSH Sport`;
}

/* ---------- 2. Галерея: фото с hshsport.cz для каждого цвета ---------- */
const PHOTOS = {
  charcoal: [
    ["race-charcoal-1", "zepředu"],
    ["race-charcoal-2", "z úhlu"],
    ["race-charcoal-3", "s mapou na displeji"],
    ["race-charcoal-4", "z boku"],
    ["race-charcoal-5", "na zápěstí"],
  ],
  amethyst: [["race-amethyst-1", "zepředu"], ["race-amethyst-2", "z úhlu"]],
  birch: [["race-birch-1", "z úhlu"], ["race-birch-2", "s mapou na displeji"]],
};
const mainImg = document.querySelector("[data-gallery-main]");
const thumbsBox = document.querySelector("[data-thumbs]");
let shownColor = null;

function showPhotos(color) {
  shownColor = color;
  const title = `Suunto Race ${COLORS[color]}`;
  const select = (i) => {
    const [file, view] = PHOTOS[color][i];
    mainImg.src = `assets/foto/${file}.webp`;
    mainImg.alt = `${title} ${view}`;
    [...thumbsBox.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
  };
  thumbsBox.innerHTML = "";
  PHOTOS[color].forEach(([file, view], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Foto ${view}`);
    b.innerHTML = `<img src="assets/foto/${file}.webp" alt="" loading="lazy">`;
    b.addEventListener("click", () => select(i));
    thumbsBox.append(b);
  });
  select(0);
}

form.addEventListener("change", render);
render();

/* ---------- 3. Количество и добавление в корзину ---------- */
const qty = document.getElementById("qty");
const clampQty = (n) => Math.min(9, Math.max(1, n || 1));
document.querySelectorAll("[data-qty]").forEach((btn) =>
  btn.addEventListener("click", () => (qty.value = clampQty(+qty.value + +btn.dataset.qty)))
);
qty.addEventListener("change", () => (qty.value = clampQty(+qty.value)));

function addCurrent() {
  const n = clampQty(+qty.value);
  window.addToCart(n);
  const name = document.querySelector('[data-v="name"]').textContent;
  window.showToast(`Přidáno do košíku: ${name}, ${n} ks. Jen ukázka, nic se neobjednává`);
}
form.addEventListener("submit", (e) => { e.preventDefault(); addCurrent(); });
document.querySelector("[data-bar-add]").addEventListener("click", addCurrent);

/* ---------- 4. Липкая панель: видна, когда главная кнопка ушла с экрана ---------- */
const bar = document.querySelector("[data-buy-bar]");
const addBtn = document.querySelector("[data-add-btn]");
new IntersectionObserver(([entry]) => {
  const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  bar.classList.toggle("is-visible", show);
  bar.setAttribute("aria-hidden", String(!show));
  bar.querySelector("button").tabIndex = show ? 0 : -1;
}).observe(addBtn);

/* ---------- 5. Текущий раздел в навигации страницы ---------- */
const navLinks = [...document.querySelectorAll("[data-pd-nav] a")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
// Раздел считается текущим, когда пересекает полосу под липкой навигацией
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${entry.target.id}`)));
    });
  },
  { rootMargin: "-200px 0px -60% 0px" }
);
sections.forEach((s) => s && sectionObserver.observe(s));
