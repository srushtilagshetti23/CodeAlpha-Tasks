
const API_URL = "http://127.0.0.1:8000/api/accounts/";

// REGISTRATION

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("regUsername").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const accountType = document.getElementById("accountType").value;
        const message = document.getElementById("message");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "red";
            return;
        }

        if (!accountType) {
            message.textContent = "Please select an account type.";
            message.style.color = "red";
            return;
        }

        message.textContent = "Creating your account...";
        message.style.color = "#174B37";

        try {
            const response = await fetch(API_URL + "register/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password,
                    account_type: accountType
                })
            });

            const data = await response.json();

            if (response.ok) {
                message.textContent =
                    "Registration successful! Redirecting to login...";
                message.style.color = "green";

                registerForm.reset();

                setTimeout(function () {
                    window.location.href = "login.html";
                }, 1500);

            } else {
                const errors = Object.values(data).flat().join(" ");
                message.textContent = errors || "Registration failed.";
                message.style.color = "red";
            }

        } catch (error) {
            console.error(error);
            message.textContent =
                "Unable to connect to server. Please try again.";
            message.style.color = "red";
        }
    });
}


// LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("message");

        message.textContent = "Logging in...";
        message.style.color = "#174B37";

        try {
            const response = await fetch(API_URL + "login/", {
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

            if (response.ok && data.token) {
                localStorage.setItem("authToken", data.token);
                localStorage.setItem("username", data.username);
                localStorage.setItem("email", data.email);
                localStorage.setItem("accountType", data.account_type);

                message.textContent = "Login successful!";
                message.style.color = "green";

                setTimeout(function () {
                    if (data.account_type === "business") {
                        window.location.href = "../pages/business.html";
                    } else {
                        window.location.href = "../pages/customer.html";
                    }
                }, 1000);

            } else {
                message.textContent = data.error ||
                    "Invalid username or password.";
                message.style.color = "red";
            }

        } catch (error) {
            console.error(error);
            message.textContent =
                "Unable to connect to server. Please try again.";
            message.style.color = "red";
        }
    });
}
