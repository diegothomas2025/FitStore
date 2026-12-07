
import { loadHeaderFooter } from "./utils.mjs";
import CheckoutProcess from "./CheckoutProcess.mjs";

// Load shared header and footer
await loadHeaderFooter();

// Initialize checkout
const order = new CheckoutProcess("fitstore-cart");
order.init();

// Listen for form submission
const checkoutForm = document.forms["checkout"];

checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // Check if the form is valid
    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    // Prevent checkout if the cart is empty
    if (order.list.length === 0) {
        alert("Your shopping cart is empty.");
        window.location.href = "/src/product_listing/index.html";
        return;
    }

    // Complete the order
    order.checkout();
});
