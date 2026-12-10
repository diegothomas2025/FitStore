import { updateCartCount, formatPrice } from "./utils.mjs";

// Initializes the class with the product ID and the data source used to retrieve its information.
export default class ProductDetails {
    constructor(productId, dataSource) {
        this.productId = productId;
        this.dataSource = dataSource;
        this.product = null;
    }

    // Loads the selected product, handles possible errors, and initializes the page functionality.
    async init() {

        // Checks whether a valid product ID was provided.
        if (!this.productId) {
            this.showMessage("Product not found.");
            return;
        }

        try {
            this.product = await this.dataSource.findProductById(this.productId);
        } catch (error) {
            console.error("Failed to load product details:", error);
            this.showMessage("Product details could not be loaded. Please try again later.");
            return;
        }

        if (!this.product) {
            this.showMessage("Product not found.");
            return;
        }

        this.renderProductDetails();
        
        window.addEventListener("currencychange", () => {
            this.renderProductDetails();
        });
        

        const addToCartButton = document.getElementById("addToCart");

        addToCartButton.addEventListener("click", () => {
            this.addProductToCart();
        });
    }

    // Displays a message inside the product details section.
    showMessage(message) {
        const productDetail = document.querySelector(".product-detail");

        if (productDetail) {
            productDetail.textContent = message;
        }
    }

    // Updates the product information displayed in the HTML elements.
    renderProductDetails() {
        const product = this.product;

        const image = document.getElementById("productImage");
        const brand = document.getElementById("p-brand");
        const name = document.getElementById("p-name");
        const price = document.getElementById("productPrice");
        const description = document.getElementById("productDesc");
        const discount = document.getElementById("productDiscount");

        brand.textContent = product.brand || product.category || "";
        name.textContent = product.title;
        price.textContent = formatPrice(product.price);
        description.textContent = product.description;

        image.src = product.thumbnail || product.images?.[0] || "";
        image.alt = product.title;

        document.title = `${product.title} | FitStore`;

        if (product.discountPercentage > 0) {
            const discountPercentage = Math.round(product.discountPercentage);

            discount.textContent = `${discountPercentage}% OFF`;
            discount.hidden = false;
        } else {
            discount.hidden = true;
        }
    }

    // Adds the current product to Local Storage or increases its quantity if it already exists.
    addProductToCart() {
        const cartKey = "fitstore-cart";

        const cartItems = JSON.parse(localStorage.getItem(cartKey)) || [];

        const existingItem = cartItems.find(
            (item) => item.id === this.product.id
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            const cartProduct = {
                id: this.product.id,
                title: this.product.title,
                price: this.product.price,
                thumbnail: this.product.thumbnail || this.product.images?.[0] || "",
                quantity: 1
            };

            cartItems.push(cartProduct);
        }

        localStorage.setItem(cartKey, JSON.stringify(cartItems));
        updateCartCount();

        console.log("Product added to cart:", this.product.title);
    }
}
