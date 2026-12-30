
// AVORA PRODUCT DETAILS AND REVIEWS

const BACKEND_URL = "http://127.0.0.1:8000";
const PRODUCT_API = `${BACKEND_URL}/api/products/`;
const CART_API = `${BACKEND_URL}/api/cart/`;

const productContainer = document.getElementById("product-details");
const cartMessage = document.getElementById("cart-message");
const reviewMessage = document.getElementById("review-message");
const reviewList = document.getElementById("review-list");

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

const REVIEWS_API = `${PRODUCT_API}${productId}/reviews/`;

let selectedProduct = null;
let selectedRating = 0;

function getAuthToken() {
    const keys = ["token", "authToken", "auth_token"];

    for (const key of keys) {
        const token =
            localStorage.getItem(key) ||
            sessionStorage.getItem(key);

        if (token) return token;
    }

    return null;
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

// LOAD PRODUCT

async function loadProductDetails() {
    if (!productContainer) {
        console.error("Product details container not found.");
        return;
    }

    if (!productId) {
        productContainer.innerHTML =
            "<p>Product not found.</p>";
        return;
    }

    try {
        const response = await fetch(PRODUCT_API);

        if (!response.ok) {
            throw new Error("Unable to load products.");
        }

        const data = await response.json();
        const products = Array.isArray(data)
            ? data
            : data.results || [];

        selectedProduct = products.find(
            product => String(product.id) === String(productId)
        );

        if (!selectedProduct) {
            productContainer.innerHTML =
                "<p>Product not found.</p>";
            return;
        }

        displayProduct(selectedProduct);
        await loadReviews();

    } catch (error) {
        console.error(error);
        productContainer.innerHTML =
            "<p>Unable to load product details.</p>";
    }
}

// DISPLAY PRODUCT

function displayProduct(product) {
    const imageURL = product.image
        ? (product.image.startsWith("http")
            ? product.image
            : BACKEND_URL + product.image)
        : "";

    const available =
        product.available && Number(product.stock) > 0;

    productContainer.innerHTML = `
        <div>
            <img
                src="${escapeHTML(imageURL)}"
                alt="${escapeHTML(product.name)}"
                class="details-image"
                id="details-image"
            >
        </div>

        <div class="details-info">

            <p class="details-label">THE AVORA COLLECTION</p>

            <h1>${escapeHTML(product.name)}</h1>

            <p class="details-description">
                ${escapeHTML(product.description ||
                    "Technology designed for everyday living.")}
            </p>

            <div class="details-price">
                ₹${Number(product.price).toLocaleString("en-IN")}
            </div>

            <p class="details-stock ${available ? "" : "out-of-stock"}">
                ${available
                    ? `${product.stock} items available`
                    : "Currently Out of Stock"}
            </p>

            <div class="quantity-section">
                <label for="quantity">Quantity</label>

                <input
                    type="number"
                    id="quantity"
                    min="1"
                    max="${Number(product.stock) || 1}"
                    value="1"
                    ${available ? "" : "disabled"}
                >
            </div>

            <button
                class="add-cart-btn"
                id="add-cart-btn"
                ${available ? "" : "disabled"}
            >
                ${available ? "Add to Cart" : "Out of Stock"}
            </button>

        </div>
    `;

    const image = document.getElementById("details-image");

    if (image) {
        if (!imageURL) image.style.display = "none";
        image.onerror = function () {
            this.style.display = "none";
        };
    }

    const cartButton = document.getElementById("add-cart-btn");

    if (cartButton && available) {
        cartButton.addEventListener("click", addToCart);
    }
}

// ADD TO CART

async function addToCart() {
    const token = getAuthToken();

    if (!token) {
        if (cartMessage) {
            cartMessage.textContent =
                "Please login before adding products to your cart.";
        }
        return;
    }

    const quantityInput = document.getElementById("quantity");
    const quantity = Number(quantityInput.value);

    if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > Number(selectedProduct.stock)
    ) {
        cartMessage.textContent = "Please enter a valid quantity.";
        return;
    }

    const button = document.getElementById("add-cart-btn");
    button.disabled = true;
    button.textContent = "Adding...";

    try {
        const response = await fetch(CART_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify({
                product_id: selectedProduct.id,
                quantity: quantity
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || data.error ||
                "Unable to add product to cart."
            );
        }

        cartMessage.textContent =
            "Product successfully added to your cart!";

        button.textContent = "Added to Cart";

    } catch (error) {
        console.error(error);
        cartMessage.textContent = error.message;
        button.textContent = "Add to Cart";

    } finally {
        button.disabled = false;
    }
}

// LOAD REVIEWS

async function loadReviews() {
    if (!reviewList) return;

    reviewList.innerHTML =
        "<p>Loading customer reviews...</p>";

    try {
        const response = await fetch(REVIEWS_API);

        if (!response.ok) {
            throw new Error("Unable to load reviews.");
        }

        const data = await response.json();

        displayRatingSummary(data);
        displayReviews(data.reviews || []);

    } catch (error) {
        console.error(error);
        reviewList.innerHTML =
            "<p>Unable to load customer reviews.</p>";
    }
}

// RATING SUMMARY

function displayRatingSummary(data) {
    const averageElement = document.getElementById("average-rating");
    const starsElement = document.getElementById("average-stars");
    const totalElement = document.getElementById("total-reviews");

    const average = Number(data.average_rating || 0);
    const total = Number(data.review_count || 0);

    if (averageElement) averageElement.textContent = average.toFixed(1);
    if (starsElement) starsElement.textContent =
        createStars(Math.round(average));

    if (totalElement) {
        totalElement.textContent =
            `${total} customer review${total === 1 ? "" : "s"}`;
    }

    const breakdown = data.rating_breakdown || {};

    for (let number = 1; number <= 5; number++) {
        const count = Number(breakdown[String(number)] || 0);
        const percentage = total > 0 ? (count / total) * 100 : 0;

        const countElement = document.getElementById(`count-${number}`);
        const barElement = document.getElementById(`bar-${number}`);

        if (countElement) countElement.textContent = count;
        if (barElement) barElement.style.width = `${percentage}%`;
    }
}

function createStars(rating) {
    let stars = "";

    for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? "★" : "☆";
    }

    return stars;
}

// DISPLAY REVIEWS

function displayReviews(reviews) {
    if (!reviewList) return;

    reviewList.innerHTML = "";

    if (reviews.length === 0) {
        reviewList.innerHTML = `
            <p class="no-reviews">
                No reviews yet. Be the first to review this product!
            </p>
        `;
        return;
    }

    reviews.forEach(review => {
        const card = document.createElement("div");
        card.className = "review-card";

        const header = document.createElement("div");
        header.className = "review-card-header";

        const username = document.createElement("span");
        username.className = "review-user";
        username.textContent = review.username || "Customer";

        const date = document.createElement("span");
        date.className = "review-date";

        const reviewDate = new Date(review.created_at);

        date.textContent = isNaN(reviewDate.getTime())
            ? ""
            : reviewDate.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

        header.append(username, date);

        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.textContent = createStars(Number(review.rating));

        const comment = document.createElement("p");
        comment.className = "review-comment";
        comment.textContent = review.comment;

        card.append(header, stars, comment);
        reviewList.appendChild(card);
    });
}

// STAR SELECTION

const starButtons = document.querySelectorAll("#star-selector button");

starButtons.forEach(button => {
    button.addEventListener("click", function () {
        selectedRating = Number(this.dataset.rating);
        updateStarSelection();
    });
});

function updateStarSelection() {
    starButtons.forEach(button => {
        const rating = Number(button.dataset.rating);
        button.classList.toggle("active", rating <= selectedRating);
    });

    const selectedRatingElement =
        document.getElementById("selected-rating");

    if (selectedRatingElement) {
        selectedRatingElement.textContent =
            selectedRating > 0
                ? `You selected ${selectedRating} out of 5 stars`
                : "Select your rating";
    }
}

// SUBMIT REVIEW

const reviewForm = document.getElementById("review-form");

if (reviewForm) {
    reviewForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (reviewMessage) reviewMessage.textContent = "";

        const token = getAuthToken();

        if (!token) {
            reviewMessage.textContent =
                "Please login before submitting a review.";
            return;
        }

        const comment =
            document.getElementById("review-comment").value.trim();

        if (selectedRating < 1 || selectedRating > 5) {
            reviewMessage.textContent =
                "Please select a star rating.";
            return;
        }

        if (!comment) {
            reviewMessage.textContent = "Please write your review.";
            return;
        }

        const submitButton =
            document.getElementById("submit-review");

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {
            const response = await fetch(REVIEWS_API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Token ${token}`
                },
                body: JSON.stringify({
                    rating: selectedRating,
                    comment: comment
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || data.message ||
                    "Unable to submit review."
                );
            }

            reviewMessage.textContent =
                "Your review has been submitted successfully!";

            reviewForm.reset();
            selectedRating = 0;
            updateStarSelection();

            await loadReviews();

        } catch (error) {
            console.error(error);
            reviewMessage.textContent = error.message;

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Review";
        }
    });
}

// START PAGE

loadProductDetails();
