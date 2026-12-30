
const API = "http://127.0.0.1:8000/api/orders/";
const token = localStorage.getItem("authToken");

const ordersList = document.getElementById("ordersList");
const message = document.getElementById("message");

// Check business login
if (!token || localStorage.getItem("accountType") !== "business") {
    window.location.href = "../pages/login.html";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load business orders
async function loadOrders() {
    ordersList.innerHTML = '<p class="loading">Loading orders...</p>';
    message.textContent = "";

    try {
        const response = await fetch(API + "business/", {
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        const orders = await response.json();

        if (!response.ok) {
            throw new Error(orders.error || "Could not load orders.");
        }

        document.getElementById("totalOrders").textContent = orders.length;

        document.getElementById("pendingOrders").textContent =
            orders.filter(order => order.status === "Pending").length;

        document.getElementById("deliveredOrders").textContent =
            orders.filter(order => order.status === "Delivered").length;

        if (orders.length === 0) {
            ordersList.innerHTML =
                '<p class="empty">No orders received yet.</p>';
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <article class="order-card">

                <div class="order-top">
                    <div>
                        <h3>Order #${escapeHTML(order.order_id)}</h3>
                        <p class="order-date">
                            ${escapeHTML(new Date(order.created_at).toLocaleString())}
                        </p>
                    </div>
                    <span class="status">${escapeHTML(order.status)}</span>
                </div>

                <div class="order-details">
                    <div class="detail">
                        <p>Customer</p>
                        <strong>${escapeHTML(order.customer)}</strong>
                    </div>

                    <div class="detail">
                        <p>Phone</p>
                        <strong>${escapeHTML(order.phone)}</strong>
                    </div>

                    <div class="detail">
                        <p>Delivery Address</p>
                        <strong>${escapeHTML(order.address)}</strong>
                    </div>

                    <div class="detail">
                        <p>Payment Method</p>
                        <strong>${escapeHTML(order.payment_method)}</strong>
                    </div>
                </div>

                <div class="product-list">
                    <h4>Your Products in this Order</h4>

                    ${order.items.map(item => `
                        <div class="product-item">
                            <span>
                                ${escapeHTML(item.product)}
                                × ${escapeHTML(item.quantity)}
                            </span>
                            <strong>₹${escapeHTML(item.subtotal)}</strong>
                        </div>
                    `).join("")}
                </div>

                <div class="order-bottom">
                    <div class="order-total">
                        Your Products: ₹${escapeHTML(
                            order.items.reduce(
                                (sum, item) => sum + Number(item.subtotal), 0
                            ).toFixed(2)
                        )}
                    </div>

                    <div class="status-control">
                        <select id="status-${order.order_id}"
                            ${["Cancelled", "Delivered"].includes(order.status) ? "disabled" : ""}>
                            ${["Pending", "Processing", "Shipped", "Delivered"]
                                .map(status => `
                                    <option value="${status}"
                                        ${order.status === status ? "selected" : ""}>
                                        ${status}
                                    </option>
                                `).join("")}
                        </select>

                        <button class="update-btn"
                            onclick="updateStatus(${Number(order.order_id)})"
                            ${["Cancelled", "Delivered"].includes(order.status) ? "disabled" : ""}>
                            Update Status
                        </button>
                    </div>
                </div>

            </article>
        `).join("");

    } catch (error) {
        ordersList.innerHTML =
            `<p class="empty">${escapeHTML(error.message)}</p>`;
    }
}

// Update order status
async function updateStatus(orderId) {
    const select = document.getElementById(`status-${orderId}`);
    const newStatus = select.value;

    message.textContent = "";

    try {
        const response = await fetch(
            `${API}business/${orderId}/status/`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Token ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Status update failed.");
        }

        await loadOrders();
        message.textContent = result.message;

    } catch (error) {
        message.textContent = error.message;
    }
}

// Refresh
document.getElementById("refreshBtn")
    .addEventListener("click", loadOrders);

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("accountType");

    window.location.href = "../pages/login.html";
});

loadOrders();
