
import {
    getLocalStorage,
    setLocalStorage,
    renderListWithTemplate,
    updateCartCount,
    formatPrice,
    updateExchangeRate,
    getSelectedCurrency
} from "./utils.mjs";

// Generates the HTML structure for each product in the shopping cart.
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

// Displays a message and a link when the shopping cart has no products.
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
    // Stores the Local Storage key and the selector of the cart container.
    constructor(key, parentSelector) {
        this.key = key;
        this.parentSelector = parentSelector;
    }

    // Initializes the cart and registers listeners for currency and page events.
    init() {
        this.renderCart();

        // Re-renders the cart when the selected currency changes.
        window.addEventListener("currencychange", () => {
            this.renderCart();
        });

        // Refreshes the exchange rate when the page is restored from the Back-Forward Cache.
        window.addEventListener("pageshow", async (event) => {
            if (event.persisted) {
                await updateExchangeRate(getSelectedCurrency());
                this.renderCart();
            }
        });
    }

    // Retrieves cart items from Local Storage and updates the cart interface.
    renderCart() {
        const cartItems = getLocalStorage(this.key) || [];
        const parentElement = document.querySelector(this.parentSelector);

        // Stops execution if the cart container does not exist on the page.
        if (!parentElement) return;

        // Displays either the empty cart message or the list of products.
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
            
            // Adds an event listener to each button to remove its product.
            parentElement.querySelectorAll(".remove-item").forEach((button) => {
                button.addEventListener("click", (event) => {
                    this.removeItem(event.currentTarget.dataset.id);
                });
            });
            
            // Adds event listeners to increase or decrease product quantities.
            parentElement.querySelectorAll(".qty-btn").forEach((button) => {
                button.addEventListener("click", (event) => {
                    const id = event.currentTarget.dataset.id;
                    const delta = Number(event.currentTarget.dataset.delta);

                    this.changeQuantity(id, delta);
                });
            });
        }

        // Updates the order total and the cart item counter in the header.
        this.renderTotal(cartItems);
        updateCartCount();
    }

    // Changes a product quantity and removes it if the quantity reaches zero.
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

    // Removes a product from the cart using its ID.
    removeItem(id) {
        const cartItems = getLocalStorage(this.key) || [];

        const updatedItems = cartItems.filter(
            (item) => item.id !== Number(id)
        );

        setLocalStorage(this.key, updatedItems);

        this.renderCart();
    }

    // Calculates and displays the total price of all products in the cart.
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
