document.addEventListener("DOMContentLoaded", () => {const CART_KEY = "cart";

    // ---- Модель/збереження ----
    let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];

    const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));

    const cartCounterEl = document.getElementById("cart-count");
    const updateCartCount = () => {
        if (cartCounterEl) cartCounterEl.textContent = cart.length;
    };
    updateCartCount();

    // ---- Додавання товарів (працює на сторінці з товарами) ----
    const buyButtons = document.querySelectorAll(".buy-btn");
    if (buyButtons.length) {
        buyButtons.forEach(button => {
            button.addEventListener("click", () => {
                const card = button.closest(".phone-card");
                if (!card) return;

                const name = card.querySelector(".phone-name")?.textContent?.trim() || "Товар";
                const priceText = card.querySelector(".phone-price")?.textContent?.trim() || "0 грн";
                const img = card.querySelector("img")?.getAttribute("src") || "";
                const price = parseInt(priceText.replace(/\D/g, "")) || 0;

                // якщо вже є такий товар — просто збільшуємо qty
                const existIdx = cart.findIndex(p => p.name === name && p.price === price);
                if (existIdx > -1) {
                    cart[existIdx].qty = (cart[existIdx].qty || 1) + 1;
                } else {
                    cart.push({ name, price, priceText, img, qty: 1 });
                }

                saveCart();
                updateCartCount();
            });
        });
    }

    // ---- Відмалювання кошика (працює на cart.html) ----
    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalEl = document.getElementById("cart-total");
    const checkoutBtn = document.getElementById("checkout-btn");

    const formatUAH = n => n.toLocaleString("uk-UA") + " грн";

    function renderCart() {
        // Якщо ми не на сторінці кошика — тихо виходимо
        if (!cartItemsContainer || !cartTotalEl) return;

        cartItemsContainer.innerHTML = "";

        if (!cart.length) {
            cartItemsContainer.innerHTML = "<p>Ваш кошик порожній 🛒</p>";
            cartTotalEl.textContent = "Загальна сума: 0 грн";
            return;
        }

        let total = 0;

        cart.forEach((item, index) => {
            const qty = item.qty || 1;
            total += (item.price || 0) * qty;

            const row = document.createElement("div");
            row.className = "cart-item";
            row.style.display = "flex";
            row.style.alignItems = "center";
            row.style.justifyContent = "space-between";
            row.style.gap = "10px";
            row.style.marginBottom = "12px";

            row.innerHTML = `
                <div style="display:flex; align-items:center; gap:10px; text-align:left;">
                    ${item.img ? `<img src="${item.img}" alt="" style="width:56px;height:56px;border-radius:10px;object-fit:cover;">` : ""}
                    <div>
                        <div><strong>${item.name}</strong></div>
                        <div>${item.priceText || formatUAH(item.price || 0)}</div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <button class="btn qty-dec" data-index="${index}">−</button>
                    <span>${qty}</span>
                    <button class="btn qty-inc" data-index="${index}">+</button>
                    <button class="btn remove-btn" data-index="${index}">Видалити</button>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });

        cartTotalEl.textContent = "Загальна сума: " + formatUAH(total);

        // Обробники кнопок у списку
        cartItemsContainer.querySelectorAll(".remove-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const i = +btn.dataset.index;
                cart.splice(i, 1);
                saveCart();
                updateCartCount();
                renderCart();
            });
        });

        cartItemsContainer.querySelectorAll(".qty-inc").forEach(btn => {
            btn.addEventListener("click", () => {
                const i = +btn.dataset.index;
                cart[i].qty = (cart[i].qty || 1) + 1;
                saveCart();
                renderCart();
            });
        });

        cartItemsContainer.querySelectorAll(".qty-dec").forEach(btn => {
            btn.addEventListener("click", () => {
                const i = +btn.dataset.index;
                cart[i].qty = Math.max(1, (cart[i].qty || 1) - 1);
                saveCart();
                renderCart();
            });
        });
    }

    renderCart();

    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            if (!cart.length) {
                alert("Ваш кошик порожній!");
                return;
            }
            alert("Дякуємо за замовлення!🛒.Ми вам передзвоним");
            cart = [];
            saveCart();
            updateCartCount();
            renderCart();
        });
    }

    // ---- (Необов'язково) створити посилання на кошик, якщо його немає у хедері ----
    const header = document.querySelector("header");
    if (header && !header.querySelector('a[href*="cart.html"]')) {
        const link = document.createElement("a");
        link.href = "cart.html";
        link.className = "btn";
        link.style.marginLeft = "auto";
        link.innerHTML = `Кошик 🛒 (<span id="cart-count-inline">${cart.length}</span>)`;
        header.appendChild(link);

        // синхронізуємо інлайновий лічильник, якщо є
        const inline = link.querySelector("#cart-count-inline");
        const originalUpdate = updateCartCount;
        if (inline) {
            // перевизначаємо тільки локально для синхронізації обох лічильників
            const sync = () => { inline.textContent = cart.length; if (cartCounterEl) cartCounterEl.textContent = cart.length; };
            sync();
            // підміняємо функцію оновлення
            window._updateCartCountProxy = () => sync();
        }
    }
});
