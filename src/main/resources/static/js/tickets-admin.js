
let adminTickets = [];

let adminDetailsModal;
let updateStatusModal;

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "ADMIN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Admin";

    adminDetailsModal = new bootstrap.Modal(
        document.getElementById("adminTicketDetailsModal")
    );

    updateStatusModal = new bootstrap.Modal(
        document.getElementById("updateStatusModal")
    );

    loadAllTickets();
});

// 1. Display messages
function showAdminTicketMessage(elementId, message, isSuccess = false) {

    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeAdminHtml(message)}
        </div>
    `;
}

// 2. Escape HTML
function escapeAdminHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// 3. Format date
function formatAdminDate(value) {

    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString();
}

// 4. Load all tickets
async function loadAllTickets() {

    const tableBody =
        document.getElementById("adminTicketTableBody");

    try {

        adminTickets = await apiRequest("/api/admin/tickets");

        if (!Array.isArray(adminTickets)) {
            adminTickets = [];
        }

        updateTicketCounts();

        searchTickets();

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger">
                    ${escapeAdminHtml(error.message)}
                </td>
            </tr>
        `;
    }
}

// 5. Update dashboard counts
function updateTicketCounts() {

    document.getElementById("totalTickets").textContent =
        adminTickets.length;

    document.getElementById("openTickets").textContent =
        adminTickets.filter(ticket => ticket.status === "OPEN").length;

    document.getElementById("inProgressTickets").textContent =
        adminTickets.filter(ticket => ticket.status === "IN_PROGRESS").length;

    document.getElementById("resolvedTickets").textContent =
        adminTickets.filter(ticket => ticket.status === "RESOLVED").length;
}

// 6. Display tickets
function displayAdminTickets(ticketList) {

    const tableBody =
        document.getElementById("adminTicketTableBody");

    if (!ticketList.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No tickets found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = ticketList.map(ticket => `
        <tr>

            <td>${escapeAdminHtml(ticket.id)}</td>

            <td>${escapeAdminHtml(ticket.title)}</td>

            <td>${escapeAdminHtml(ticket.employeeName || "-")}</td>

            <td>${escapeAdminHtml(ticket.category)}</td>

            <td>${escapeAdminHtml(ticket.priority)}</td>

            <td>
                <span class="badge bg-secondary">
                    ${escapeAdminHtml(ticket.status)}
                </span>
            </td>

            <td>${escapeAdminHtml(ticket.technicianName || "Not Assigned")}</td>

            <td>${escapeAdminHtml(formatAdminDate(ticket.createdAt))}</td>

            <td>
                <button class="btn btn-sm btn-info"
                        onclick="viewAdminTicket(${Number(ticket.id)})">
                    View
                </button>

                <button class="btn btn-sm btn-warning"
                        onclick="openStatusForm(${Number(ticket.id)})">
                    Update
                </button>
            </td>

        </tr>
    `).join("");
}

// 7. Search and filter tickets
function searchTickets() {

    const keyword = document.getElementById("searchTicket")
        .value.toLowerCase().trim();

    const selectedStatus =
        document.getElementById("statusFilter").value;

    const filteredTickets = adminTickets.filter(ticket => {

        const matchesKeyword = [
            ticket.id,
            ticket.title,
            ticket.description,
            ticket.employeeName,
            ticket.employeeCode,
            ticket.category,
            ticket.priority,
            ticket.status,
            ticket.technicianName
        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        );

        const matchesStatus =
            !selectedStatus || ticket.status === selectedStatus;

        return matchesKeyword && matchesStatus;
    });

    displayAdminTickets(filteredTickets);
}

// 8. View ticket details
async function viewAdminTicket(id) {

    const detailsBody =
        document.getElementById("adminTicketDetailsBody");

    detailsBody.innerHTML = "Loading ticket details...";

    adminDetailsModal.show();

    try {

        const ticket = await apiRequest(`/api/admin/tickets/${id}`);

        detailsBody.innerHTML = `

            <div class="row g-3">

                <div class="col-md-6">
                    <strong>Ticket ID:</strong>
                    <p>${escapeAdminHtml(ticket.id)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Title:</strong>
                    <p>${escapeAdminHtml(ticket.title)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Employee Name:</strong>
                    <p>${escapeAdminHtml(ticket.employeeName || "-")}</p>
                </div>

                <div class="col-md-6">
                    <strong>Employee Code:</strong>
                    <p>${escapeAdminHtml(ticket.employeeCode || "-")}</p>
                </div>

                <div class="col-md-6">
                    <strong>Category:</strong>
                    <p>${escapeAdminHtml(ticket.category)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Priority:</strong>
                    <p>${escapeAdminHtml(ticket.priority)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Status:</strong>
                    <p>${escapeAdminHtml(ticket.status)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician:</strong>
                    <p>${escapeAdminHtml(ticket.technicianName || "Not Assigned")}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician Email:</strong>
                    <p>${escapeAdminHtml(ticket.technicianEmail || "-")}</p>
                </div>

                <div class="col-md-6">
                    <strong>Created At:</strong>
                    <p>${escapeAdminHtml(formatAdminDate(ticket.createdAt))}</p>
                </div>

                <div class="col-md-6">
                    <strong>Updated At:</strong>
                    <p>${escapeAdminHtml(formatAdminDate(ticket.updatedAt))}</p>
                </div>

                <div class="col-12">
                    <strong>Description:</strong>
                    <p>${escapeAdminHtml(ticket.description)}</p>
                </div>

            </div>
        `;

    } catch (error) {

        detailsBody.innerHTML = `
            <div class="alert alert-danger">
                ${escapeAdminHtml(error.message)}
            </div>
        `;
    }
}

// 9. Open status update form
function openStatusForm(id) {

    const ticket = adminTickets.find(item => item.id === id);

    if (!ticket) {
        showAdminTicketMessage(
            "adminTicketMessage",
            "Ticket not found."
        );
        return;
    }

    document.getElementById("updateTicketId").value = ticket.id;

    document.getElementById("newTicketStatus").value =
        ticket.status;

    document.getElementById("statusUpdateMessage").innerHTML = "";

    updateStatusModal.show();
}

// 10. Update ticket status
async function updateTicketStatus() {

    const id = document.getElementById("updateTicketId").value;

    const status = document.getElementById("newTicketStatus").value;

    if (!status) {
        showAdminTicketMessage(
            "statusUpdateMessage",
            "Please select a ticket status."
        );
        return;
    }

    try {

        await apiRequest(`/api/admin/tickets/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({
                status: status
            })
        });

        updateStatusModal.hide();

        showAdminTicketMessage(
            "adminTicketMessage",
            "Ticket status updated successfully.",
            true
        );

        await loadAllTickets();

    } catch (error) {

        showAdminTicketMessage(
            "statusUpdateMessage",
            error.message
        );
    }
}
