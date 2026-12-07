
import ShoppingCart from "./ShoppingCart.mjs";
import { loadHeaderFooter } from "./utils.mjs";

await loadHeaderFooter();

const cart = new ShoppingCart("fitstore-cart", ".product-list");

cart.init();
