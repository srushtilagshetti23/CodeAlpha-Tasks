
const API = "http://localhost:5000/api";
const token = localStorage.getItem("authToken");

const createPostForm = document.getElementById("createPostForm");
const postContent = document.getElementById("postContent");
const postImage = document.getElementById("postImage");

const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imagePreview = document.getElementById("imagePreview");

const createPostMessage = document.getElementById("createPostMessage");
const publishButton = document.getElementById("publishButton");
const logoutButton = document.getElementById("logoutButton");

let previewURL = null;

// CHECK LOGIN
if (!token) {
    window.location.href = "login.html";
}

// IMAGE PREVIEW
postImage.addEventListener("change", function () {
    const file = postImage.files[0];

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    if (!file) {
        imagePreviewContainer.hidden = true;
        imagePreview.src = "";
        return;
    }

    if (!file.type.startsWith("image/")) {
        postImage.value = "";
        imagePreviewContainer.hidden = true;
        createPostMessage.textContent = "Please select a valid image.";
        return;
    }

    previewURL = URL.createObjectURL(file);

    imagePreview.src = previewURL;
    imagePreviewContainer.hidden = false;
    createPostMessage.textContent = "";
});

// CREATE POST
createPostForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const content = postContent.value.trim();
    const file = postImage.files[0];

    if (!content && !file) {
        createPostMessage.textContent =
            "Please add a caption or choose an image.";
        return;
    }

    const formData = new FormData();

    formData.append("content", content);

    if (file) {
        formData.append("image", file);
    }

    try {
        publishButton.disabled = true;
        publishButton.textContent = "Publishing...";

        createPostMessage.textContent = "";

        const response = await fetch(API + "/posts", {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + token
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to publish post.");
        }

        createPostMessage.textContent =
            "Post published successfully!";

        createPostForm.reset();

        imagePreviewContainer.hidden = true;
        imagePreview.src = "";

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        setTimeout(function () {
            window.location.href = "home.html";
        }, 1000);

    } catch (error) {
        createPostMessage.textContent = error.message;
    } finally {
        publishButton.disabled = false;
        publishButton.innerHTML = 'Publish Post <span>→</span>';
    }
});

// LOGOUT
if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        localStorage.removeItem("authToken");
        localStorage.removeItem("accountType");

        window.location.href = "login.html";
    });
}

// CLEAN UP IMAGE PREVIEW
window.addEventListener("beforeunload", function () {
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }
});
