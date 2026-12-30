
const API_URL = "http://127.0.0.1:8000";

const token = localStorage.getItem("authToken");
const accountType = localStorage.getItem("accountType");

if (!token || accountType !== "customer") {
    window.location.href = "login.html";
}

const customerName = document.getElementById("customer-name");

if (customerName) {
    customerName.textContent = localStorage.getItem("username") || "";
}

// LOGOUT

document.getElementById("logout-btn").addEventListener("click", function (event) {
    event.preventDefault();

    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("accountType");

    window.location.href = "../index.html";
});

// LOAD PRODUCTS

const productList = document.getElementById("product-list");
const searchInput = document.getElementById("search-input");
const productCount = document.getElementById("product-count");

let allProducts = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

async function loadProducts() {
    productList.innerHTML = "<p>Loading products...</p>";

    try {
        const response = await fetch(API_URL + "/api/products/");

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const data = await response.json();

        allProducts = Array.isArray(data) ? data : data.results || [];

        displayProducts(allProducts);

    } catch (error) {
        console.error(error);
        productList.innerHTML = "<p>Unable to load products. Please try again.</p>";
    }
}

function displayProducts(products) {
    productCount.textContent = `${products.length} Products`;

    if (products.length === 0) {
        productList.innerHTML = "<p>No products found.</p>";
        return;
    }

    productList.innerHTML = products.map(product => {
        const imageURL = product.image
            ? (product.image.startsWith("http")
                ? product.image
                : API_URL + product.image)
            : "";

        const available = product.available && Number(product.stock) > 0;

        return `
            <div class="product-card">

                <a href="product-details.html?id=${product.id}">
                    <div class="product-image">
                        ${
                            imageURL
                                ? `<img src="${escapeHTML(imageURL)}"
                                    alt="${escapeHTML(product.name)}"
                                    onerror="this.style.display='none'">`
                                : `<div class="no-image">AVORA</div>`
                        }
                    </div>
                </a>

                <div class="product-info">
                    <h3>${escapeHTML(product.name)}</h3>

                    <p class="product-price">
                        ₹${Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <p class="product-stock">
                        ${available ? "In Stock" : "Currently Out of Stock"}
                    </p>

                    <a class="view-product-btn"
                       href="product-details.html?id=${product.id}">
                        View Product
                    </a>
                </div>

            </div>
        `;
    }).join("");
}

// SEARCH

searchInput.addEventListener("input", function () {
    const value = this.value.toLowerCase().trim();

    const filteredProducts = allProducts.filter(product =>
        product.name.toLowerCase().includes(value) ||
        (product.description || "").toLowerCase().includes(value)
    );

    displayProducts(filteredProducts);
});

loadProducts();
