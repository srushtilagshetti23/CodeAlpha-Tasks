
const API = "http://localhost:5000/api";
const token = localStorage.getItem("authToken");

const profileMessage = document.getElementById("profileMessage");
const profilePosts = document.getElementById("profilePosts");
const editPanel = document.getElementById("editPanel");

const editImage = document.getElementById("editImage");
const editImagePreview = document.getElementById("editImagePreview");
const editImagePreviewContainer =
    document.getElementById("editImagePreviewContainer");

let currentUser = null;
let previewUrl = null;

if (!token) {
    window.location.href = "login.html";
}

function headers() {
    return {
        Authorization: `Bearer ${token}`
    };
}

function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function getJSON(url) {
    const response = await fetch(url, {
        headers: headers()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Load logged-in user's profile
async function loadProfile() {
    try {
        const data = await getJSON(`${API}/profile/me`);
        currentUser = data.user || data.profile || data;

        if (!currentUser.id) {
            throw new Error("User information was not returned.");
        }

        document.getElementById("profileUsername").textContent =
            currentUser.username || "SOCIO User";

        document.getElementById("profileEmail").textContent =
            currentUser.email || "";

        document.getElementById("profileBio").textContent =
            currentUser.bio || "No bio added yet.";

        document.getElementById("editUsername").value =
            currentUser.username || "";

        document.getElementById("editBio").value =
            currentUser.bio || "";

        if (currentUser.profile_image_url) {
            document.getElementById("profileImage").src =
                currentUser.profile_image_url;
        }

        profileMessage.textContent = "";

        await Promise.all([
            loadUserPosts(currentUser.id),
            loadFollowStats(currentUser.id)
        ]);

    } catch (error) {
        profileMessage.textContent = error.message;
    }
}

// Load user's posts
async function loadUserPosts(userId) {
    try {
        const data = await getJSON(`${API}/posts/user/${userId}`);
        const posts = Array.isArray(data)
            ? data
            : (data.posts || []);

        document.getElementById("postCount").textContent =
            posts.length;

        if (!posts.length) {
            profilePosts.innerHTML = `
                <div class="glass-card empty-state">
                    You haven't shared any posts yet.
                </div>
            `;
            return;
        }

        profilePosts.innerHTML = posts.map(post => `
            <article class="glass-card profile-post">
                <p>${safe(post.content)}</p>

                ${post.image_url ? `
                    <img
                        src="${safe(post.image_url)}"
                        alt="Post image"
                        loading="lazy"
                    >
                ` : ""}

                <div class="post-date">
                    ${safe(
                        post.created_at
                            ? new Date(post.created_at).toLocaleString()
                            : ""
                    )}
                </div>
            </article>
        `).join("");

    } catch (error) {
        profilePosts.innerHTML = `
            <div class="glass-card empty-state">
                ${safe(error.message)}
            </div>
        `;
    }
}

// Load follower and following counts
async function loadFollowStats(userId) {
    try {
        const [followersData, followingData] = await Promise.all([
            getJSON(`${API}/users/${userId}/followers`),
            getJSON(`${API}/users/${userId}/following`)
        ]);

        const followers = Array.isArray(followersData)
            ? followersData
            : (followersData.followers || []);

        const following = Array.isArray(followingData)
            ? followingData
            : (followingData.following || []);

        document.getElementById("followerCount").textContent =
            followersData.count ?? followers.length;

        document.getElementById("followingCount").textContent =
            followingData.count ?? following.length;

    } catch (error) {
        console.warn("Could not load follow counts:", error.message);
    }
}

// Open edit panel
document.getElementById("editProfileButton")
    .addEventListener("click", () => {
        editPanel.hidden = !editPanel.hidden;
    });

// Cancel editing
document.getElementById("cancelEdit")
    .addEventListener("click", () => {
        editPanel.hidden = true;
        document.getElementById("editMessage").textContent = "";

        editImage.value = "";
        editImagePreviewContainer.hidden = true;

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }
    });

// Preview selected profile picture
editImage.addEventListener("change", () => {
    const file = editImage.files[0];

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    if (!file) {
        editImagePreviewContainer.hidden = true;
        editImagePreview.removeAttribute("src");
        return;
    }

    if (!file.type.startsWith("image/")) {
        document.getElementById("editMessage").textContent =
            "Please select an image file.";

        editImage.value = "";
        editImagePreviewContainer.hidden = true;
        return;
    }

    previewUrl = URL.createObjectURL(file);
    editImagePreview.src = previewUrl;
    editImagePreviewContainer.hidden = false;

    document.getElementById("editMessage").textContent = "";
});

// Save profile
document.getElementById("editProfileForm")
    .addEventListener("submit", async event => {
        event.preventDefault();

        const username =
            document.getElementById("editUsername").value.trim();

        const bio =
            document.getElementById("editBio").value.trim();

        const file = editImage.files[0];
        const editMessage =
            document.getElementById("editMessage");

        const formData = new FormData();

        formData.append("username", username);
        formData.append("bio", bio);

        if (file) {
            formData.append("image", file);
        }

        const saveButton =
            document.querySelector("#editProfileForm button[type='submit']");

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {
            const response = await fetch(`${API}/profile/me`, {
                method: "PUT",
                headers: headers(),
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Could not update profile."
                );
            }

            editMessage.textContent =
                "Profile updated successfully!";

            editMessage.style.color = "#45C5D8";

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
                previewUrl = null;
            }

            editImage.value = "";
            editImagePreviewContainer.hidden = true;

            await loadProfile();
            editPanel.hidden = true;

        } catch (error) {
            editMessage.textContent = error.message;
            editMessage.style.color = "#E69BD5";
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    });

// Logout
document.getElementById("logoutButton")
    .addEventListener("click", () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });

window.addEventListener("beforeunload", () => {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
    }
});

loadProfile();
