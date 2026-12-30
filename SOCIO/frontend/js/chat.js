
const API = "http://localhost:5000/api";

const token = localStorage.getItem("authToken");

const conversationList = document.getElementById("conversationList");
const conversationSearch = document.getElementById("conversationSearch");
const emptyChat = document.getElementById("emptyChat");
const activeChat = document.getElementById("activeChat");
const chatUsername = document.getElementById("chatUsername");
const chatAvatar = document.getElementById("chatAvatar");
const messagesContainer = document.getElementById("messagesContainer");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatStatus = document.getElementById("chatStatus");
const logoutButton = document.getElementById("logoutButton");

let conversations = [];
let selectedUserId = null;
let currentUserId = null;
let refreshTimer = null;
let isSending = false;

if (!token) {
    window.location.href = "login.html";
}

// AUTHENTICATED API REQUEST
async function apiRequest(url, options = {}) {
    const response = await fetch(API + url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("authToken");
        window.location.href = "login.html";
        throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// GET CURRENT USER ID FROM TOKEN PAYLOAD
function getCurrentUserId() {
    try {
        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return Number(payload.id || payload.userId);
    } catch (error) {
        return null;
    }
}

// FORMAT MESSAGE TIME
function formatTime(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

// CREATE AVATAR TEXT
function avatarText(username) {
    return String(username || "U").charAt(0).toUpperCase();
}

// LOAD CONVERSATIONS
async function loadConversations() {
    try {
        const data = await apiRequest("/messages/conversations");

        conversations = data.conversations || [];

        renderConversations();

    } catch (error) {
        conversationList.textContent = error.message;
    }
}

// DISPLAY CONVERSATION LIST
function renderConversations() {
    conversationList.replaceChildren();

    const searchText = conversationSearch.value.trim().toLowerCase();

    const filtered = conversations.filter(user =>
        String(user.username).toLowerCase().includes(searchText)
    );

    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.className = "empty-list";
        empty.textContent = conversations.length
            ? "No matching conversations."
            : "No conversations yet. Start one from a user's profile or search result.";
        conversationList.appendChild(empty);
        return;
    }

    filtered.forEach(user => {
        const item = document.createElement("div");
        item.className = "conversation-item";

        if (Number(user.id) === Number(selectedUserId)) {
            item.classList.add("selected");
        }

        const avatar = document.createElement("div");
        avatar.className = "user-avatar";
        avatar.textContent = avatarText(user.username);

        const details = document.createElement("div");
        details.className = "conversation-details";

        const name = document.createElement("h4");
        name.textContent = user.username;

        const lastMessage = document.createElement("p");
        lastMessage.textContent = user.last_message || "";

        details.append(name, lastMessage);

        const meta = document.createElement("div");
        meta.className = "conversation-meta";

        const time = document.createElement("span");
        time.textContent = user.last_message_at
            ? formatTime(user.last_message_at)
            : "";

        meta.appendChild(time);

        if (Number(user.unread_count) > 0) {
            const unread = document.createElement("span");
            unread.className = "unread-count";
            unread.textContent = user.unread_count;
            meta.appendChild(unread);
        }

        item.append(avatar, details, meta);

        item.addEventListener("click", () => {
            openConversation(user.id);
        });

        conversationList.appendChild(item);
    });
}

// OPEN A CONVERSATION
async function openConversation(userId) {
    selectedUserId = Number(userId);

    emptyChat.hidden = true;
    activeChat.hidden = false;

    chatStatus.textContent = "Loading messages...";

    renderConversations();

    try {
        await loadConversation(true);
        chatStatus.textContent = "";

        if (refreshTimer) {
            clearInterval(refreshTimer);
        }

        refreshTimer = setInterval(() => {
            loadConversation(false);
        }, 4000);

    } catch (error) {
        chatStatus.textContent = error.message;
    }
}

// LOAD MESSAGES
async function loadConversation(scrollToBottom) {
    if (!selectedUserId) return;

    const data = await apiRequest(
        "/messages/" + selectedUserId
    );

    chatUsername.textContent = data.user.username;
    chatAvatar.textContent = avatarText(data.user.username);

    const oldScrollHeight = messagesContainer.scrollHeight;
    const oldScrollTop = messagesContainer.scrollTop;
    const wasNearBottom =
        oldScrollHeight - oldScrollTop - messagesContainer.clientHeight < 100;

    renderMessages(data.messages || []);

    if (scrollToBottom || wasNearBottom) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Refresh conversation list to update unread counts.
    await loadConversations();
}

// DISPLAY MESSAGES
function renderMessages(messages) {
    messagesContainer.replaceChildren();

    if (!messages.length) {
        const empty = document.createElement("p");
        empty.className = "empty-list";
        empty.textContent = "Say hello and start the conversation!";
        messagesContainer.appendChild(empty);
        return;
    }

    messages.forEach(message => {
        const isSent = Number(message.sender_id) === currentUserId;

        const row = document.createElement("div");
        row.className = "message-row " +
            (isSent ? "sent" : "received");

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";
        bubble.textContent = message.content;

        const time = document.createElement("span");
        time.className = "message-time";
        time.textContent = formatTime(message.created_at);

        row.append(bubble, time);
        messagesContainer.appendChild(row);
    });
}

// SEND MESSAGE
messageForm.addEventListener("submit", async event => {
    event.preventDefault();

    const content = messageInput.value.trim();

    if (!content || !selectedUserId || isSending) {
        return;
    }

    isSending = true;
    sendButton.disabled = true;
    chatStatus.textContent = "";

    try {
        await apiRequest(
            "/messages/" + selectedUserId,
            {
                method: "POST",
                body: JSON.stringify({ content })
            }
        );

        messageInput.value = "";

        await loadConversation(true);
        await loadConversations();

    } catch (error) {
        chatStatus.textContent = error.message;
    } finally {
        isSending = false;
        sendButton.disabled = false;
        messageInput.focus();
    }
});

// SEARCH CONVERSATIONS
conversationSearch.addEventListener("input", renderConversations);

// LOGOUT
logoutButton.addEventListener("click", () => {
    localStorage.removeItem("authToken");
    window.location.href = "login.html";
});

// START CHAT FROM URL
async function initializeChat() {
    currentUserId = getCurrentUserId();

    if (!currentUserId) {
        chatStatus.textContent = "Unable to identify your account. Please log in again.";
        return;
    }

    await loadConversations();

    const params = new URLSearchParams(window.location.search);
    const userId = Number(params.get("userId"));

    if (userId > 0 && userId !== currentUserId) {
        openConversation(userId);
    }
}

initializeChat();

// CLEAN UP REFRESH TIMER WHEN LEAVING
window.addEventListener("beforeunload", () => {
    if (refreshTimer) {
        clearInterval(refreshTimer);
    }
});
