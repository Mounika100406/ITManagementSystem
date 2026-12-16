
// ==========================================
// GLOBAL VARIABLES
// ==========================================

let technicianMaintenanceRecords = [];

let maintenanceDetailsModal;
let updateMaintenanceModal;


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "TECHNICIAN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Technician";

    maintenanceDetailsModal = new bootstrap.Modal(
        document.getElementById("maintenanceDetailsModal")
    );

    updateMaintenanceModal = new bootstrap.Modal(
        document.getElementById("updateMaintenanceModal")
    );

    document.getElementById("updateMaintenanceForm")
        .addEventListener("submit", updateTechnicianMaintenance);

    loadTechnicianMaintenance();
});


// ==========================================
// 1. API REQUEST HELPER
// ==========================================

async function technicianMaintenanceApiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("jwtToken");

    const tokenType =
        localStorage.getItem("tokenType") || "Bearer";

    if (!token) {
        window.location.href = "/login";
        throw new Error("Please login again.");
    }

    const headers = {
        "Authorization": `${tokenType} ${token}`,
        ...(options.headers || {})
    };

    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`/api${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {

        if (typeof logout === "function") {
            logout();
        } else {
            localStorage.clear();
            window.location.href = "/login";
        }

        throw new Error("Session expired. Please login again.");
    }

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {

        let message = "Request failed.";

        if (typeof data === "string") {
            message = data;
        } else if (data) {
            message = data.message || data.error || message;
        }

        throw new Error(message);
    }

    return data;
}


// ==========================================
// 2. ESCAPE HTML
// ==========================================

function escapeTechnicianMaintenanceHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// ==========================================
// 3. DISPLAY MESSAGE
// ==========================================

function showTechnicianMaintenanceMessage(
    elementId,
    message,
    isSuccess = false
) {

    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeTechnicianMaintenanceHtml(message)}
        </div>
    `;
}


// ==========================================
// 4. FORMAT DATE
// ==========================================

function formatTechnicianMaintenanceDate(value) {

    if (!value) {
        return "-";
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {

        const [year, month, day] = value.split("-");

        return `${day}-${month}-${year}`;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString();
}


// ==========================================
// 5. LOAD ASSIGNED MAINTENANCE
// ==========================================

async function loadTechnicianMaintenance() {

    const tableBody =
        document.getElementById("maintenanceTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">
                Loading maintenance tasks...
            </td>
        </tr>
    `;

    try {

        technicianMaintenanceRecords =
            await technicianMaintenanceApiRequest(
                "/technician/maintenance"
            );

        if (!Array.isArray(technicianMaintenanceRecords)) {
            technicianMaintenanceRecords = [];
        }

        updateTechnicianMaintenanceCounts();

        searchTechnicianMaintenance();

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${escapeTechnicianMaintenanceHtml(error.message)}
                </td>
            </tr>
        `;
    }
}


// ==========================================
// 6. UPDATE SUMMARY CARDS
// ==========================================

function updateTechnicianMaintenanceCounts() {

    document.getElementById("totalTasks").textContent =
        technicianMaintenanceRecords.length;

    document.getElementById("scheduledTasks").textContent =
        technicianMaintenanceRecords.filter(
            record => record.status === "SCHEDULED"
        ).length;

    document.getElementById("inProgressTasks").textContent =
        technicianMaintenanceRecords.filter(
            record => record.status === "IN_PROGRESS"
        ).length;
}


// ==========================================
// 7. DISPLAY MAINTENANCE TABLE
// ==========================================

function displayTechnicianMaintenance(records) {

    const tableBody =
        document.getElementById("maintenanceTableBody");

    if (!records.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No assigned maintenance tasks found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = records.map(record => {

        const canUpdate =
            record.status !== "COMPLETED" &&
            record.status !== "CANCELLED";

        return `
            <tr>

                <td>${escapeTechnicianMaintenanceHtml(record.id)}</td>

                <td>${escapeTechnicianMaintenanceHtml(record.assetTag)}</td>

                <td>${escapeTechnicianMaintenanceHtml(record.assetName)}</td>

                <td>
                    ${escapeTechnicianMaintenanceHtml(record.issueDescription)}
                </td>

                <td>
                    ${escapeTechnicianMaintenanceHtml(record.maintenanceType)}
                </td>

                <td>
                    <span class="badge bg-secondary">
                        ${escapeTechnicianMaintenanceHtml(record.status)}
                    </span>
                </td>

                <td>
                    ${escapeTechnicianMaintenanceHtml(
                        formatTechnicianMaintenanceDate(record.scheduledDate)
                    )}
                </td>

                <td class="text-nowrap">

                    <button class="btn btn-sm btn-info mb-1"
                            onclick="viewTechnicianMaintenance(${Number(record.id)})">
                        View
                    </button>

                    ${canUpdate ? `
                        <button class="btn btn-sm btn-primary mb-1"
                                onclick="openTechnicianMaintenanceUpdate(${Number(record.id)})">
                            Update
                        </button>
                    ` : ""}

                </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// 8. SEARCH AND FILTER
// ==========================================

function searchTechnicianMaintenance() {

    const keyword =
        document.getElementById("searchMaintenance")
            .value.toLowerCase().trim();

    const selectedStatus =
        document.getElementById("statusFilter").value;

    const filteredRecords =
        technicianMaintenanceRecords.filter(record => {

            const matchesKeyword = [

                record.id,
                record.assetTag,
                record.assetName,
                record.issueDescription,
                record.maintenanceType,
                record.status

            ].some(value =>
                String(value ?? "").toLowerCase().includes(keyword)
            );

            const matchesStatus =
                !selectedStatus || record.status === selectedStatus;

            return matchesKeyword && matchesStatus;
        });

    displayTechnicianMaintenance(filteredRecords);
}


// ==========================================
// 9. VIEW MAINTENANCE DETAILS
// ==========================================

async function viewTechnicianMaintenance(id) {

    const detailsBody =
        document.getElementById("maintenanceDetailsBody");

    detailsBody.innerHTML = "Loading maintenance details...";

    maintenanceDetailsModal.show();

    try {

        const record =
            await technicianMaintenanceApiRequest(
                `/technician/maintenance/${id}`
            );

        detailsBody.innerHTML = `

            <div class="row g-3">

                <div class="col-md-6">
                    <strong>Maintenance ID:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(record.id)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Asset Tag:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(record.assetTag)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Asset Name:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(record.assetName)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Maintenance Type:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(record.maintenanceType)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Status:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(record.status)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Scheduled Date:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(
                        formatTechnicianMaintenanceDate(record.scheduledDate)
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Completed Date:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(
                        formatTechnicianMaintenanceDate(record.completedDate)
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(
                        record.technicianName || "-"
                    )}</p>
                </div>

                <div class="col-12">
                    <strong>Issue Description:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(
                        record.issueDescription
                    )}</p>
                </div>

                <div class="col-12">
                    <strong>Maintenance Notes:</strong>
                    <p>${escapeTechnicianMaintenanceHtml(
                        record.maintenanceNotes || "No notes available"
                    )}</p>
                </div>

            </div>
        `;

    } catch (error) {

        detailsBody.innerHTML = `
            <div class="alert alert-danger">
                ${escapeTechnicianMaintenanceHtml(error.message)}
            </div>
        `;
    }
}


// ==========================================
// 10. OPEN UPDATE FORM
// ==========================================

function openTechnicianMaintenanceUpdate(id) {

    const record =
        technicianMaintenanceRecords.find(
            item => Number(item.id) === Number(id)
        );

    if (!record) {

        showTechnicianMaintenanceMessage(
            "maintenanceMessage",
            "Maintenance record not found."
        );

        return;
    }

    if (
        record.status === "COMPLETED" ||
        record.status === "CANCELLED"
    ) {

        showTechnicianMaintenanceMessage(
            "maintenanceMessage",
            "This maintenance record cannot be updated."
        );

        return;
    }

    document.getElementById("updateMaintenanceId").value =
        record.id;

    document.getElementById("updateStatus").value =
        record.status === "IN_PROGRESS"
            ? "IN_PROGRESS"
            : "IN_PROGRESS";

    document.getElementById("maintenanceNotes").value =
        record.maintenanceNotes || "";

    document.getElementById("updateMaintenanceMessage").innerHTML = "";

    updateMaintenanceModal.show();
}


// ==========================================
// 11. UPDATE STATUS AND NOTES
// ==========================================

async function updateTechnicianMaintenance(event) {

    event.preventDefault();

    const id =
        document.getElementById("updateMaintenanceId").value;

    const maintenanceData = {

        status: document.getElementById("updateStatus").value,

        maintenanceNotes:
            document.getElementById("maintenanceNotes").value.trim()
    };

    try {

        await technicianMaintenanceApiRequest(
            `/technician/maintenance/${id}`,
            {
                method: "PATCH",
                body: JSON.stringify(maintenanceData)
            }
        );

        updateMaintenanceModal.hide();

        showTechnicianMaintenanceMessage(
            "maintenanceMessage",
            "Maintenance updated successfully.",
            true
        );

        await loadTechnicianMaintenance();

    } catch (error) {

        showTechnicianMaintenanceMessage(
            "updateMaintenanceMessage",
            error.message
        );
    }
}
