
document.addEventListener("DOMContentLoaded", function () {

    const userRole = localStorage.getItem("userRole");
    const userName = localStorage.getItem("userName");

    // Check Employee role
    if (userRole !== "EMPLOYEE") {

        alert("Access denied. Employee only.");

        window.location.href = "/login";

        return;
    }

    // Display employee name
    document.getElementById("loggedInUser").textContent =
        userName || "Employee";

    // Load assigned assets
    loadEmployeeAssets();

});


// LOAD EMPLOYEE ASSETS
async function loadEmployeeAssets() {

    const message = document.getElementById("assetsMessage");

    const tableBody = document.getElementById("assetsTableBody");

    const refreshButton = document.getElementById("refreshButton");

    try {

        message.textContent = "Loading your assets...";
        message.className = "text-primary";

        refreshButton.disabled = true;
        refreshButton.textContent = "Loading...";

        // Call Employee Assets API
        const assets = await apiRequest("/employee/assets");

        if (!Array.isArray(assets)) {

            throw new Error("Invalid response received from server.");

        }

        // Display assets
        displayEmployeeAssets(assets);

        // Update total assets
        document.getElementById("totalAssets").textContent =
            assets.length;

        message.textContent = "Assets loaded successfully.";

        message.className = "text-success";

    } catch (error) {

        console.error("Employee assets error:", error);

        message.textContent =
            error.message || "Unable to load assets.";

        message.className = "text-danger";

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger">
                    Unable to load assets.
                </td>
            </tr>
        `;

    } finally {

        refreshButton.disabled = false;

        refreshButton.textContent = "Refresh Assets";

    }

}


// DISPLAY EMPLOYEE ASSETS
function displayEmployeeAssets(assets) {

    const tableBody = document.getElementById("assetsTableBody");

    tableBody.replaceChildren();

    if (assets.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">
                    No assets have been assigned to you yet.
                </td>
            </tr>
        `;

        return;
    }

    assets.forEach(asset => {

        const row = document.createElement("tr");

        addAssetCell(row, asset.assetTag);
        addAssetCell(row, asset.assetName);
        addAssetCell(row, asset.category);
        addAssetCell(row, asset.brand);
        addAssetCell(row, asset.model);
        addAssetCell(row, asset.serialNumber);
        addAssetCell(row, asset.status);
        addAssetCell(row, asset.purchaseDate);
        addAssetCell(row, asset.warrantyExpiryDate);

        tableBody.appendChild(row);

    });

}


// CREATE TABLE CELL SAFELY
function addAssetCell(row, value) {

    const cell = document.createElement("td");

    cell.textContent = value ?? "-";

    row.appendChild(cell);

}
