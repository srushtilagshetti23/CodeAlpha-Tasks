
const API_URL = "http://127.0.0.1:8000";
const CART_API = API_URL + "/api/cart/";
const ORDER_API = API_URL + "/api/orders/place/";

const token = localStorage.getItem("authToken");
const accountType = localStorage.getItem("accountType");

if (!token || accountType !== "customer") {
    window.location.href = "../login.html";
}

const checkoutItems = document.getElementById("checkout-items");
const totalElement = document.getElementById("checkout-total");
const checkoutForm = document.getElementById("checkout-form");
const placeOrderButton = document.getElementById("place-order-btn");

let cartData = [];
let cartTotal = 0;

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

async function loadCheckoutCart() {
    placeOrderButton.disabled = true;

    try {
        const response = await fetch(CART_API, {
            headers: {
                "Authorization": "Token " + token
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load cart.");
        }

        cartData = await response.json();

        displayCheckoutItems();

    } catch (error) {
        console.error(error);
        checkoutItems.innerHTML =
            "<p>Unable to load your cart. Please try again.</p>";
    }
}

function displayCheckoutItems() {
    if (!cartData.length) {
        checkoutItems.innerHTML = "<p>Your cart is empty.</p>";
        totalElement.textContent = "₹0.00";
        placeOrderButton.disabled = true;
        return;
    }

    cartTotal = 0;

    checkoutItems.innerHTML = cartData.map(item => {
        const price = Number(item.price);
        const quantity = Number(item.quantity);
        const itemTotal = price * quantity;

        cartTotal += itemTotal;

        return `
            <div class="checkout-item">
                <div>
                    <strong>${escapeHTML(item.product)}</strong>
                    <p>Quantity: ${quantity}</p>
                </div>

                <strong>${formatPrice(itemTotal)}</strong>
            </div>
        `;
    }).join("");

    totalElement.textContent = formatPrice(cartTotal);
    placeOrderButton.disabled = false;
}

checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!cartData.length) {
        alert("Your cart is empty.");
        return;
    }

    const fullName = document.getElementById("full-name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();

    if (!/^[0-9]{10,15}$/.test(phone)) {
        alert("Please enter a valid phone number.");
        return;
    }

    const orderDetails = {
        full_name: fullName,
        phone: phone,
        address: address,
        payment_method: "COD"
    };

    placeOrderButton.disabled = true;
    placeOrderButton.textContent = "Placing Order...";

    try {
        const response = await fetch(ORDER_API, {
            method: "POST",
            headers: {
                "Authorization": "Token " + token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderDetails)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to place order.");
        }

        alert(
            "Order placed successfully!\n" +
            "Order ID: " + data.order_id +
            "\nPayment: Cash on Delivery"
        );

        window.location.href = "orders.html";

    } catch (error) {
        alert(error.message);

        placeOrderButton.disabled = false;
        placeOrderButton.textContent = "Place Order";
    }
});

loadCheckoutCart();
