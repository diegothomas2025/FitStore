
import { loadHeaderFooter, getLocalStorage, formatPrice } from "./utils.mjs";

// Load shared components
await loadHeaderFooter();

// Retrieve the completed order
const order = getLocalStorage("fitstore-order");

// Display the order total
const totalElement = document.querySelector("#successTotal");

if (order && totalElement) {
    totalElement.textContent = formatPrice(Number(order.orderTotal));
} else if (totalElement) {
    totalElement.textContent = "Order information unavailable";
}
