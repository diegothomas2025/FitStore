import CurrencyService from "./currencyService.mjs";

// load template file from path via fetch - cargar archivo de plantilla desde una ruta mediante fetch
export async function loadTemplate(path) {
    const res = await fetch(path);
    if (!res.ok) {
        throw new Error(`Failed to load ${path}: ${res.status} ${res.statusText}`);
    }
    const template = await res.text();
    return template;
}

// render single template with optional callback - renderizar una única plantilla con una función de callback opcional
export function renderWithTemplate(template, parentElement, data, callback) {
    parentElement.innerHTML = template;

    if (callback) {
        callback(data);
    }
}

// load header and footer templates into DOM
export async function loadHeaderFooter() {

    window.addEventListener("pageshow", updateCartCount);

    const headerElement = document.querySelector("#header-container");
    const footerElement = document.querySelector("#footer-container");

    try {
        const [headerTemplate, footerTemplate] = await Promise.all([
            headerElement ? loadTemplate(`${import.meta.env.BASE_URL}partials/header.html`) : Promise.resolve(null),
            footerElement ? loadTemplate(`${import.meta.env.BASE_URL}partials/footer.html`) : Promise.resolve(null)
        ]);
        if (headerElement) {
            renderWithTemplate(headerTemplate, headerElement);
            updateCartCount();
            await initializeCurrencySelector();
        }
        if (footerElement) {
            renderWithTemplate(footerTemplate, footerElement);
        }

    } catch (error) {
        console.log("Error loading shared components:", error);
    }
}

// Get a parameter from the URL
export function getParam(param) {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    return urlParams.get(param);
}

// Get data from localStorage
export function getLocalStorage(key) {
    return JSON.parse(localStorage.getItem(key));
}

// Save data to localStorage
export function setLocalStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}


const currencyService = new CurrencyService();

let exchangeRate = 1;

// Get the selected currency
export function getSelectedCurrency() {
    return getLocalStorage("fitstore-currency") || "USD";
}

// Get the exchange rate
export async function updateExchangeRate(currency) {
    if (currency === "USD") {
        exchangeRate = 1;
        return;
    }

    exchangeRate = await currencyService.getExchangeRate("USD", currency);
}

// Format a price using the selected currency
export function formatPrice(amount) {
    const currency = getSelectedCurrency();

    const convertedAmount = Number(amount) * exchangeRate;

    return new Intl.NumberFormat(
        currency === "ARS" ? "es-AR" : "en-US",
        {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    ).format(convertedAmount);
}

// Initialize the currency selector
export async function initializeCurrencySelector() {
    const selector = document.querySelector("#currency-select");

    if (!selector) return;

    const selectedCurrency = getSelectedCurrency();

    selector.value = selectedCurrency;

    try {
        await updateExchangeRate(selectedCurrency);
    } catch (error) {
        console.error("Unable to load exchange rate:", error);
    }

    selector.addEventListener("change", async () => {
        const newCurrency = selector.value;

        try {
            await updateExchangeRate(newCurrency);

            setLocalStorage("fitstore-currency", newCurrency);

            window.dispatchEvent(
                new CustomEvent("currencychange", {
                    detail: { currency: newCurrency }
                })
            );

        } catch (error) {
            console.error("Unable to change currency:", error);
            selector.value = getSelectedCurrency();

            alert("Currency conversion is currently unavailable.");
        }
    });
}


// Update the shopping cart counter
export function updateCartCount() {
    const cartCount = document.querySelector(".cart-count");

    if (!cartCount) return;

    const cartItems = getLocalStorage("fitstore-cart") || [];

    const totalItems = cartItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
    cartCount.setAttribute(
        "aria-label",
        `${totalItems} items in cart`
    );
}


// Render breadcrumb navigation
export function renderBreadcrumb(crumbs) {
    const main = document.querySelector("main");
    if (!main) return;

    const nav = document.createElement("nav");
    nav.className = "breadcrumb-nav";
    nav.setAttribute("aria-label", "Breadcrumb");

    const list = document.createElement("ol");
    list.className = "breadcrumb-list";

    crumbs.forEach((crumb, index) => {
        const item = document.createElement("li");
        item.className = "breadcrumb-item";

        const isLast = index === crumbs.length - 1;

        if (crumb.url && !isLast) {
            const link = document.createElement("a");
            link.href = crumb.url;
            link.textContent = crumb.label;
            item.appendChild(link);
        } else {
            item.textContent = crumb.label;

            if (isLast) {
                item.setAttribute("aria-current", "page");
            }
        }

        list.appendChild(item);
    });

    nav.appendChild(list);
    main.prepend(nav);
}

// Render a list using a template function
export function renderListWithTemplate(
    templateFn,
    parentElement,
    list,
    position = "afterbegin",
    clear = false
) {
    if (clear) {
        parentElement.innerHTML = "";
    }

    const htmlStrings = list.map(templateFn);

    parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}
