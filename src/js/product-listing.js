
import ExternalServices from "./ExternalServices.mjs";
import ProductList from "./ProductList.mjs";
import {
    loadHeaderFooter,
    getParam,
    renderBreadcrumb
} from "./utils.mjs";

async function initializeProductListing() {
    // Load shared header and footer
    await loadHeaderFooter();

    // Get URL parameters
    const category = getParam("category");
    const searchTerm = getParam("search");

    // Get HTML elements
    const listElement = document.querySelector(".product-list");

    // Format breadcrumb category
    const formattedCategory = category
        ? category
            .split("-")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ")
        : searchTerm
            ? "Search Results"
            : "Products";

    // Render breadcrumb navigation
    renderBreadcrumb([
        { label: "Home", url: "/index.html" },
        { label: formattedCategory }
    ]);

    // Initialize data source and product list
    const dataSource = new ExternalServices();

    const productList = new ProductList(
        category,
        dataSource,
        listElement,
        searchTerm
    );

    await productList.init();
}

initializeProductListing();
