
let ticketStatusChartInstance;
let assetStatusChartInstance;
let ticketPriorityChartInstance;
let maintenanceStatusChartInstance;


// Run when the Reports page loads
document.addEventListener("DOMContentLoaded", function () {

    const userRole = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName");

    // Check Admin role
    if (userRole !== "ADMIN") {
        alert("Access denied. Admin only.");
        window.location.href = "/login";
        return;
    }

    // Display logged-in Admin name
    document.getElementById("loggedInUser").textContent =
        "Welcome, " + (userName || "Admin");

    // Load report data
    loadReports();
});


// Load Reports from Spring Boot Backend
async function loadReports() {

    const message = document.getElementById("reportsMessage");

    try {

        message.textContent = "Loading reports...";
        message.className = "text-primary";

        // Get JWT token from localStorage
        const token = localStorage.getItem("jwtToken");

        if (!token) {
            throw new Error("JWT token not found. Please login again.");
        }

        // Send request to Reports API
        const response = await fetch("/api/admin/reports/summary", {
            method: "GET",

            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        });

        // Handle HTTP errors
        if (response.status === 401) {
            throw new Error("Session expired. Please login again.");
        }

        if (response.status === 403) {
            throw new Error(
                "You do not have permission to access this resource. Please check your Admin role."
            );
        }

        if (!response.ok) {
            throw new Error(
                "Failed to load reports. Status: " + response.status
            );
        }

        // Convert JSON response into JavaScript object
        const data = await response.json();

        if (!data) {
            throw new Error("No report data received.");
        }


        // --------------------------------
        // 1. USER STATISTICS
        // --------------------------------

        setValue("totalAdmins", data.totalAdmins);
        setValue("totalEmployees", data.totalEmployees);
        setValue("totalTechnicians", data.totalTechnicians);


        // --------------------------------
        // 2. EMPLOYEE STATISTICS
        // --------------------------------

        setValue("totalEmployeeProfiles", data.totalEmployeeProfiles);


        // --------------------------------
        // 3. ASSET STATISTICS
        // --------------------------------

        setValue("totalAssets", data.totalAssets);
        setValue("availableAssets", data.availableAssets);
        setValue("assignedAssets", data.assignedAssets);
        setValue("assetsUnderMaintenance", data.assetsUnderMaintenance);
        setValue("retiredAssets", data.retiredAssets);


        // --------------------------------
        // 4. TICKET STATISTICS
        // --------------------------------

        setValue("totalTickets", data.totalTickets);
        setValue("openTickets", data.openTickets);
        setValue("inProgressTickets", data.inProgressTickets);
        setValue("resolvedTickets", data.resolvedTickets);
        setValue("closedTickets", data.closedTickets);
        setValue("cancelledTickets", data.cancelledTickets);


        // --------------------------------
        // 5. TICKET PRIORITY STATISTICS
        // --------------------------------

        setValue("lowPriorityTickets", data.lowPriorityTickets);
        setValue("mediumPriorityTickets", data.mediumPriorityTickets);
        setValue("highPriorityTickets", data.highPriorityTickets);
        setValue("urgentPriorityTickets", data.urgentPriorityTickets);


        // --------------------------------
        // 6. MAINTENANCE STATISTICS
        // --------------------------------

        setValue("totalMaintenance", data.totalMaintenance);
        setValue("scheduledMaintenance", data.scheduledMaintenance);
        setValue("inProgressMaintenance", data.inProgressMaintenance);
        setValue("completedMaintenance", data.completedMaintenance);
        setValue("cancelledMaintenance", data.cancelledMaintenance);


        // --------------------------------
        // 7. CREATE CHARTS
        // --------------------------------

        createTicketStatusChart(data);
        createAssetStatusChart(data);
        createTicketPriorityChart(data);
        createMaintenanceStatusChart(data);


        // Success message
        message.textContent = "Reports loaded successfully.";
        message.className = "text-success";

    } catch (error) {

        console.error("Reports loading error:", error);

        message.textContent =
            error.message || "Unable to load reports.";

        message.className = "text-danger";

        // If the session expired, return to login
        if (error.message.includes("Please login again")) {
            setTimeout(() => {
                logout();
            }, 1500);
        }
    }
}


// --------------------------------
// UPDATE HTML ELEMENT VALUES
// --------------------------------

function setValue(elementId, value) {

    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value ?? 0;
    }
}


// --------------------------------
// DESTROY EXISTING CHART
// --------------------------------

function destroyChart(chartInstance) {

    if (chartInstance) {
        chartInstance.destroy();
    }
}


// --------------------------------
// 1. TICKET STATUS CHART
// --------------------------------

function createTicketStatusChart(data) {

    const canvas = document.getElementById("ticketStatusChart");

    if (!canvas || typeof Chart === "undefined") return;

    destroyChart(ticketStatusChartInstance);

    ticketStatusChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: [
                "Open",
                "In Progress",
                "Resolved",
                "Closed",
                "Cancelled"
            ],

            datasets: [{
                label: "Number of Tickets",

                data: [
                    data.openTickets,
                    data.inProgressTickets,
                    data.resolvedTickets,
                    data.closedTickets,
                    data.cancelledTickets
                ]
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}


// --------------------------------
// 2. ASSET STATUS CHART
// --------------------------------

function createAssetStatusChart(data) {

    const canvas = document.getElementById("assetStatusChart");

    if (!canvas || typeof Chart === "undefined") return;

    destroyChart(assetStatusChartInstance);

    assetStatusChartInstance = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: [
                "Available",
                "Assigned",
                "Under Maintenance",
                "Retired"
            ],

            datasets: [{
                label: "Number of Assets",

                data: [
                    data.availableAssets,
                    data.assignedAssets,
                    data.assetsUnderMaintenance,
                    data.retiredAssets
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}


// --------------------------------
// 3. TICKET PRIORITY CHART
// --------------------------------

function createTicketPriorityChart(data) {

    const canvas = document.getElementById("ticketPriorityChart");

    if (!canvas || typeof Chart === "undefined") return;

    destroyChart(ticketPriorityChartInstance);

    ticketPriorityChartInstance = new Chart(canvas, {

        type: "pie",

        data: {

            labels: [
                "Low",
                "Medium",
                "High",
                "Urgent"
            ],

            datasets: [{
                label: "Number of Tickets",

                data: [
                    data.lowPriorityTickets,
                    data.mediumPriorityTickets,
                    data.highPriorityTickets,
                    data.urgentPriorityTickets
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}


// --------------------------------
// 4. MAINTENANCE STATUS CHART
// --------------------------------

function createMaintenanceStatusChart(data) {

    const canvas = document.getElementById("maintenanceStatusChart");

    if (!canvas || typeof Chart === "undefined") return;

    destroyChart(maintenanceStatusChartInstance);

    maintenanceStatusChartInstance = new Chart(canvas, {

        type: "bar",

        data: {

            labels: [
                "Scheduled",
                "In Progress",
                "Completed",
                "Cancelled"
            ],

            datasets: [{
                label: "Number of Maintenance Records",

                data: [
                    data.scheduledMaintenance,
                    data.inProgressMaintenance,
                    data.completedMaintenance,
                    data.cancelledMaintenance
                ]
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}
