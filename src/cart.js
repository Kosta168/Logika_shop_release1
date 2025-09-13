// === Налаштування ===
const PRODUCTS_URL = "store_db.json"; // джерело товарів (локальний JSON)
const PRODUCTS_LIST_SEL = "#products-list";
const CART_COUNT_SEL = "#cart-count";
const PLACEHOLDER_IMG = "img/placeholder.png"; // постав своє зображення-заглушку, якщо треба

// === Утиліти форматування ===
const fmtUAH = new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH", maximumFractionDigits: 0 });
const byn = v => (typeof v === "number" && !Number.isNaN(v));

// === Кошик (спільний з cart.js) ===
// Зберігаємо в localStorage у ключі "cart_v1"
const Cart = (() => {
  const KEY = "cart_v1";

  const load = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "{}");
      return { items: data.items || {} };
    } catch {
      return { items: {} };
    }
  };

  const save = (state) => {
    localStorage.setItem(KEY, JSON.stringify(state));
  };

  let state = load();

  const countItems = () => Object.values(state.items).reduce((s, it) => s + (it.quantity || 0), 0);
  const calculateTotal = () => {
    const sum = Object.values(state.items)
      .reduce((s, it) => s + ((byn(it.price) ? it.price : 0) * (it.quantity || 0)), 0);
    return fmtUAH.format(sum);
  };

  const add = (product) => {
    const key = product.title;
    if (!state.items[key]) {
      state.items[key] = {
        title: product.title,
        price: byn(product.price) ? product.price : 0,
        image: product.image || null,
        quantity: 0
      };
    }
    state.items[key].quantity += 1;
    save(state);
    updateCartCountUI();
  };

  const api = {
    get items() { return state.items; },
    add,
    calculateTotal,
    countItems
  };

  // Робимо доступним глобально для cart.js
  window.cart = api;
  return api;
})();

// === Оновлення лічильника у шапці ===
function updateCartCountUI() {
  const el = document.querySelector(CART_COUNT_SEL);
  if (el) el.textContent = Cart.countItems();
}
updateCartCountUI();

// === Рендер карточок ===
function productCardHTML(prod) {
  const title = prod.title || "Без назви";
  const hasPrice = byn(prod.price);
  const priceText = hasPrice ? fmtUAH.format(prod.price) : "Ціну уточнюйте";
  const imgSrc = prod.image ? `img/${prod.image}` : PLACEHOLDER_IMG;
  const desc = prod.description || "Опис недоступний.";

  // Якщо ціна відсутня — кнопка буде disabled
  const btnDisabled = hasPrice ? "" : "disabled";
  const btnTitle = hasPrice ? "Додати в кошик" : "Немає ціни";

  return `
    <article class="product-card">
      <div class="product-thumb">
        <img src="${imgSrc}" alt="${title}" onerror="this.src='${PLACEHOLDER_IMG}'"/>
      </div>
      <div class="product-body">
        <h4 class="product-title">${title}</h4>
        <div class="product-price">${priceText}</div>
        <p class="product-desc">${desc}</p>
        <button class="btn add-to-cart"
                data-title="${encodeURIComponent(title)}"
                data-price="${hasPrice ? prod.price : ''}"
                data-image="${encodeURIComponent(prod.image || '')}"
                ${btnDisabled}
                title="${btnTitle}">
          🧺 Додати в кошик
        </button>
      </div>
    </article>
  `;
}

function renderProducts(list) {
  const root = document.querySelector(PRODUCTS_LIST_SEL);
  if (!root) return;

  if (!Array.isArray(list) || list.length === 0) {
    root.innerHTML = <div class="empty">Товари відсутні</div>;
    return;
  }

  root.innerHTML = list.map(productCardHTML).join("");
}

// === Завантаження даних ===
async function loadProducts() {
  try {
    const res = await fetch(PRODUCTS_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderProducts(data);
  } catch (err) {
    console.error("Помилка завантаження товарів:", err);
    const root = document.querySelector(PRODUCTS_LIST_SEL);
    if (root) {
      root.innerHTML = `
        <div class="error">
          Не вдалося завантажити товари. Спробуйте пізніше.
        </div>
      `;
    }
  }
}
// === Обробник "Додати в кошик" (делегування) ===
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-to-cart");
  if (!btn) return;

  const title = decodeURIComponent(btn.dataset.title || "");
  const price = Number(btn.dataset.price);
  const image = decodeURIComponent(btn.dataset.image || "");

  Cart.add({ title, price: byn(price) ? price : 0, image });
  // Невеликий візуальний фідбек
  btn.classList.add("added");
  setTimeout(() => btn.classList.remove("added"), 400);
});

// === Старт ===
loadProducts();