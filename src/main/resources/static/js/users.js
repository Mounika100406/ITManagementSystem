
document.addEventListener("DOMContentLoaded", function () {

    const userRole = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName");

    if (userRole !== "ADMIN") {
        alert("Access denied. Admin only.");
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        "Welcome, " + (userName || "Admin");

    loadUsers();
});


// Load all registered users
async function loadUsers() {

    const message = document.getElementById("usersMessage");
    const tableBody = document.getElementById("usersTableBody");

    try {

        message.textContent = "Loading users...";
        message.className = "text-primary";

        const token = localStorage.getItem("jwtToken");

        if (!token) {
            throw new Error("JWT token not found. Please login again.");
        }

        const response = await fetch("/api/admin/users", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401) {
            throw new Error("Session expired. Please login again.");
        }

        if (response.status === 403) {
            throw new Error("Only Admin can view registered users.");
        }

        if (!response.ok) {
            throw new Error("Failed to load users. Status: " + response.status);
        }

        const users = await response.json();

        displayUsers(users);

        message.textContent = "Users loaded successfully.";
        message.className = "text-success";

    } catch (error) {

        console.error("Users loading error:", error);

        message.textContent = error.message;
        message.className = "text-danger";

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-danger">
                    Unable to load users.
                </td>
            </tr>
        `;

        if (error.message.includes("Please login again")) {
            setTimeout(() => logout(), 1500);
        }
    }
}


// Display users in HTML table
function displayUsers(users) {

    const tableBody = document.getElementById("usersTableBody");

    tableBody.replaceChildren();

    let employeeCount = 0;
    let technicianCount = 0;

    document.getElementById("totalUsers").textContent = users.length;

    if (!Array.isArray(users) || users.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No users found.
                </td>
            </tr>
        `;

        document.getElementById("employeeCount").textContent = 0;
        document.getElementById("technicianCount").textContent = 0;

        return;
    }

    users.forEach(user => {

        if (user.role === "EMPLOYEE") employeeCount++;
        if (user.role === "TECHNICIAN") technicianCount++;

        const row = document.createElement("tr");

        // User ID
        addCell(row, user.id);

        // User name
        addCell(row, user.name);

        // User email
        addCell(row, user.email);

        // Current role
        const roleCell = document.createElement("td");
        roleCell.textContent = user.role;
        row.appendChild(roleCell);

        // Role dropdown
        const selectCell = document.createElement("td");

        const select = document.createElement("select");
        select.className = "form-select";

        const roles = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];

        roles.forEach(role => {

            const option = document.createElement("option");
            option.value = role;
            option.textContent = role;

            if (role === user.role) {
                option.selected = true;
            }

            select.appendChild(option);
        });

        // Prevent Admin from changing their own role
        const loggedInUserId = Number(localStorage.getItem("userId"));

        if (Number(user.id) === loggedInUserId) {
            select.disabled = true;
        }

        selectCell.appendChild(select);
        row.appendChild(selectCell);

        // Update button
        const actionCell = document.createElement("td");

        const updateButton = document.createElement("button");
        updateButton.className = "btn btn-primary btn-sm";
        updateButton.textContent = "Update Role";

        if (Number(user.id) === loggedInUserId) {
            updateButton.disabled = true;
            updateButton.title = "You cannot change your own role.";
        }

        updateButton.addEventListener("click", function () {

            const newRole = select.value;

            if (newRole === user.role) {
                alert("Please select a different role.");
                return;
            }

            updateUserRole(user.id, newRole, updateButton);
        });

        actionCell.appendChild(updateButton);
        row.appendChild(actionCell);

        tableBody.appendChild(row);
    });

    document.getElementById("employeeCount").textContent = employeeCount;
    document.getElementById("technicianCount").textContent = technicianCount;
}


// Safely create table cells
function addCell(row, value) {

    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    row.appendChild(cell);
}


// Update a user's role
async function updateUserRole(userId, newRole, button) {

    const message = document.getElementById("usersMessage");

    const confirmed = confirm(
        "Are you sure you want to change this user's role to " + newRole + "?"
    );

    if (!confirmed) {
        return;
    }

    try {

        button.disabled = true;
        button.textContent = "Updating...";

        const token = localStorage.getItem("jwtToken");

        if (!token) {
            throw new Error("JWT token not found. Please login again.");
        }

        const response = await fetch(
            `/api/admin/users/${userId}/role`,
            {
                method: "PATCH",

                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    role: newRole
                })
            }
        );

        if (response.status === 401) {
            throw new Error("Session expired. Please login again.");
        }

        if (response.status === 403) {
            throw new Error("You are not authorized to update this role.");
        }

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(
                errorText || "Failed to update user role."
            );
        }

        message.textContent = "User role updated successfully!";
        message.className = "text-success";

        // Reload the latest user information
        await loadUsers();

    } catch (error) {

        console.error("Role update error:", error);

        message.textContent = error.message;
        message.className = "text-danger";

        button.disabled = false;
        button.textContent = "Update Role";

        if (error.message.includes("Please login again")) {
            setTimeout(() => logout(), 1500);
        }
    }
}
