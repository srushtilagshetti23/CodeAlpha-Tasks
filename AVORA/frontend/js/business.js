
const API = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("authToken");
const accountType = localStorage.getItem("accountType");
const username = localStorage.getItem("username");

if (!token || accountType !== "business") {
    alert("Please login with a business account.");
    window.location.href = "../pages/login.html";
}

document.getElementById("businessName").textContent =
    username || "Business";

const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");
const formMessage = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingProductId = null;
let myProducts = [];

const headers = {
    "Authorization": `Token ${token}`
};

async function loadProducts() {
    productList.innerHTML =
        '<p class="empty-message">Loading your products...</p>';

    try {
        const response = await fetch(
            `${API}/products/my-products/`,
            { headers }
        );

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        myProducts = await response.json();

        displayProducts();
        updateStats();

    } catch (error) {
        productList.innerHTML =
            `<p class="empty-message">${error.message}</p>`;
    }
}

function updateStats() {
    document.getElementById("totalProducts").textContent =
        myProducts.length;

    const totalStock = myProducts.reduce(
        (total, product) => total + Number(product.stock),
        0
    );

    document.getElementById("totalStock").textContent =
        totalStock;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function displayProducts() {
    if (myProducts.length === 0) {
        productList.innerHTML =
            '<p class="empty-message">You have not added any products yet.</p>';
        return;
    }

    productList.innerHTML = myProducts.map(product => `
        <article class="product-card">
            ${product.image
                ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">`
                : `<div class="empty-message">No image available</div>`
            }

            <div class="product-info">
                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-description">
                    ${escapeHTML(product.description)}
                </p>

                <p class="product-price">
                    ₹${Number(product.price).toFixed(2)}
                </p>

                <p class="product-stock">
                    Stock: ${Number(product.stock)}
                </p>

                <div class="product-actions">
                    <button class="edit-btn"
                        onclick="editProduct(${Number(product.id)})">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteProduct(${Number(product.id)})">
                        Delete
                    </button>
                </div>
            </div>
        </article>
    `).join("");
}

productForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData();

    formData.append(
        "name",
        document.getElementById("productName").value.trim()
    );

    formData.append(
        "description",
        document.getElementById("productDescription").value.trim()
    );

    formData.append(
        "price",
        document.getElementById("productPrice").value
    );

    formData.append(
        "stock",
        document.getElementById("productStock").value
    );

    const image = document.getElementById("productImage").files[0];

    if (image) {
        formData.append("image", image);
    }

    const isEditing = editingProductId !== null;

    const url = isEditing
        ? `${API}/products/${editingProductId}/manage/`
        : `${API}/products/add/`;

    const method = isEditing ? "PATCH" : "POST";

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";
    formMessage.textContent = "";

    try {
        const response = await fetch(url, {
            method,
            headers,
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to save product."
            );
        }

        formMessage.textContent = data.message;
        formMessage.className = "message success";

        resetForm();
        await loadProducts();

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.className = "message error";

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent =
            editingProductId !== null ? "Update Product" : "Add Product";
    }
});

function editProduct(productId) {
    const product = myProducts.find(
        item => item.id === productId
    );

    if (!product) return;

    editingProductId = productId;

    document.getElementById("productName").value = product.name;
    document.getElementById("productDescription").value =
        product.description || "";
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productStock").value = product.stock;

    document.getElementById("productImage").value = "";
    document.getElementById("imageHelp").textContent =
        "Choose a new image only if you want to replace the current one.";

    document.getElementById("formHeading").textContent =
        "Edit Product";

    submitBtn.textContent = "Update Product";
    cancelEditBtn.classList.remove("hidden");

    document.querySelector(".product-section").scrollIntoView({
        behavior: "smooth"
    });
}

async function deleteProduct(productId) {
    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `${API}/products/${productId}/manage/`,
            {
                method: "DELETE",
                headers
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || data.detail || "Unable to delete product."
            );
        }

        alert(data.message);
        await loadProducts();

    } catch (error) {
        alert(error.message);
    }
}

function resetForm() {
    productForm.reset();

    editingProductId = null;

    document.getElementById("formHeading").textContent =
        "Add a New Product";

    document.getElementById("imageHelp").textContent =
        "Choose an image for your product.";

    submitBtn.textContent = "Add Product";
    cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetForm);

document.getElementById("refreshBtn").addEventListener(
    "click",
    loadProducts
);

document.getElementById("logoutBtn").addEventListener(
    "click",
    function() {
        localStorage.removeItem("authToken");
        localStorage.removeItem("username");
        localStorage.removeItem("email");
        localStorage.removeItem("accountType");

        window.location.href = "../pages/login.html";
    }
);

loadProducts();
