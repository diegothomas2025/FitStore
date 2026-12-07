
import {
    getLocalStorage,
    setLocalStorage,
    renderListWithTemplate,
    updateCartCount,
    formatPrice,
    updateExchangeRate,
    getSelectedCurrency
} from "./utils.mjs";

function cartItemTemplate(item) {
    return `
        <li class="cart-card">
            <a href="/src/product_pages/index.html?id=${item.id}"
               class="cart-card__image">
                <img src="${item.thumbnail}" alt="${item.title}">
            </a>

            <div class="cart-card__info">
                <a href="/src/product_pages/index.html?id=${item.id}">
                    <h2 class="cart-card__name">${item.title}</h2>
                </a>

                <p class="cart-card__price">
                    ${formatPrice(item.price * item.quantity)}
                </p>

                <div class="cart-card__quantity">
                    <button
                        class="qty-btn"
                        data-id="${item.id}"
                        data-delta="-1"
                        aria-label="Decrease quantity">
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        class="qty-btn"
                        data-id="${item.id}"
                        data-delta="1"
                        aria-label="Increase quantity">
                        +
                    </button>
                </div>
            </div>

            <button
                class="remove-item"
                data-id="${item.id}"
                aria-label="Remove ${item.title} from cart">
                Remove
            </button>
        </li>
    `;
}

function emptyCartTemplate() {
    return `
        <li class="cart-empty">
            <p>Your shopping cart is empty.</p>
            <a href="/src/product_listing/index.html"
               class="cart-empty__link">
                Continue Shopping
            </a>
        </li>
    `;
}

export default class ShoppingCart {
    constructor(key, parentSelector) {
        this.key = key;
        this.parentSelector = parentSelector;
    }

    init() {
        this.renderCart();

        window.addEventListener("currencychange", () => {
            this.renderCart();
        });

        window.addEventListener("pageshow", async (event) => {
            if (event.persisted) {
                await updateExchangeRate(getSelectedCurrency());
                this.renderCart();
            }
        });
    }

    renderCart() {
        const cartItems = getLocalStorage(this.key) || [];
        const parentElement = document.querySelector(this.parentSelector);

        if (!parentElement) return;

        if (cartItems.length === 0) {
            parentElement.innerHTML = emptyCartTemplate();
        } else {
            renderListWithTemplate(
                cartItemTemplate,
                parentElement,
                cartItems,
                "afterbegin",
                true
            );

            parentElement.querySelectorAll(".remove-item").forEach((button) => {
                button.addEventListener("click", (event) => {
                    this.removeItem(event.currentTarget.dataset.id);
                });
            });

            parentElement.querySelectorAll(".qty-btn").forEach((button) => {
                button.addEventListener("click", (event) => {
                    const id = event.currentTarget.dataset.id;
                    const delta = Number(event.currentTarget.dataset.delta);

                    this.changeQuantity(id, delta);
                });
            });
        }

        this.renderTotal(cartItems);
        updateCartCount();
    }

    changeQuantity(id, delta) {
        const cartItems = getLocalStorage(this.key) || [];

        const item = cartItems.find(
            (item) => item.id === Number(id)
        );

        if (!item) return;

        item.quantity += delta;

        const updatedItems = cartItems.filter(
            (item) => item.quantity > 0
        );

        setLocalStorage(this.key, updatedItems);

        this.renderCart();
    }

    removeItem(id) {
        const cartItems = getLocalStorage(this.key) || [];

        const updatedItems = cartItems.filter(
            (item) => item.id !== Number(id)
        );

        setLocalStorage(this.key, updatedItems);

        this.renderCart();
    }

    renderTotal(cartItems) {
        const cartFooter = document.querySelector(".cart-footer");
        const cartTotal = document.querySelector(".cart-total");

        if (!cartFooter || !cartTotal) return;

        if (cartItems.length > 0) {
            const total = cartItems.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
            );

            cartFooter.classList.remove("hide");
            cartTotal.textContent = `Total: ${formatPrice(total)}`;
        } else {
            cartFooter.classList.add("hide");
            cartTotal.textContent = "";
        }
    }
}
