
const API_URL = "http://127.0.0.1:5000/api/auth";


// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const userData = {
            username: document.getElementById("username").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();

            message.textContent = result.message;
            message.style.color = response.ok ? "green" : "red";

            if (response.ok) {
                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);
            }

        } catch (error) {
            message.textContent = "Cannot connect to server.";
            message.style.color = "red";
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const loginData = {
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            });

            const result = await response.json();

            message.textContent = result.message;
            message.style.color = response.ok ? "green" : "red";

            if (response.ok) {
                sessionStorage.setItem("user_id", result.user.user_id);
                sessionStorage.setItem("username", result.user.username);

                window.location.href = "dashboard.html";
            }

        } catch (error) {
            message.textContent = "Cannot connect to server.";
            message.style.color = "red";
        }
    });
}


// LOGOUT
function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}
