const baseURL = "https://dummyjson.com";

export default class ExternalServices {

    // Retrieves products from the API, either by category or from the complete catalog.
    async getData(category = null) {

        // Selects the API endpoint based on whether a category was provided.
        const endpoint = category
            ? `/products/category/${category}`
            : "/products";

        // Sends an HTTP request to retrieve the products.
        const response = await fetch(`${baseURL}${endpoint}`);

        // Checks whether the API request was successful.
        if (!response.ok) {
            throw new Error("Failed to fetch products.");
        }

        // Converts the API response from JSON into a JavaScript object.
        const data = await response.json();
        return data.products;
    }

    // Searches for products that match the provided search term.
    async searchProducts(term) {
        const response = await fetch(
            `${baseURL}/products/search?q=${encodeURIComponent(term)}`
        );

        if (!response.ok) {
            throw new Error("Failed to search products.");
        }

        const data = await response.json();
        return data.products;
    }

    // Retrieves a specific product from the API using its ID.
    async findProductById(id) {
        if (!id) {
            throw new Error("A product ID is required.");
        }

        const response = await fetch(`${baseURL}/products/${id}`);

        if (!response.ok) {
            throw new Error("Product not found.");
        }

        return await response.json();
    }
}