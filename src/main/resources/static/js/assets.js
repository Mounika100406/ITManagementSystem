
let assets = [];
let assetModal;

document.addEventListener("DOMContentLoaded", () => {

    if (localStorage.getItem("userRole") !== "ADMIN") {
        window.location.href = "/login";
        return;
    }

    document.getElementById("loggedInUser").textContent =
        localStorage.getItem("userName") || "Admin";

    assetModal = new bootstrap.Modal(
        document.getElementById("assetModal")
    );

    document.getElementById("assetForm")
        .addEventListener("submit", saveAsset);

    loadAssets();
});

function showAssetMessage(elementId, message, isSuccess = false) {
    const element = document.getElementById(elementId);

    element.innerHTML = `
        <div class="alert ${isSuccess ? "alert-success" : "alert-danger"}">
            ${escapeHtml(message)}
        </div>
    `;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// 1. Load all assets
async function loadAssets() {

    const tableBody = document.getElementById("assetTableBody");

    try {
        assets = await apiRequest("/api/admin/assets");

        if (!Array.isArray(assets)) {
            assets = [];
        }

        displayAssets(assets);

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

// 2. Display assets
function displayAssets(assetList) {

    const tableBody = document.getElementById("assetTableBody");

    if (!assetList.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No assets found.
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = assetList.map(asset => `
        <tr>
            <td>${escapeHtml(asset.id)}</td>
            <td>${escapeHtml(asset.assetTag)}</td>
            <td>${escapeHtml(asset.assetName)}</td>
            <td>${escapeHtml(asset.category)}</td>
            <td>${escapeHtml(asset.brand || "-")}</td>
            <td>${escapeHtml(asset.status)}</td>
            <td>${escapeHtml(asset.employeeName || "Not Assigned")}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                    onclick="editAsset(${Number(asset.id)})">
                    Edit
                </button>

                <button class="btn btn-sm btn-danger"
                    onclick="deleteAsset(${Number(asset.id)})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// 3. Search assets
function searchAssets() {

    const keyword = document.getElementById("searchAsset")
        .value.toLowerCase().trim();

    const filteredAssets = assets.filter(asset =>
        [
            asset.id,
            asset.assetTag,
            asset.assetName,
            asset.category,
            asset.brand,
            asset.model,
            asset.serialNumber,
            asset.status,
            asset.employeeName
        ].some(value =>
            String(value ?? "").toLowerCase().includes(keyword)
        )
    );

    displayAssets(filteredAssets);
}

// 4. Open create asset form
async function openCreateForm() {

    document.getElementById("assetForm").reset();

    document.getElementById("assetId").value = "";

    document.getElementById("assetModalTitle").textContent =
        "Add Asset";

    document.getElementById("assetFormMessage").innerHTML = "";

    await loadEmployeeOptions();

    assetModal.show();
}

// 5. Load employees
async function loadEmployeeOptions(selectedEmployeeId = "") {

    const dropdown = document.getElementById("employeeId");

    dropdown.innerHTML = `
        <option value="">Not Assigned</option>
    `;

    try {

        const employees = await apiRequest("/api/admin/employees");

        employees.forEach(employee => {

            const option = document.createElement("option");

            option.value = employee.id;

            option.textContent =
                `${employee.employeeCode} - ${employee.userName}`;

            dropdown.appendChild(option);
        });

        dropdown.value = selectedEmployeeId ?? "";

    } catch (error) {

        showAssetMessage(
            "assetFormMessage",
            "Unable to load employees: " + error.message
        );
    }
}

// 6. Create or update asset
async function saveAsset(event) {

    event.preventDefault();

    const id = document.getElementById("assetId").value;

    const assetData = {

        assetTag: document.getElementById("assetTag").value.trim(),

        assetName: document.getElementById("assetName").value.trim(),

        category: document.getElementById("category").value,

        brand: document.getElementById("brand").value.trim() || null,

        model: document.getElementById("model").value.trim() || null,

        serialNumber:
            document.getElementById("serialNumber").value.trim() || null,

        purchaseDate:
            document.getElementById("purchaseDate").value || null,

        warrantyExpiryDate:
            document.getElementById("warrantyExpiryDate").value || null,

        status: document.getElementById("status").value,

        employeeId:
            document.getElementById("employeeId").value
                ? Number(document.getElementById("employeeId").value)
                : null
    };

    try {

        if (id) {

            await apiRequest(`/api/admin/assets/${id}`, {
                method: "PUT",
                body: JSON.stringify(assetData)
            });

            showAssetMessage(
                "assetMessage",
                "Asset updated successfully.",
                true
            );

        } else {

            await apiRequest("/api/admin/assets", {
                method: "POST",
                body: JSON.stringify(assetData)
            });

            showAssetMessage(
                "assetMessage",
                "Asset added successfully.",
                true
            );
        }

        assetModal.hide();

        document.getElementById("searchAsset").value = "";

        await loadAssets();

    } catch (error) {

        showAssetMessage("assetFormMessage", error.message);
    }
}

// 7. Edit asset
async function editAsset(id) {

    try {

        const asset = await apiRequest(`/api/admin/assets/${id}`);

        document.getElementById("assetId").value = asset.id;

        document.getElementById("assetTag").value =
            asset.assetTag ?? "";

        document.getElementById("assetName").value =
            asset.assetName ?? "";

        document.getElementById("category").value =
            asset.category ?? "";

        document.getElementById("brand").value =
            asset.brand ?? "";

        document.getElementById("model").value =
            asset.model ?? "";

        document.getElementById("serialNumber").value =
            asset.serialNumber ?? "";

        document.getElementById("purchaseDate").value =
            asset.purchaseDate ?? "";

        document.getElementById("warrantyExpiryDate").value =
            asset.warrantyExpiryDate ?? "";

        document.getElementById("status").value =
            asset.status ?? "";

        document.getElementById("assetModalTitle").textContent =
            "Edit Asset";

        document.getElementById("assetFormMessage").innerHTML = "";

        await loadEmployeeOptions(asset.employeeId);

        assetModal.show();

    } catch (error) {

        showAssetMessage("assetMessage", error.message);
    }
}

// 8. Delete asset
async function deleteAsset(id) {

    if (!confirm("Are you sure you want to delete this asset?")) {
        return;
    }

    try {

        await apiRequest(`/api/admin/assets/${id}`, {
            method: "DELETE"
        });

        showAssetMessage(
            "assetMessage",
            "Asset deleted successfully.",
            true
        );

        await loadAssets();

    } catch (error) {

        showAssetMessage("assetMessage", error.message);
    }
}
