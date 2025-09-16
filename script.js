document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "cart";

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

        // Кнопки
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

    // ---- Модальне вікно оформлення замовлення ----
    if (checkoutBtn) {
        const modal = document.getElementById("checkout-modal");
        const closeModal = document.getElementById("close-modal");
        const orderForm = document.getElementById("order-form");

        checkoutBtn.addEventListener("click", () => {
            if (!cart.length) {
                alert("Ваш кошик порожній!");
                return;
            }
            modal.style.display = "flex"; // показуємо модалку
        });

        closeModal.addEventListener("click", () => {
            modal.style.display = "none";
        });

        window.addEventListener("click", (e) => {
            if (e.target === modal) modal.style.display = "none";
        });

        orderForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const firstName = document.getElementById("firstName").value.trim();
            const lastName = document.getElementById("lastName").value.trim();
            const address = document.getElementById("address").value.trim();
            const delivery = document.getElementById("delivery").value;

            if (!firstName || !lastName || !address || !delivery) {
                alert("Будь ласка, заповніть усі поля!");
                return;
            }

            alert(`Дякуємо за замовлення, ${firstName} ${lastName}!
Адреса: ${address}
Доставка: ${delivery === "nova" ? "Нова пошта" : "Укрпошта"}`);

            // очищаємо кошик
            cart = [];
            saveCart();
            updateCartCount();
            renderCart();

            modal.style.display = "none";
            orderForm.reset();
        });
    }
});
