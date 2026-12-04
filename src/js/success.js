
import { loadHeaderFooter, getLocalStorage } from "./utils.mjs";

// Load shared components
loadHeaderFooter();

// Retrieve the completed order
const order = getLocalStorage("fitstore-order");

// Display the order total
const totalElement = document.querySelector("#successTotal");

if (order && totalElement) {
    totalElement.textContent = `$${Number(order.orderTotal).toFixed(2)}`;
} else if (totalElement) {
    totalElement.textContent = "Order information unavailable";
}
