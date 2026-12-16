
let employees = [];
let employeeModal;


// PAGE INITIALIZATION
document.addEventListener("DOMContentLoaded", function () {

    if (localStorage.getItem("userRole") !== "ADMIN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Administrator";

    employeeModal = new bootstrap.Modal(
        document.getElementById("employeeModal")
    );

    loadEmployees();

    document.getElementById("employeeForm")
        .addEventListener("submit", saveEmployee);

    document.getElementById("searchInput")
        .addEventListener("input", searchEmployees);

});


// LOAD ALL EMPLOYEES
async function loadEmployees() {

    const tableBody =
        document.getElementById("employeeTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">
                Loading employees...
            </td>
        </tr>
    `;

    try {

        const data = await apiRequest("/api/admin/employees");

        employees = Array.isArray(data) ? data : [];

        displayEmployees(employees);

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${escapeHtml(error.message)}
                </td>
            </tr>
        `;

    }

}


// DISPLAY EMPLOYEES
function displayEmployees(employeeList) {

    const tableBody =
        document.getElementById("employeeTableBody");

    const emptyMessage =
        document.getElementById("emptyMessage");

    tableBody.innerHTML = "";

    if (employeeList.length === 0) {

        emptyMessage.textContent = "No employee records found.";

        return;

    }

    emptyMessage.textContent = "";

    employeeList.forEach(employee => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${employee.id}</td>
            <td>${escapeHtml(employee.employeeCode)}</td>
            <td>${escapeHtml(employee.userName)}</td>
            <td>${escapeHtml(employee.userEmail)}</td>
            <td>${escapeHtml(employee.department)}</td>
            <td>${escapeHtml(employee.designation)}</td>
            <td>${escapeHtml(employee.phone || "-")}</td>

            <td>
                <button class="btn btn-sm btn-outline-primary me-1"
                        onclick="editEmployee(${employee.id})">
                    Edit
                </button>

                <button class="btn btn-sm btn-outline-danger"
                        onclick="deleteEmployee(${employee.id})">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


// SEARCH EMPLOYEES
function searchEmployees() {

    const searchValue =
        document.getElementById("searchInput")
            .value.toLowerCase().trim();

    const filteredEmployees = employees.filter(employee => {

        return (
            String(employee.id).includes(searchValue) ||
            (employee.employeeCode || "").toLowerCase().includes(searchValue) ||
            (employee.userName || "").toLowerCase().includes(searchValue) ||
            (employee.userEmail || "").toLowerCase().includes(searchValue) ||
            (employee.department || "").toLowerCase().includes(searchValue) ||
            (employee.designation || "").toLowerCase().includes(searchValue)
        );

    });

    displayEmployees(filteredEmployees);

}


// OPEN CREATE FORM
async function openCreateForm() {

    document.getElementById("employeeForm").reset();

    document.getElementById("employeeId").value = "";

    document.getElementById("modalTitle").textContent =
        "Add Employee";

    document.getElementById("saveButton").textContent =
        "Save Employee";

    document.getElementById("userSelection").style.display =
        "block";

    document.getElementById("userId").required = true;

    showMessage("formMessage", "");

    await loadEmployeeAccounts();

}


// LOAD EXISTING EMPLOYEE USER ACCOUNTS
async function loadEmployeeAccounts() {

    const select = document.getElementById("userId");

    select.innerHTML = `
        <option value="">Loading employee accounts...</option>
    `;

    try {

        // Existing Module 2 Admin API
        const users = await apiRequest("/api/admin/users");

        const employeeUsers = users.filter(user =>
            user.role === "EMPLOYEE"
        );

        select.innerHTML = `
            <option value="">Select an employee account</option>
        `;

        employeeUsers.forEach(user => {

            const option = document.createElement("option");

            option.value = user.id;

            option.textContent =
                `${user.name} (${user.email}) - ID: ${user.id}`;

            select.appendChild(option);

        });

        if (employeeUsers.length === 0) {

            showMessage(
                "formMessage",
                "No employee accounts available. Register an employee account first."
            );

        }

    } catch (error) {

        select.innerHTML = `
            <option value="">Unable to load accounts</option>
        `;

        showMessage("formMessage", error.message);

    }

}


// SAVE EMPLOYEE - CREATE OR UPDATE
async function saveEmployee(event) {

    event.preventDefault();

    const id =
        document.getElementById("employeeId").value;

    const employeeCode =
        document.getElementById("employeeCode").value.trim();

    const department =
        document.getElementById("department").value.trim();

    const designation =
        document.getElementById("designation").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const saveButton =
        document.getElementById("saveButton");

    if (phone && !/^[0-9]{10}$/.test(phone)) {

        showMessage(
            "formMessage",
            "Phone number must contain exactly 10 digits."
        );

        return;

    }

    let requestBody = {
        employeeCode,
        department,
        designation,
        phone
    };

    let url;
    let method;

    if (id) {

        // UPDATE
        url = `/api/admin/employees/${id}`;
        method = "PUT";

    } else {

        // CREATE
        const userId =
            document.getElementById("userId").value;

        if (!userId) {

            showMessage(
                "formMessage",
                "Please select an employee account."
            );

            return;

        }

        requestBody.userId = Number(userId);

        url = "/api/admin/employees";
        method = "POST";

    }

    saveButton.disabled = true;

    try {

        await apiRequest(url, {
            method: method,
            body: JSON.stringify(requestBody)
        });

        showMessage(
            "employeeMessage",
            id
                ? "Employee updated successfully."
                : "Employee created successfully.",
            true
        );

        employeeModal.hide();

        await loadEmployees();

    } catch (error) {

        showMessage("formMessage", error.message);

    } finally {

        saveButton.disabled = false;

    }

}


// EDIT EMPLOYEE
async function editEmployee(id) {

    try {

        const employee = await apiRequest(
            `/api/admin/employees/${id}`
        );

        document.getElementById("employeeForm").reset();

        document.getElementById("employeeId").value =
            employee.id;

        document.getElementById("employeeCode").value =
            employee.employeeCode;

        document.getElementById("department").value =
            employee.department;

        document.getElementById("designation").value =
            employee.designation;

        document.getElementById("phone").value =
            employee.phone || "";

        document.getElementById("modalTitle").textContent =
            "Update Employee";

        document.getElementById("saveButton").textContent =
            "Update Employee";

        document.getElementById("userSelection").style.display =
            "none";

        document.getElementById("userId").required = false;

        showMessage("formMessage", "");

        employeeModal.show();

    } catch (error) {

        showMessage("employeeMessage", error.message);

    }

}


// DELETE EMPLOYEE
async function deleteEmployee(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this employee profile?"
    );

    if (!confirmed) return;

    try {

        await apiRequest(
            `/api/admin/employees/${id}`,
            {
                method: "DELETE"
            }
        );

        showMessage(
            "employeeMessage",
            "Employee profile deleted successfully.",
            true
        );

        await loadEmployees();

    } catch (error) {

        showMessage("employeeMessage", error.message);

    }

}


// HTML ESCAPING FOR TABLE DATA
function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}
