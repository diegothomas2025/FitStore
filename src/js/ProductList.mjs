
import { renderListWithTemplate, formatPrice, updateExchangeRate, getSelectedCurrency } from "./utils.mjs";

// Creates the HTML template for a single product
function productCardTemplate(product) {
    const discount = Math.round(product.discountPercentage || 0);

    return `
        <li class="product-card">
            <a href="/src/product_pages/index.html?id=${product.id}">
                <div class="product-card__image">
                    <img
                        src="${product.thumbnail}"
                        alt="${product.title}"
                        loading="lazy"
                    >
                    ${discount > 0
            ? `<span class="discount-badge">${discount}% OFF</span>`
            : ""}
                </div>

                <div class="product-card__info">
                    <h3 class="product-card__name">${product.title}</h3>
                    <p class="product-card__description">
                        ${product.description}
                    </p>
                    <p class="product-card__price">
                        ${formatPrice(product.price)}
                    </p>
                </div>
            </a>
        </li>
    `;
}

export default class ProductList {
    // Initializes the product list with its category, data source, and HTML container.
    // An optional search term can be used to display search results instead of category products.
    constructor(category, dataSource, listElement, searchTerm = null) {
        this.category = category;
        this.dataSource = dataSource;
        this.listElement = listElement;
        this.searchTerm = searchTerm;
        this.products = [];
        this.displayedProducts = [];
    }

    // Loads products from the API, handles errors, and initializes the list functionality.
    async init() {
        let products;

        // Searches for products if a search term exists; otherwise, loads products by category.
        try {
            products = this.searchTerm
                ? await this.dataSource.searchProducts(this.searchTerm)
                : await this.dataSource.getData(this.category);

        } catch (error) {
            console.error("Failed to load products:", error);

            this.listElement.innerHTML = `
                <li class="cart-empty">
                    <p role="alert">
                        Products could not be loaded. Please try again later.
                    </p>
                </li>
            `;
            return;
        }

        this.renderList(products);

        if (!products.length) {
            this.listElement.innerHTML = `
                <li class="cart-empty">
                    <p>No products found.</p>
                </li>
            `;
        }

        this.products = products;
        this.displayedProducts = [...products];

        window.addEventListener("pageshow", async (event) => {
            if (event.persisted) {
                await updateExchangeRate(getSelectedCurrency());
                this.updatePrices();
            }
        });
        // Update prices when the currency changes
        window.addEventListener("currencychange", () => {
            this.updatePrices();
        });

        this.updateTitle();

        // Adds sorting functionality if the sort selector exists on the page.
        const sortOption = document.querySelector("#sort-by");

        if (sortOption) {
            sortOption.addEventListener("change", (event) => {
                const sortedProducts = [...products];

                if (event.target.value === "name") {
                    sortedProducts.sort((a, b) =>
                        a.title.localeCompare(b.title)
                    );
                } else if (event.target.value === "price") {
                    sortedProducts.sort((a, b) => a.price - b.price);
                }

                this.displayedProducts = sortedProducts;
                this.renderList(this.displayedProducts);
            });
        }
    }

    // Renders a collection of products inside the product list container.
    renderList(products) {
        renderListWithTemplate(
            productCardTemplate,
            this.listElement,
            products,
            "afterbegin",
            true
        );
    }

    // Re-renders the product list to update prices using the currently selected currency.
    updatePrices() {
        this.renderList(this.displayedProducts);
    }

    // Sets the page heading based on whether the user is viewing a category, search results, or all products.
    updateTitle() {
        const title = document.getElementById("category-title");

        if (!title) return;

        if (this.searchTerm) {
            title.textContent = `Search results for "${this.searchTerm}"`;
        } else if (this.category) {
            const name = this.category.replace("-", " ");

            title.textContent = `Products: ${name.charAt(0).toUpperCase() + name.slice(1)
                }`;
        } else {
            title.textContent = "All Products";
        }
    }
}
