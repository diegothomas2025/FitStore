const baseURL = "https://dummyjson.com";

export default class ExternalServices {
    async getData(category = null) {
        const endpoint = category
            ? `/products/category/${category}`
            : "/products";

        const response = await fetch(`${baseURL}${endpoint}`);

        if (!response.ok) {
            throw new Error("Failed to fetch products.");
        }

        const data = await response.json();
        return data.products;
    }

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