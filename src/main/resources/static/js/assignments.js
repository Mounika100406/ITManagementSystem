
let assignmentTickets = [];
let technicians = [];
let assignmentModal;

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "ADMIN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Admin";

    assignmentModal = new bootstrap.Modal(
        document.getElementById("assignmentModal")
    );

    loadAssignmentData();
});

// 1. Escape HTML
function escapeAssignmentHtml(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// 2. Display messages
function showAssignmentMessage(elementId, message, isSuccess = false) {

    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeAssignmentHtml(message)}
        </div>
    `;
}

// 3. Load tickets and technicians
async function loadAssignmentData() {

    const tableBody =
        document.getElementById("assignmentTableBody");

    tableBody.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">
                Loading assignments...
            </td>
        </tr>
    `;

    try {

        const [ticketData, technicianData] = await Promise.all([

            apiRequest("/api/admin/tickets"),

            apiRequest("/api/admin/assignments/technicians")

        ]);

        assignmentTickets = Array.isArray(ticketData)
            ? ticketData
            : [];

        technicians = Array.isArray(technicianData)
            ? technicianData
            : [];

        updateAssignmentCounts();

        searchAssignments();

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${escapeAssignmentHtml(error.message)}
                </td>
            </tr>
        `;
    }
}

// 4. Update assignment counts
function updateAssignmentCounts() {

    const assigned = assignmentTickets.filter(
        ticket => ticket.technicianId != null
    ).length;

    document.getElementById("totalAssignmentTickets").textContent =
        assignmentTickets.length;

    document.getElementById("assignedTickets").textContent =
        assigned;

    document.getElementById("unassignedTickets").textContent =
        assignmentTickets.length - assigned;
}

// 5. Display assignments
function displayAssignments(ticketList) {

    const tableBody =
        document.getElementById("assignmentTableBody");

    if (!ticketList.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No tickets found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = ticketList.map(ticket => {

        const isAssigned = ticket.technicianId != null;

        const actionButton = isAssigned
            ? `
                <button class="btn btn-sm btn-warning"
                        onclick="openAssignmentForm(${Number(ticket.id)})">
                    Reassign
                </button>
              `
            : `
                <button class="btn btn-sm btn-primary"
                        onclick="openAssignmentForm(${Number(ticket.id)})">
                    Assign
                </button>
              `;

        return `
            <tr>

                <td>${escapeAssignmentHtml(ticket.id)}</td>

                <td>${escapeAssignmentHtml(ticket.title)}</td>

                <td>${escapeAssignmentHtml(ticket.employeeName || "-")}</td>

                <td>${escapeAssignmentHtml(ticket.category)}</td>

                <td>${escapeAssignmentHtml(ticket.priority)}</td>

                <td>
                    <span class="badge bg-secondary">
                        ${escapeAssignmentHtml(ticket.status)}
                    </span>
                </td>

                <td>
                    ${escapeAssignmentHtml(
                        ticket.technicianName || "Not Assigned"
                    )}
                </td>

                <td>${actionButton}</td>

            </tr>
        `;

    }).join("");
}

// 6. Search and filter assignments
function searchAssignments() {

    const keyword = document.getElementById("searchAssignment")
        .value.toLowerCase().trim();

    const filter = document.getElementById("assignmentFilter").value;

    const filteredTickets = assignmentTickets.filter(ticket => {

        const matchesKeyword = [
            ticket.id,
            ticket.title,
            ticket.employeeName,
            ticket.employeeCode,
            ticket.category,
            ticket.priority,
            ticket.status,
            ticket.technicianName
        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        );

        const isAssigned = ticket.technicianId != null;

        const matchesFilter =
            filter === "" ||
            (filter === "ASSIGNED" && isAssigned) ||
            (filter === "UNASSIGNED" && !isAssigned);

        return matchesKeyword && matchesFilter;
    });

    displayAssignments(filteredTickets);
}

// 7. Open assignment form
function openAssignmentForm(ticketId) {

    const ticket = assignmentTickets.find(
        item => item.id === ticketId
    );

    if (!ticket) {

        showAssignmentMessage(
            "assignmentMessage",
            "Ticket not found."
        );

        return;
    }

    document.getElementById("assignmentTicketId").value =
        ticket.id;

    document.getElementById("assignmentTicketTitle").value =
        `#${ticket.id} - ${ticket.title}`;

    document.getElementById("assignmentFormMessage").innerHTML = "";

    const dropdown = document.getElementById("technicianId");

    dropdown.innerHTML = `
        <option value="">Select Technician</option>
    `;

    technicians.forEach(technician => {

        const option = document.createElement("option");

        option.value = technician.id;

        option.textContent =
            `${technician.name} (${technician.email})`;

        dropdown.appendChild(option);
    });

    if (ticket.technicianId != null) {
        dropdown.value = ticket.technicianId;
    }

    assignmentModal.show();
}

// 8. Assign or reassign technician
async function assignTechnician() {

    const ticketId =
        document.getElementById("assignmentTicketId").value;

    const technicianId =
        document.getElementById("technicianId").value;

    if (!technicianId) {

        showAssignmentMessage(
            "assignmentFormMessage",
            "Please select a technician."
        );

        return;
    }

    try {

        await apiRequest(
            `/api/admin/assignments/tickets/${ticketId}`,
            {
                method: "PATCH",
                body: JSON.stringify({
                    technicianId: Number(technicianId)
                })
            }
        );

        assignmentModal.hide();

        showAssignmentMessage(
            "assignmentMessage",
            "Technician assigned successfully.",
            true
        );

        await loadAssignmentData();

    } catch (error) {

        showAssignmentMessage(
            "assignmentFormMessage",
            error.message
        );
    }
}
