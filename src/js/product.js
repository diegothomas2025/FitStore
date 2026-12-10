import { getParam, loadHeaderFooter } from "./utils.mjs";
import ExternalServices from "./ExternalServices.mjs";
import ProductDetails from "./ProductDetails.mjs";

// Loads the shared header and footer components into the page.
loadHeaderFooter();

// Creates an instance of the service responsible for retrieving product data.
const dataSource = new ExternalServices();

// Gets the product ID from the URL query parameters.
const productID = getParam("id");

// Creates a ProductDetails instance using the product ID and data source.
const product = new ProductDetails(productID, dataSource);

// Loads the product information and initializes the page functionality.
product.init();
