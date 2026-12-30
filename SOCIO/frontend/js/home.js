const API = "http://localhost:5000/api";
const token = localStorage.getItem("authToken");

const postsContainer = document.getElementById("postsContainer");
const feedMessage = document.getElementById("feedMessage");

let likedPostIds = new Set();

async function loadMyLikes() {
    try {
        const response = await fetch(`${API}/likes/me`, {
            headers: authHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load your likes.");
        }

        likedPostIds = new Set(
            (data.likedPostIds || []).map(Number)
        );

    } catch (error) {
        console.error("Could not restore liked posts:", error);
        likedPostIds = new Set();
    }
}

if (!token) {
    window.location.href = "login.html";
}

function authHeaders(json = false) {
    const headers = { Authorization: `Bearer ${token}` };

    if (json) {
        headers["Content-Type"] = "application/json";
    }

    return headers;
}

async function readJSON(response) {
    const text = await response.text();

    try {
        return text ? JSON.parse(text) : {};
    } catch {
        throw new Error(
            `The server returned an invalid response (HTTP ${response.status}). Check the backend route.`
        );
    }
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

function getPosts(data) {
    if (Array.isArray(data)) return data;
    return data.posts || data.data || [];
}

function formatDate(date) {
    if (!date) return "";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
        ? ""
        : parsed.toLocaleString();
}


/* =========================
   POSTS FEED
========================= */

async function loadPosts() {
    feedMessage.textContent = "Loading posts...";
    postsContainer.innerHTML = "";

    try {
        const response = await fetch(`${API}/posts`, {
            headers: authHeaders()
        });

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Could not load posts.");
        }

        const posts = getPosts(data);

        await loadMyLikes();

        if (!posts.length) {
            feedMessage.textContent = "";

            postsContainer.innerHTML = `
                <div class="glass-card empty-state">
                    <h3>No posts yet ✦</h3>
                    <p>Be the first to share something with the SOCIO community.</p>
                    <a class="gradient-link" href="create-post.html">
                        Create a post
                    </a>
                </div>
            `;

            return;
        }

        feedMessage.textContent = "";

        posts.forEach(post => renderPost(post));

    } catch (error) {
        feedMessage.textContent = error.message;
    }
}


function renderPost(post) {
    const postId = post.id;

    const username =
        post.username ||
        post.author_username ||
        post.user?.username ||
        `User ${post.user_id || ""}`;

    const content = post.content || "";
    const imageUrl = post.image_url || "";
    const date = formatDate(post.created_at);

    const card = document.createElement("article");

    card.className = "glass-card post-card";
    card.dataset.postId = postId;

    card.innerHTML = `
        <div class="post-header">
            <div class="avatar">
                ${escapeHTML(username.charAt(0).toUpperCase())}
            </div>

            <div>
                <div class="post-author">${escapeHTML(username)}</div>
                <div class="post-date">${escapeHTML(date)}</div>
            </div>
        </div>

        <p class="post-content">${escapeHTML(content)}</p>

        ${
            imageUrl
                ? `<img class="post-image"
                    src="${escapeHTML(imageUrl)}"
                    alt="Post image"
                    loading="lazy">`
                : ""
        }

        <div class="post-actions">
            <button
                class="action-button like-button ${likedPostIds.has(Number(postId)) ? "liked" : ""}"
                type="button">
                ${likedPostIds.has(Number(postId)) ? "♥ Liked" : "♡ Like"}
            </button>

            <button class="action-button comments-toggle" type="button">
                Comments
            </button>
        </div>

        <div class="comments-area" hidden>
            <div class="comments-list"></div>

            <form class="comment-form">
                <input type="text"
                    maxlength="1000"
                    placeholder="Write a comment..."
                    required>

                <button type="submit">Send</button>
            </form>
        </div>
    `;

    const likeButton = card.querySelector(".like-button");
    const commentsToggle = card.querySelector(".comments-toggle");
    const commentsArea = card.querySelector(".comments-area");
    const commentsList = card.querySelector(".comments-list");
    const commentForm = card.querySelector(".comment-form");


    // LIKE / UNLIKE POST
    likeButton.addEventListener("click", async () => {
        const alreadyLiked = likedPostIds.has(Number(postId));

        likeButton.disabled = true;

        try {
            const response = await fetch(
                `${API}/posts/${postId}/likes`,
                {
                    method: alreadyLiked ? "DELETE" : "POST",
                    headers: authHeaders()
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update like.");
            }

            if (alreadyLiked) {
                likedPostIds.delete(Number(postId));
                likeButton.textContent = "♡ Like";
                likeButton.classList.remove("liked");
            } else {
                likedPostIds.add(Number(postId));
                likeButton.textContent = "♥ Liked";
                likeButton.classList.add("liked");
            }

        } catch (error) {
            alert(error.message);

        } finally {
            likeButton.disabled = false;
        }
    });


    // SHOW / HIDE COMMENTS
    commentsToggle.addEventListener("click", async () => {
        commentsArea.hidden = !commentsArea.hidden;

        if (!commentsArea.hidden) {
            await loadComments(postId, commentsList);
        }
    });


    // ADD COMMENT
    commentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const input = commentForm.querySelector("input");
        const commentContent = input.value.trim();

        if (!commentContent) return;

        try {
            const response = await fetch(
                `${API}/posts/${postId}/comments`,
                {
                    method: "POST",
                    headers: authHeaders(true),
                    body: JSON.stringify({
                        content: commentContent
                    })
                }
            );

            const data = await readJSON(response);

            if (!response.ok) {
                throw new Error(data.message || "Could not add comment.");
            }

            input.value = "";
            await loadComments(postId, commentsList);

        } catch (error) {
            alert(error.message);
        }
    });

    postsContainer.appendChild(card);
}


// LOAD COMMENTS
async function loadComments(postId, container) {
    container.innerHTML = `
        <p class="comment-item">Loading comments...</p>
    `;

    try {
        const response = await fetch(
            `${API}/posts/${postId}/comments`,
            {
                headers: authHeaders()
            }
        );

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Could not load comments.");
        }

        const comments = Array.isArray(data)
            ? data
            : (data.comments || []);

        if (!comments.length) {
            container.innerHTML = `
                <p class="comment-item">
                    No comments yet. Start the conversation!
                </p>
            `;

            return;
        }

        container.innerHTML = comments.map(comment => {
            const name =
                comment.username ||
                comment.user?.username ||
                `User ${comment.user_id || ""}`;

            return `
                <p class="comment-item">
                    <strong>${escapeHTML(name)}:</strong>
                    ${escapeHTML(comment.content)}
                </p>
            `;
        }).join("");

    } catch (error) {
        container.innerHTML = `
            <p class="comment-item">${escapeHTML(error.message)}</p>
        `;
    }
}


/* =========================
   STORIES
========================= */

const storyModal = document.getElementById("storyModal");
const storyForm = document.getElementById("storyForm");
const storyMedia = document.getElementById("storyMedia");
const storyPreview = document.getElementById("storyPreview");
const storyList = document.getElementById("storyList");


function openStoryModal() {
    storyModal.classList.add("active");
}


function closeStoryModal() {
    storyModal.classList.remove("active");
    storyForm.reset();
    storyPreview.innerHTML = "";
}


document.getElementById("openStoryButton")
    .addEventListener("click", openStoryModal);

document.getElementById("addStoryButton")
    .addEventListener("click", openStoryModal);

document.getElementById("closeStoryModal")
    .addEventListener("click", closeStoryModal);


storyModal.addEventListener("click", event => {
    if (event.target === storyModal) {
        closeStoryModal();
    }
});


storyMedia.addEventListener("change", () => {
    const file = storyMedia.files[0];

    storyPreview.innerHTML = "";

    if (!file) return;

    const previewURL = URL.createObjectURL(file);

    if (file.type.startsWith("image/")) {
        storyPreview.innerHTML = `
            <img src="${previewURL}" alt="Story preview">
        `;

    } else if (file.type.startsWith("video/")) {
        storyPreview.innerHTML = `
            <video src="${previewURL}" controls></video>
        `;

    } else {
        alert("Please choose an image or video.");
        storyMedia.value = "";
    }
});


// UPLOAD STORY
storyForm.addEventListener("submit", async event => {
    event.preventDefault();

    const file = storyMedia.files[0];

    if (!file) {
        alert("Please select an image or video.");
        return;
    }

    const formData = new FormData();

    formData.append("media", file);
    formData.append(
        "caption",
        document.getElementById("storyCaption").value.trim()
    );

    const submitButton = storyForm.querySelector("button[type='submit']");

    submitButton.disabled = true;
    submitButton.textContent = "Uploading...";

    try {
        const response = await fetch(`${API}/stories`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Story upload failed.");
        }

        alert("Your story was shared!");

        closeStoryModal();
        await loadStories();

    } catch (error) {
        alert(error.message);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Share Story";
    }
});


// LOAD STORIES
async function loadStories() {
    try {
        const response = await fetch(`${API}/stories`, {
            headers: authHeaders()
        });

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Could not load stories.");
        }

        const stories = Array.isArray(data)
            ? data
            : (data.stories || []);

        storyList.innerHTML = `
            <button class="story-item" id="addStoryButton" type="button">
                <div class="story-circle add-story">＋</div>
                <span class="muted">Your story</span>
            </button>
        `;

        document.getElementById("addStoryButton")
            .addEventListener("click", openStoryModal);

        stories.forEach(story => {
            const username =
                story.username ||
                story.user?.username ||
                "User";

            const rawMediaURL =
                story.media_url ||
                story.mediaUrl ||
                story.image_url ||
                story.video_url;

            const mediaURL = rawMediaURL?.startsWith("/")
                ? `http://localhost:5000${rawMediaURL}`
                : rawMediaURL;

            if (!mediaURL) return;

            const item = document.createElement("button");

            item.className = "story-item";
            item.type = "button";

            const media = story.media_type?.startsWith("video")
                || /\.(mp4|webm|ogg)(\?|$)/i.test(mediaURL)
                ? `<video src="${escapeHTML(mediaURL)}" muted></video>`
                : `<img src="${escapeHTML(mediaURL)}" alt="Story">`;

            item.innerHTML = `
                <div class="story-circle">${media}</div>
                <span>${escapeHTML(username)}</span>
            `;

            item.addEventListener("click", () => {
                openStoryViewer(story, mediaURL, username);
            });

            storyList.appendChild(item);
        });

    } catch (error) {
        console.error("Stories:", error.message);
    }
}


// STORY VIEWER
function openStoryViewer(story, mediaURL, username) {
    const viewer = document.getElementById("storyViewer");
    const viewerMedia = document.getElementById("storyViewerMedia");

    const isVideo =
        story.media_type?.startsWith("video") ||
        /\.(mp4|webm|ogg)(\?|$)/i.test(mediaURL);

    viewerMedia.innerHTML = isVideo
        ? `<video src="${escapeHTML(mediaURL)}" controls autoplay></video>`
        : `<img src="${escapeHTML(mediaURL)}" alt="Story">`;

    document.getElementById("storyViewerCaption").textContent =
        `${username}${story.caption ? ": " + story.caption : ""}`;

    viewer.classList.add("active");
}


document.getElementById("closeStoryViewer")
    .addEventListener("click", () => {
        const viewer = document.getElementById("storyViewer");

        viewer.classList.remove("active");

        document.getElementById("storyViewerMedia").innerHTML = "";
    });


/* =========================
   USER SEARCH
========================= */

const searchInput = document.getElementById("userSearchInput");
const searchResults = document.getElementById("searchResults");

const discoverButton = document.querySelector(
    'a[href="#userSearchInput"]'
);


if (discoverButton) {
    discoverButton.addEventListener("click", () => {
        searchInput.focus();

        searchInput.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}


let searchTimer;

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);

    const query = searchInput.value.trim();

    if (query.length < 1) {
        searchResults.innerHTML = "";
        searchResults.classList.remove("show");

        return;
    }

    searchTimer = setTimeout(() => {
        searchUsers(query);
    }, 350);
});


// SEARCH USERS
async function searchUsers(query) {
    searchResults.innerHTML = `
        <div class="search-result">Searching...</div>
    `;

    searchResults.classList.add("show");

    try {
        const response = await fetch(
            `${API}/users/search?q=${encodeURIComponent(query)}`,
            {
                headers: authHeaders()
            }
        );

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Search failed.");
        }

        const users = Array.isArray(data)
            ? data
            : (data.users || []);

        if (!users.length) {
            searchResults.innerHTML = `
                <div class="search-result">No users found.</div>
            `;

            return;
        }

        searchResults.innerHTML = "";

        users.forEach(user => {
            const result = document.createElement("div");

            result.className = "search-result";

            const name = user.username || "User";

            result.innerHTML = `
                <strong>${escapeHTML(name)}</strong>

                <div class="search-actions">
                    <button type="button" class="connect-button">
                        Connect
                    </button>

                    <button type="button" class="message-button">
                        Message
                    </button>
                </div>
            `;

            // CONNECT BUTTON
            result.querySelector(".connect-button")
                .addEventListener("click", () => {
                    sendConnectionRequest(user.id, result);
                });

            // MESSAGE BUTTON
            result.querySelector(".message-button")
                .addEventListener("click", () => {
                    window.location.href =
                        `chat.html?userId=${encodeURIComponent(user.id)}`;
                });

            searchResults.appendChild(result);
        });

    } catch (error) {
        searchResults.innerHTML = `
            <div class="search-result">
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}


// SEND CONNECTION REQUEST
async function sendConnectionRequest(userId, result) {
    const button = result.querySelector(".connect-button");

    button.disabled = true;
    button.textContent = "Sending...";

    try {
        const response = await fetch(
            `${API}/users/${userId}/request`,
            {
                method: "POST",
                headers: authHeaders()
            }
        );

        const data = await readJSON(response);

        if (!response.ok) {
            throw new Error(data.message || "Request failed.");
        }

        button.textContent = "Requested";

    } catch (error) {
        button.disabled = false;
        button.textContent = "Connect";

        alert(error.message);
    }
}


document.addEventListener("click", event => {
    if (!event.target.closest(".user-search")) {
        searchResults.classList.remove("show");
    }
});


/* =========================
   GENERAL BUTTONS
========================= */

document.getElementById("refreshButton")
    .addEventListener("click", () => {
        loadPosts();
        loadStories();
    });


document.getElementById("logoutButton")
    .addEventListener("click", () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");

        window.location.href = "login.html";
    });


/* =========================
   INITIAL LOAD
========================= */

loadPosts();
loadStories();