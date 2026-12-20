
const AUTH_API = "http://127.0.0.1:5000/api/auth";

function displayMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message ${type}`;
}

async function sendAuthRequest(endpoint, formData) {
    const response = await fetch(`${AUTH_API}/${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed.");
    }

    return result;
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("loginMessage");
        const button = loginForm.querySelector("button[type='submit']");

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        button.disabled = true;
        button.textContent = "Signing in...";

        try {
            const result = await sendAuthRequest("login", {
                email: email,
                password: password
            });

            sessionStorage.setItem("user_id", result.user.user_id);
            sessionStorage.setItem("username", result.user.username);

            displayMessage(message, "Login successful.", "success");

            window.location.href = "dashboard.html";

        } catch (error) {
            displayMessage(message, error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Sign in";
        }
    });
}

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("registerMessage");
        const button = registerForm.querySelector("button[type='submit']");

        const username = document.getElementById("registerUsername").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;

        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            const result = await sendAuthRequest("register", {
                username: username,
                email: email,
                password: password
            });

            displayMessage(
                message,
                result.message || "Account created successfully.",
                "success"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);

        } catch (error) {
            displayMessage(message, error.message, "error");

        } finally {
            button.disabled = false;
            button.textContent = "Create account";
        }
    });
}
