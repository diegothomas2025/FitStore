import headerTemplate from "../partials/header.html?raw";
import footerTemplate from "../partials/footer.html?raw";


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
    const headerElement = document.querySelector("#header-container");
    const footerElement = document.querySelector("#footer-container");

    try {
        const [headerTemplate, footerTemplate] = await Promise.all([
            headerElement ? loadTemplate("/src/partials/header.html") : Promise.resolve(null),
            footerElement ? loadTemplate("/src/partials/footer.html") : Promise.resolve(null)
        ]);
        if (headerElement) {
            renderWithTemplate(headerTemplate, headerElement);
        }
        if (footerElement) {
            renderWithTemplate(footerTemplate, footerElement);
        }

    } catch (error) {
        console.log("Error loading shared components:", error);
    }
}



