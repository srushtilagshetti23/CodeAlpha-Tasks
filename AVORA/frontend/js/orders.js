const token = localStorage.getItem("authToken");
const accountType = localStorage.getItem("accountType");

if (!token || accountType !== "customer") {
    window.location.href = "../login.html";
}

document.getElementById("username").textContent =
    localStorage.getItem("username") || "";

document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    localStorage.removeItem("accountType");

    window.location.href = "../index.html";
});


const currentOrders = document.getElementById("current-orders");
const pastOrders = document.getElementById("past-orders");
const cancelledOrders = document.getElementById("cancelled-orders");
const ordersMessage = document.getElementById("orders-message");


async function loadOrders() {
    ordersMessage.textContent = "Loading your orders...";

    try {
        const response = await fetch("http://127.0.0.1:8000/api/orders/history/", {
            method: "GET",
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load orders.");
        }

        const orders = await response.json();

        currentOrders.innerHTML = "";
        pastOrders.innerHTML = "";
        cancelledOrders.innerHTML = "";

        ordersMessage.textContent = "";

        if (orders.length === 0) {
            ordersMessage.textContent = "You haven't placed any orders yet.";
        }

        orders.forEach(order => {
            const status = order.status.toLowerCase();

            if (status === "cancelled") {
                cancelledOrders.innerHTML += createOrderCard(order);
            } else if (status === "delivered") {
                pastOrders.innerHTML += createOrderCard(order);
            } else {
                currentOrders.innerHTML += createOrderCard(order);
            }
        });

        if (!currentOrders.innerHTML) {
            currentOrders.innerHTML =
                '<p class="empty-orders">No current orders.</p>';
        }

        if (!pastOrders.innerHTML) {
            pastOrders.innerHTML =
                '<p class="empty-orders">No past orders yet.</p>';
        }

        if (!cancelledOrders.innerHTML) {
            cancelledOrders.innerHTML =
                '<p class="empty-orders">No cancelled orders.</p>';
        }

    } catch (error) {
        ordersMessage.textContent = error.message;
    }
}


function createOrderCard(order) {
    const status = order.status.toLowerCase();

    const itemsHTML = order.items.map(item => `
        <p>
            ${escapeHTML(item.product)}
            × ${item.quantity}
            <br>
            ₹${Number(item.price).toFixed(2)} each
        </p>
    `).join("");

    const orderDate = new Date(order.created_at).toLocaleDateString("en-IN");

    let statusClass = "";

    if (status === "cancelled") {
        statusClass = "cancelled";
    } else if (status === "delivered") {
        statusClass = "delivered";
    }

    const cancelButton =
        status === "pending" || status === "processing"
        ? `<button class="cancel-order-btn"
             onclick="cancelOrder(${order.order_id})">
             Cancel Order
           </button>`
        : "";

    return `
        <div class="order-card">

            <h3>Order #${order.order_id}</h3>

            ${itemsHTML}

            <p><strong>Order Date:</strong> ${orderDate}</p>
            <p><strong>Payment:</strong> Cash on Delivery</p>

            <p class="order-total">
                Total: ₹${Number(order.total_amount).toFixed(2)}
            </p>

            <span class="order-status ${statusClass}">
                ${escapeHTML(order.status)}
            </span>

            ${cancelButton}

        </div>
    `;
}


function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


async function cancelOrder(orderId) {
    const confirmed = confirm("Are you sure you want to cancel this order?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:8000/api/orders/${orderId}/cancel/`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Token ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to cancel this order.");
        }

        alert("Order cancelled successfully!");
        loadOrders();

    } catch (error) {
        alert(error.message);
    }
}


loadOrders();