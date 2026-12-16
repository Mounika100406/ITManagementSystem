
// ==========================================
// GLOBAL VARIABLES
// ==========================================

let maintenanceRecords = [];
let maintenanceAssets = [];
let maintenanceTechnicians = [];

let maintenanceModal;
let maintenanceDetailsModal;
let maintenanceAssignModal;


// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "ADMIN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Admin";

    maintenanceModal = new bootstrap.Modal(
        document.getElementById("maintenanceModal")
    );

    maintenanceDetailsModal = new bootstrap.Modal(
        document.getElementById("maintenanceDetailsModal")
    );

    maintenanceAssignModal = new bootstrap.Modal(
        document.getElementById("maintenanceAssignModal")
    );

    document.getElementById("maintenanceForm")
        .addEventListener("submit", createMaintenance);

    loadMaintenance();
});


// ==========================================
// 1. API REQUEST HELPER
// ==========================================

async function maintenanceApiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("jwtToken");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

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

    // Explicitly add /api to every endpoint.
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

function escapeMaintenanceHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// ==========================================
// 3. DISPLAY MESSAGES
// ==========================================

function showMaintenanceMessage(elementId, message, isSuccess = false) {

    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeMaintenanceHtml(message)}
        </div>
    `;
}


// ==========================================
// 4. FORMAT DATE
// ==========================================

function formatMaintenanceDate(value) {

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
// 5. LOAD ALL MAINTENANCE RECORDS
// ==========================================

async function loadMaintenance() {

    const tableBody =
        document.getElementById("maintenanceTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center">
                Loading maintenance records...
            </td>
        </tr>
    `;

    try {

        maintenanceRecords =
            await maintenanceApiRequest("/admin/maintenance");

        if (!Array.isArray(maintenanceRecords)) {
            maintenanceRecords = [];
        }

        updateMaintenanceCounts();

        searchMaintenance();

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger">
                    ${escapeMaintenanceHtml(error.message)}
                </td>
            </tr>
        `;
    }
}


// ==========================================
// 6. UPDATE SUMMARY CARDS
// ==========================================

function updateMaintenanceCounts() {

    document.getElementById("totalMaintenance").textContent =
        maintenanceRecords.length;

    document.getElementById("scheduledMaintenance").textContent =
        maintenanceRecords.filter(
            item => item.status === "SCHEDULED"
        ).length;

    document.getElementById("inProgressMaintenance").textContent =
        maintenanceRecords.filter(
            item => item.status === "IN_PROGRESS"
        ).length;

    document.getElementById("completedMaintenance").textContent =
        maintenanceRecords.filter(
            item => item.status === "COMPLETED"
        ).length;
}


// ==========================================
// 7. DISPLAY MAINTENANCE RECORDS
// ==========================================

function displayMaintenance(records) {

    const tableBody =
        document.getElementById("maintenanceTableBody");

    if (!records.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No maintenance records found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = records.map(record => {

        const isCancelled = record.status === "CANCELLED";

        return `
            <tr>

                <td>${escapeMaintenanceHtml(record.id)}</td>

                <td>${escapeMaintenanceHtml(record.assetTag)}</td>

                <td>${escapeMaintenanceHtml(record.assetName)}</td>

                <td>
                    ${escapeMaintenanceHtml(record.issueDescription)}
                </td>

                <td>
                    ${escapeMaintenanceHtml(record.maintenanceType)}
                </td>

                <td>
                    <span class="badge bg-secondary">
                        ${escapeMaintenanceHtml(record.status)}
                    </span>
                </td>

                <td>
                    ${escapeMaintenanceHtml(
                        formatMaintenanceDate(record.scheduledDate)
                    )}
                </td>

                <td>
                    ${escapeMaintenanceHtml(
                        record.technicianName || "Not Assigned"
                    )}
                </td>

                <td class="text-nowrap">

                    <button class="btn btn-sm btn-info mb-1"
                            onclick="viewMaintenance(${Number(record.id)})">
                        View
                    </button>

                    ${!isCancelled ? `

                        <button class="btn btn-sm btn-warning mb-1"
                                onclick="openMaintenanceAssignForm(${Number(record.id)})">
                            Assign
                        </button>

                        <button class="btn btn-sm btn-danger mb-1"
                                onclick="cancelMaintenance(${Number(record.id)})">
                            Cancel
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

function searchMaintenance() {

    const keyword =
        document.getElementById("searchMaintenance")
            .value.toLowerCase().trim();

    const selectedStatus =
        document.getElementById("maintenanceStatusFilter").value;

    const filteredRecords = maintenanceRecords.filter(record => {

        const matchesKeyword = [

            record.id,
            record.assetTag,
            record.assetName,
            record.issueDescription,
            record.maintenanceType,
            record.status,
            record.technicianName

        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        );

        const matchesStatus =
            !selectedStatus || record.status === selectedStatus;

        return matchesKeyword && matchesStatus;
    });

    displayMaintenance(filteredRecords);
}


// ==========================================
// 9. LOAD ASSETS AND TECHNICIANS
// ==========================================

async function loadMaintenanceOptions() {

    const assetDropdown =
        document.getElementById("assetId");

    const technicianDropdown =
        document.getElementById("createTechnicianId");

    assetDropdown.innerHTML =
        `<option value="">Loading assets...</option>`;

    technicianDropdown.innerHTML =
        `<option value="">Loading technicians...</option>`;

    // Load assets and technicians independently.
    const [assetResult, technicianResult] =
        await Promise.allSettled([

            maintenanceApiRequest("/admin/assets"),

            maintenanceApiRequest("/admin/assignments/technicians")

        ]);

    // Load asset dropdown.
    if (assetResult.status === "fulfilled") {

        maintenanceAssets = Array.isArray(assetResult.value)
            ? assetResult.value
            : [];

        assetDropdown.innerHTML =
            `<option value="">Select Asset</option>`;

        maintenanceAssets.forEach(asset => {

            const option = document.createElement("option");

            option.value = asset.id;

            option.textContent =
                `${asset.assetTag} - ${asset.assetName}`;

            assetDropdown.appendChild(option);
        });

    } else {

        assetDropdown.innerHTML =
            `<option value="">Unable to load assets</option>`;

        throw new Error(
            "Unable to load assets: " + assetResult.reason.message
        );
    }

    // Load technician dropdown.
    if (technicianResult.status === "fulfilled") {

        maintenanceTechnicians =
            Array.isArray(technicianResult.value)
                ? technicianResult.value
                : [];

        technicianDropdown.innerHTML =
            `<option value="">Not Assigned</option>`;

        maintenanceTechnicians.forEach(technician => {

            const option = document.createElement("option");

            option.value = technician.id;

            option.textContent =
                `${technician.name} (${technician.email})`;

            technicianDropdown.appendChild(option);
        });

    } else {

        technicianDropdown.innerHTML =
            `<option value="">Unable to load technicians</option>`;

        throw new Error(
            "Unable to load technicians: " +
            technicianResult.reason.message
        );
    }
}


// ==========================================
// 10. OPEN CREATE MAINTENANCE FORM
// ==========================================

async function openCreateMaintenanceForm() {

    document.getElementById("maintenanceForm").reset();

    document.getElementById("maintenanceFormMessage").innerHTML = "";

    document.getElementById("maintenanceModalTitle").textContent =
        "Add Maintenance";

    try {

        await loadMaintenanceOptions();

        maintenanceModal.show();

    } catch (error) {

        showMaintenanceMessage(
            "maintenanceMessage",
            error.message
        );
    }
}


// ==========================================
// 11. CREATE MAINTENANCE
// ==========================================

async function createMaintenance(event) {

    event.preventDefault();

    const selectedTechnician =
        document.getElementById("createTechnicianId").value;

    const maintenanceData = {

        assetId: Number(
            document.getElementById("assetId").value
        ),

        issueDescription:
            document.getElementById("issueDescription").value.trim(),

        maintenanceType:
            document.getElementById("maintenanceType").value,

        scheduledDate:
            document.getElementById("scheduledDate").value,

        technicianId: selectedTechnician
            ? Number(selectedTechnician)
            : null
    };

    try {

        await maintenanceApiRequest("/admin/maintenance", {

            method: "POST",

            body: JSON.stringify(maintenanceData)

        });

        maintenanceModal.hide();

        document.getElementById("maintenanceForm").reset();

        document.getElementById("searchMaintenance").value = "";

        document.getElementById("maintenanceStatusFilter").value = "";

        showMaintenanceMessage(
            "maintenanceMessage",
            "Maintenance record created successfully.",
            true
        );

        await loadMaintenance();

    } catch (error) {

        showMaintenanceMessage(
            "maintenanceFormMessage",
            error.message
        );
    }
}


// ==========================================
// 12. VIEW MAINTENANCE DETAILS
// ==========================================

async function viewMaintenance(id) {

    const detailsBody =
        document.getElementById("maintenanceDetailsBody");

    detailsBody.innerHTML = "Loading maintenance details...";

    maintenanceDetailsModal.show();

    try {

        const record =
            await maintenanceApiRequest(`/admin/maintenance/${id}`);

        detailsBody.innerHTML = `

            <div class="row g-3">

                <div class="col-md-6">
                    <strong>Maintenance ID:</strong>
                    <p>${escapeMaintenanceHtml(record.id)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Asset Tag:</strong>
                    <p>${escapeMaintenanceHtml(record.assetTag)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Asset Name:</strong>
                    <p>${escapeMaintenanceHtml(record.assetName)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Maintenance Type:</strong>
                    <p>${escapeMaintenanceHtml(record.maintenanceType)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Status:</strong>
                    <p>${escapeMaintenanceHtml(record.status)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Scheduled Date:</strong>
                    <p>${escapeMaintenanceHtml(
                        formatMaintenanceDate(record.scheduledDate)
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Completed Date:</strong>
                    <p>${escapeMaintenanceHtml(
                        formatMaintenanceDate(record.completedDate)
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician:</strong>
                    <p>${escapeMaintenanceHtml(
                        record.technicianName || "Not Assigned"
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician Email:</strong>
                    <p>${escapeMaintenanceHtml(
                        record.technicianEmail || "-"
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Created At:</strong>
                    <p>${escapeMaintenanceHtml(
                        formatMaintenanceDate(record.createdAt)
                    )}</p>
                </div>

                <div class="col-md-6">
                    <strong>Updated At:</strong>
                    <p>${escapeMaintenanceHtml(
                        formatMaintenanceDate(record.updatedAt)
                    )}</p>
                </div>

                <div class="col-12">
                    <strong>Issue Description:</strong>
                    <p>${escapeMaintenanceHtml(record.issueDescription)}</p>
                </div>

                <div class="col-12">
                    <strong>Maintenance Notes:</strong>
                    <p>${escapeMaintenanceHtml(
                        record.maintenanceNotes || "No notes available"
                    )}</p>
                </div>

            </div>
        `;

    } catch (error) {

        detailsBody.innerHTML = `
            <div class="alert alert-danger">
                ${escapeMaintenanceHtml(error.message)}
            </div>
        `;
    }
}


// ==========================================
// 13. OPEN TECHNICIAN ASSIGNMENT FORM
// ==========================================

async function openMaintenanceAssignForm(id) {

    const record = maintenanceRecords.find(
        item => Number(item.id) === Number(id)
    );

    if (!record) {

        showMaintenanceMessage(
            "maintenanceMessage",
            "Maintenance record not found."
        );

        return;
    }

    if (record.status === "CANCELLED") {

        showMaintenanceMessage(
            "maintenanceMessage",
            "Cancelled maintenance cannot be assigned."
        );

        return;
    }

    try {

        if (!maintenanceTechnicians.length) {

            maintenanceTechnicians =
                await maintenanceApiRequest(
                    "/admin/assignments/technicians"
                );
        }

        document.getElementById("assignMaintenanceId").value =
            record.id;

        document.getElementById("maintenanceAssignMessage").innerHTML = "";

        const dropdown =
            document.getElementById("assignTechnicianId");

        dropdown.innerHTML =
            `<option value="">Select Technician</option>`;

        maintenanceTechnicians.forEach(technician => {

            const option = document.createElement("option");

            option.value = technician.id;

            option.textContent =
                `${technician.name} (${technician.email})`;

            dropdown.appendChild(option);
        });

        if (record.technicianId != null) {
            dropdown.value = record.technicianId;
        }

        maintenanceAssignModal.show();

    } catch (error) {

        showMaintenanceMessage(
            "maintenanceMessage",
            "Unable to load technicians: " + error.message
        );
    }
}


// ==========================================
// 14. ASSIGN OR REASSIGN TECHNICIAN
// ==========================================

async function assignMaintenanceTechnician() {

    const maintenanceId =
        document.getElementById("assignMaintenanceId").value;

    const technicianId =
        document.getElementById("assignTechnicianId").value;

    if (!technicianId) {

        showMaintenanceMessage(
            "maintenanceAssignMessage",
            "Please select a technician."
        );

        return;
    }

    try {

        await maintenanceApiRequest(
            `/admin/maintenance/${maintenanceId}/assign/${technicianId}`,
            {
                method: "PATCH"
            }
        );

        maintenanceAssignModal.hide();

        showMaintenanceMessage(
            "maintenanceMessage",
            "Technician assigned successfully.",
            true
        );

        await loadMaintenance();

    } catch (error) {

        showMaintenanceMessage(
            "maintenanceAssignMessage",
            error.message
        );
    }
}


// ==========================================
// 15. CANCEL MAINTENANCE
// ==========================================

async function cancelMaintenance(id) {

    if (!confirm(
        "Are you sure you want to cancel this maintenance record?"
    )) {
        return;
    }

    try {

        await maintenanceApiRequest(
            `/admin/maintenance/${id}/cancel`,
            {
                method: "PATCH"
            }
        );

        showMaintenanceMessage(
            "maintenanceMessage",
            "Maintenance cancelled successfully.",
            true
        );

        await loadMaintenance();

    } catch (error) {

        showMaintenanceMessage(
            "maintenanceMessage",
            error.message
        );
    }
}
