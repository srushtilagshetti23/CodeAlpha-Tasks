
const API_URL = "http://127.0.0.1:8000";
const CART_API = API_URL + "/api/cart/";

const token = localStorage.getItem("authToken");
const accountType = localStorage.getItem("accountType");

if (!token || accountType !== "customer") {
    window.location.href = "../login.html";
}

const cartItems = document.getElementById("cart-items");
const subtotalElement = document.getElementById("cart-subtotal");
const totalElement = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-btn");

document.getElementById("customer-name").textContent =
    localStorage.getItem("username") || "";

document.getElementById("logout-btn").addEventListener("click", function(event) {
    event.preventDefault();

    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("accountType");

    window.location.href = "../index.html";
});

function formatPrice(price) {
    return "₹" + Number(price).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

async function loadCart() {
    cartItems.innerHTML = "<p>Loading your cart...</p>";

    try {
        const response = await fetch(CART_API, {
            headers: {
                "Authorization": "Token " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load cart.");
        }

        const data = await response.json();
        displayCart(data);

    } catch (error) {
        console.error(error);
        cartItems.innerHTML =
            "<p>Unable to load your cart. Please try again.</p>";
    }
}

function displayCart(items) {
    if (!items || items.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty</h2>
                <p>Explore our collection and add something you love.</p>
            </div>
        `;

        subtotalElement.textContent = "₹0.00";
        totalElement.textContent = "₹0.00";
        checkoutButton.disabled = true;
        return;
    }

    let subtotal = 0;

    cartItems.innerHTML = items.map(item => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const itemTotal = price * quantity;

        subtotal += itemTotal;

        return `
            <div class="cart-item">

                <div>
                    <h3>${escapeHTML(item.product)}</h3>
                    <p>Price: ${formatPrice(price)}</p>
                    <p>Quantity: ${quantity}</p>
                    <p class="cart-item-price">
                        Total: ${formatPrice(itemTotal)}
                    </p>
                </div>

                <button
                    class="remove-cart-btn"
                    data-id="${Number(item.id)}">
                    Remove
                </button>

            </div>
        `;
    }).join("");

    subtotalElement.textContent = formatPrice(subtotal);
    totalElement.textContent = formatPrice(subtotal);
    checkoutButton.disabled = false;
}

cartItems.addEventListener("click", async function(event) {
    const button = event.target.closest(".remove-cart-btn");

    if (!button) return;

    const itemId = Number(button.dataset.id);

    if (!confirm("Remove this product from your cart?")) return;

    try {
        const response = await fetch(CART_API, {
            method: "DELETE",
            headers: {
                "Authorization": "Token " + token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: itemId })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to remove product.");
        }

        await loadCart();

    } catch (error) {
        alert(error.message);
    }
});

checkoutButton.addEventListener("click", function() {
    window.location.href = "checkout.html";
});

loadCart();
