
let tickets = [];
let ticketModal;
let ticketDetailsModal;

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "EMPLOYEE") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Employee";

    ticketModal = new bootstrap.Modal(
        document.getElementById("ticketModal")
    );

    ticketDetailsModal = new bootstrap.Modal(
        document.getElementById("ticketDetailsModal")
    );

    document.getElementById("ticketForm")
        .addEventListener("submit", createTicket);

    loadTickets();
});

// Display messages
function showTicketMessage(elementId, message, isSuccess = false) {

    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeHtml(message)}
        </div>
    `;
}

// Escape HTML to prevent unsafe content
function escapeHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Format date
function formatDate(value) {

    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString();
}

// 1. Load employee tickets
async function loadTickets() {

    const tableBody = document.getElementById("ticketTableBody");

    try {

        tickets = await apiRequest("/api/tickets");

        if (!Array.isArray(tickets)) {
            tickets = [];
        }

        displayTickets(tickets);

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    ${escapeHtml(error.message)}
                </td>
            </tr>
        `;
    }
}

// 2. Display tickets
function displayTickets(ticketList) {

    const tableBody = document.getElementById("ticketTableBody");

    if (!ticketList.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    No tickets found. Create your first ticket.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = ticketList.map(ticket => {

        const cancelButton = ticket.status === "OPEN"
            ? `
                <button class="btn btn-sm btn-danger"
                        onclick="cancelTicket(${Number(ticket.id)})">
                    Cancel
                </button>
              `
            : "";

        return `
            <tr>
                <td>${escapeHtml(ticket.id)}</td>
                <td>${escapeHtml(ticket.title)}</td>
                <td>${escapeHtml(ticket.category)}</td>
                <td>${escapeHtml(ticket.priority)}</td>
                <td>
                    <span class="badge bg-secondary">
                        ${escapeHtml(ticket.status)}
                    </span>
                </td>
                <td>${escapeHtml(formatDate(ticket.createdAt))}</td>
                <td>
                    <button class="btn btn-sm btn-info"
                            onclick="viewTicket(${Number(ticket.id)})">
                        View
                    </button>

                    ${cancelButton}
                </td>
            </tr>
        `;
    }).join("");
}

// 3. Search tickets
function searchTickets() {

    const keyword = document.getElementById("searchTicket")
        .value.toLowerCase().trim();

    const filteredTickets = tickets.filter(ticket =>
        [
            ticket.id,
            ticket.title,
            ticket.description,
            ticket.category,
            ticket.priority,
            ticket.status
        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        )
    );

    displayTickets(filteredTickets);
}

// 4. Open create ticket form
function openCreateTicketForm() {

    document.getElementById("ticketForm").reset();

    document.getElementById("ticketFormMessage").innerHTML = "";

    ticketModal.show();
}

// 5. Create ticket
async function createTicket(event) {

    event.preventDefault();

    const ticketData = {

        title: document.getElementById("title").value.trim(),

        description:
            document.getElementById("description").value.trim(),

        category: document.getElementById("category").value,

        priority: document.getElementById("priority").value
    };

    try {

        await apiRequest("/api/tickets", {
            method: "POST",
            body: JSON.stringify(ticketData)
        });

        ticketModal.hide();

        document.getElementById("ticketForm").reset();

        showTicketMessage(
            "ticketMessage",
            "Ticket created successfully.",
            true
        );

        document.getElementById("searchTicket").value = "";

        await loadTickets();

    } catch (error) {

        showTicketMessage("ticketFormMessage", error.message);
    }
}

// 6. View ticket details
async function viewTicket(id) {

    const detailsBody =
        document.getElementById("ticketDetailsBody");

    detailsBody.innerHTML = "Loading ticket details...";

    ticketDetailsModal.show();

    try {

        const ticket = await apiRequest(`/api/tickets/${id}`);

        detailsBody.innerHTML = `
            <div class="row g-3">

                <div class="col-md-6">
                    <strong>Ticket ID:</strong>
                    <p>${escapeHtml(ticket.id)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Title:</strong>
                    <p>${escapeHtml(ticket.title)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Category:</strong>
                    <p>${escapeHtml(ticket.category)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Priority:</strong>
                    <p>${escapeHtml(ticket.priority)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Status:</strong>
                    <p>${escapeHtml(ticket.status)}</p>
                </div>

                <div class="col-md-6">
                    <strong>Created At:</strong>
                    <p>${escapeHtml(formatDate(ticket.createdAt))}</p>
                </div>

                <div class="col-md-6">
                    <strong>Updated At:</strong>
                    <p>${escapeHtml(formatDate(ticket.updatedAt))}</p>
                </div>

                <div class="col-md-6">
                    <strong>Technician:</strong>
                    <p>${escapeHtml(ticket.technicianName || "Not Assigned")}</p>
                </div>

                <div class="col-12">
                    <strong>Description:</strong>
                    <p>${escapeHtml(ticket.description)}</p>
                </div>

            </div>
        `;

    } catch (error) {

        detailsBody.innerHTML = `
            <div class="alert alert-danger">
                ${escapeHtml(error.message)}
            </div>
        `;
    }
}

// 7. Cancel ticket
async function cancelTicket(id) {

    if (!confirm("Are you sure you want to cancel this ticket?")) {
        return;
    }

    try {

        await apiRequest(`/api/tickets/${id}/cancel`, {
            method: "PATCH"
        });

        showTicketMessage(
            "ticketMessage",
            "Ticket cancelled successfully.",
            true
        );

        await loadTickets();

    } catch (error) {

        showTicketMessage("ticketMessage", error.message);
    }
}
