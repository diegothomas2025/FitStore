import { resolve } from "path";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    base: "/FitStore/",

    build: {
        outDir: "docs",

        rollupOptions: {
            input: {
                main: resolve(rootDir, "index.html"),
                cart: resolve(rootDir, "src/cart/index.html"),
                checkout: resolve(rootDir, "src/checkout/index.html"),
                checkout_success: resolve(rootDir, "src/checkout/success.html"),
                product: resolve(rootDir, "src/product_pages/index.html"),
                product_list: resolve(rootDir, "src/product_listing/index.html"),
            },
        },
    },
});
