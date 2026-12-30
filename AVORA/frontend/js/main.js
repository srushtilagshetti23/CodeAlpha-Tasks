
const API_URL = "http://127.0.0.1:8000/api/products/";

const productList = document.getElementById("product-list");
const searchInput = document.getElementById("search-input");

let allProducts = [];
let selectedCategory = "";

// LOAD PRODUCTS FROM DJANGO

async function loadProducts() {

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const data = await response.json();

        allProducts = Array.isArray(data)
            ? data
            : data.results || [];

        displayProducts(allProducts);

    } catch (error) {

        console.error(error);

        productList.innerHTML =
            '<p class="error-message">Unable to load products. Please check your Django server.</p>';
    }
}


// DISPLAY PRODUCTS

function displayProducts(products) {

    productList.innerHTML = "";

    if (products.length === 0) {
        productList.innerHTML =
            '<p class="loading-message">No products found.</p>';
        return;
    }

    products.forEach(product => {

        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.alt = product.name || "Product image";

        if (product.image) {
            image.src = product.image;

            image.onerror = function () {
                this.style.display = "none";
            };
        } else {
            image.style.display = "none";
        }

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description || "";

        const price = document.createElement("div");
        price.className = "price";
        price.textContent =
            "₹" + Number(product.price).toLocaleString("en-IN");

        const stock = document.createElement("div");
        stock.className = "stock-status";

        stock.textContent = product.available
            ? "In Stock"
            : "Out of Stock";

        const details = document.createElement("a");
        details.className = "details-btn";

        details.href =
            `pages/product-details.html?id=${product.id}`;

        details.textContent = "View Details";

        info.append(name, description, price, stock, details);

        card.append(image, info);

        productList.appendChild(card);
    });
}


// SEARCH PRODUCTS

function filterProducts() {

    const searchText = searchInput.value.toLowerCase();

    const filtered = allProducts.filter(product => {

        const name = (product.name || "").toLowerCase();

        const description =
            (product.description || "").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            description.includes(searchText);

        const matchesCategory =
            !selectedCategory ||
            name.includes(selectedCategory) ||
            description.includes(selectedCategory);

        return matchesSearch && matchesCategory;
    });

    displayProducts(filtered);
}


// SEARCH EVENT

searchInput.addEventListener("input", filterProducts);


// CATEGORY FILTER

document.querySelectorAll(".category-card").forEach(button => {

    button.addEventListener("click", () => {

        selectedCategory = button.dataset.category;

        searchInput.value = "";

        filterProducts();

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// INITIALIZE HOMEPAGE

loadProducts();
