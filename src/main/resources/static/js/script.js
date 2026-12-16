
const API_BASE_URL = "/api";


// ========================================
// DISPLAY SUCCESS AND ERROR MESSAGES
// ========================================

function showMessage(elementId, message, isSuccess = false) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;

    element.className = isSuccess
        ? "message success-message"
        : "message error-message";
}


// ========================================
// READ SERVER RESPONSE SAFELY
// ========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}


// ========================================
// LOGIN
// ========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            const response = await fetch(`${API_BASE_URL}/auth/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || "Invalid email or password"
                );
            }

            // ACTUAL BACKEND AUTH RESPONSE
            const token = data?.token;
            const user = data?.user;

            if (!token || !user || !user.role) {
                throw new Error("Invalid login response from server");
            }

            // STORE USER INFORMATION
            localStorage.setItem("jwtToken", token);
            localStorage.setItem(
                "tokenType",
                data.tokenType || "Bearer"
            );

            localStorage.setItem("userId", user.id);
            localStorage.setItem("userName", user.name);
            localStorage.setItem("userEmail", user.email);
            localStorage.setItem("userRole", user.role);

            showMessage(
                "loginMessage",
                "Login successful!",
                true
            );

            // ROLE-BASED REDIRECTION
            if (user.role === "ADMIN") {

                window.location.href = "/admin/dashboard";

            } else if (user.role === "EMPLOYEE") {

                window.location.href = "/employee/dashboard";

            } else if (user.role === "TECHNICIAN") {

                window.location.href = "/technician/dashboard";

            } else {

                throw new Error("Unknown user role");

            }

        } catch (error) {

            showMessage("loginMessage", error.message);

        }

    });

}


// ========================================
// REGISTRATION
// ========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email =
            document.getElementById("registerEmail").value.trim();

        const password =
            document.getElementById("registerPassword").value;

        try {

            const response = await fetch(`${API_BASE_URL}/auth/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            });

            const data = await readResponse(response);

            if (!response.ok) {
                throw new Error(
                    data?.message || "Registration failed"
                );
            }

            showMessage(
                "registerMessage",
                "Registration successful! Please log in.",
                true
            );

            registerForm.reset();

            setTimeout(function () {
                window.location.href = "/login";
            }, 1500);

        } catch (error) {

            showMessage("registerMessage", error.message);

        }

    });

}


// ========================================
// LOGOUT
// ========================================

function logout() {

    localStorage.removeItem("jwtToken");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    window.location.href = "/login";
}


// ========================================
// REUSABLE API REQUEST FUNCTION
// ========================================

async function apiRequest(url, options = {}) {

    // Get JWT token
    const token = localStorage.getItem("jwtToken");

    if (!token) {

        logout();

        throw new Error("Please log in first.");

    }

    // Get token type
    const tokenType =
        localStorage.getItem("tokenType") || "Bearer";


    // AUTOMATICALLY ADD /api PREFIX
    // If URL already contains /api, don't add it again.

    const apiUrl = url.startsWith("/api/")
        ? url
        : `${API_BASE_URL}${url.startsWith("/") ? url : "/" + url}`;


    // Prepare request headers
    const headers = {
        ...(options.headers || {}),
        "Authorization": `${tokenType} ${token}`
    };


    // Add JSON content type when sending a request body
    if (options.body && !headers["Content-Type"]) {

        headers["Content-Type"] = "application/json";

    }


    // Send HTTP request
    const response = await fetch(apiUrl, {

        ...options,

        headers: headers

    });


    // HANDLE UNAUTHORIZED REQUEST
    if (response.status === 401) {

        logout();

        throw new Error("Session expired. Please log in again.");

    }


    // HANDLE FORBIDDEN REQUEST
    if (response.status === 403) {

        throw new Error(
            "You do not have permission to access this resource."
        );

    }


    // HANDLE EMPTY RESPONSE
    if (response.status === 204) {

        return null;

    }


    // READ SERVER RESPONSE
    const data = await readResponse(response);


    // HANDLE OTHER HTTP ERRORS
    if (!response.ok) {

        throw new Error(
            data?.message || "Request failed"
        );

    }


    return data;

}
