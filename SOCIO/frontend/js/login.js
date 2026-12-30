
const API_URL = "http://localhost:5000/api/auth/login";

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

// Show / hide password
togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";
    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

// Login using username and password
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    if (!username || !password) {
        loginMessage.textContent = "Please enter your username and password.";
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    loginMessage.textContent = "";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Invalid username or password.");
        }

        if (!data.token) {
            throw new Error("Authentication token was not received.");
        }

        // Save authentication token
        localStorage.setItem("authToken", data.token);

        // Save user details if returned by backend
        if (data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
        }

        loginMessage.textContent = "Login successful!";

        window.location.href = "home.html";

    } catch (error) {
        loginMessage.textContent =
            error.message || "Unable to connect to the server.";

    } finally {
        loginButton.disabled = false;
        loginButton.innerHTML = 'Login <span>→</span>';
    }
});
