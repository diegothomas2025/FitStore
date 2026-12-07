
import { getLocalStorage, setLocalStorage, formatPrice, updateExchangeRate, getSelectedCurrency } from "./utils.mjs";

export default class CheckoutProcess {
    constructor(key) {
        this.key = key;
        this.list = [];
        this.itemTotal = 0;
        this.shipping = 0;
        this.orderTotal = 0;
    }

    // Load cart items and calculate the summary
    init() {
        this.list = getLocalStorage(this.key) || [];

        this.calculateItemSummary();

        window.addEventListener("currencychange", () => {
            this.calculateItemSummary();
        });

        window.addEventListener("pageshow", async (event) => {
            if (event.persisted) {
                await updateExchangeRate(getSelectedCurrency());
                this.calculateItemSummary();
            }
        });
    }

    // Calculate the number of items and subtotal
    calculateItemSummary() {
        const itemNumElement = document.querySelector("#num-items");
        const subtotalElement = document.querySelector("#cartTotal");

        const itemCount = this.list.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        this.itemTotal = this.list.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        itemNumElement.textContent = itemCount;
        subtotalElement.textContent = formatPrice(this.itemTotal);

        this.calculateOrderTotal();
    }

    // Calculate shipping and final total
    calculateOrderTotal() {
        this.shipping = this.list.length > 0 ? 10 : 0;

        this.orderTotal = this.itemTotal + this.shipping;

        this.displayOrderTotals();
    }

    // Display shipping and final total
    displayOrderTotals() {
        const shippingElement = document.querySelector("#shipping");
        const totalElement = document.querySelector("#orderTotal");

        shippingElement.textContent = formatPrice(this.shipping);
        totalElement.textContent = formatPrice(this.orderTotal);
    }

    // Convert form data into an object
    formDataToJSON(formElement) {
        const formData = new FormData(formElement);
        const order = {};

        formData.forEach((value, key) => {
            order[key] = value;
        });

        return order;
    }

    // Prepare products for the order
    packageItems() {
        return this.list.map((item) => ({
            id: item.id,
            name: item.title,
            price: item.price,
            quantity: item.quantity
        }));
    }

    // Complete the order
    checkout() {
        const formElement = document.forms["checkout"];

        const order = this.formDataToJSON(formElement);

        order.orderDate = new Date().toISOString();
        order.subtotal = this.itemTotal;
        order.shipping = this.shipping;
        order.orderTotal = this.orderTotal;
        order.items = this.packageItems();

        setLocalStorage("fitstore-order", order);
        setLocalStorage(this.key, []);

        window.location.href = "/src/checkout/success.html";
    }
}
