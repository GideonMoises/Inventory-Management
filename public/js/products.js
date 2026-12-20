
const PRODUCT_API = "http://127.0.0.1:5000/api/products/";

const userId = sessionStorage.getItem("user_id");
const username = sessionStorage.getItem("username");

let products = [];
let editingProductId = null;

// CHECK LOGIN
if (!userId) {
    window.location.href = "login.html";
}

// USER INFORMATION
document.getElementById("username").textContent = username || "User";

document.getElementById("userAvatar").textContent =
    (username || "U").charAt(0).toUpperCase();

// LOGOUT
document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.clear();
    window.location.href = "login.html";
});


// FORM ELEMENTS
const productForm = document.getElementById("productForm");
const productFormPanel = document.getElementById("productFormPanel");
const productTable = document.getElementById("productTable");


// SHOW FORM
document.getElementById("showFormBtn").addEventListener("click", () => {
    resetForm();

    productFormPanel.classList.add("show");

    document.getElementById("formTitle").textContent = "Add New Product";
    document.getElementById("saveButton").textContent = "Save Product";
});


// CLOSE FORM
document.getElementById("closeFormBtn").addEventListener("click", closeForm);
document.getElementById("cancelButton").addEventListener("click", closeForm);

function closeForm() {
    productFormPanel.classList.remove("show");
    resetForm();
}


// RESET FORM
function resetForm() {
    productForm.reset();

    editingProductId = null;

    document.getElementById("reorderLevel").value = 10;
    document.getElementById("formMessage").textContent = "";
}


// API REQUEST
async function apiRequest(url, method = "GET", data = null) {

    const options = {
        method: method,
        headers: {}
    };

    if (data !== null) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Request failed.");
    }

    return result;
}


// LOAD PRODUCTS
async function loadProducts() {

    try {
        products = await apiRequest(PRODUCT_API);

        displayProducts(products);

    } catch (error) {

        productTable.innerHTML = `
            <tr>
                <td colspan="9">Unable to load products.</td>
            </tr>
        `;

        console.error(error);
    }
}


// DISPLAY PRODUCTS
function displayProducts(productList) {

    document.getElementById("productCount").textContent =
        `${productList.length} products found`;

    if (productList.length === 0) {

        productTable.innerHTML = `
            <tr>
                <td colspan="9">No products found.</td>
            </tr>
        `;

        return;
    }

    productTable.innerHTML = productList.map(product => {

        let status = "";
        let statusClass = "";

        if (product.quantity === 0) {
            status = "Out of Stock";
            statusClass = "out-stock";
        } else if (product.quantity <= product.reorder_level) {
            status = "Low Stock";
            statusClass = "low-stock";
        } else {
            status = "In Stock";
            statusClass = "in-stock";
        }

        return `
            <tr>
                <td>${product.product_id}</td>

                <td>${escapeHTML(product.product_name)}</td>

                <td>${product.category_id}</td>

                <td>${product.supplier_id}</td>

                <td>₱${Number(product.unit_price).toFixed(2)}</td>

                <td>${product.quantity}</td>

                <td>${product.reorder_level}</td>

                <td>
                    <span class="status-label ${statusClass}">
                        ${status}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">

                        <button class="edit-button"
                            onclick="editProduct(${product.product_id})">
                            Edit
                        </button>

                        <button class="delete-button"
                            onclick="deleteProduct(${product.product_id})">
                            Delete
                        </button>

                    </div>
                </td>
            </tr>
        `;

    }).join("");
}


// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// CREATE OR UPDATE PRODUCT
productForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const saveButton = document.getElementById("saveButton");
    const message = document.getElementById("formMessage");

    const productData = {
        category_id: Number(document.getElementById("categoryId").value),
        supplier_id: Number(document.getElementById("supplierId").value),
        product_name: document.getElementById("productName").value.trim(),
        unit_price: Number(document.getElementById("unitPrice").value),
        quantity: Number(document.getElementById("quantity").value),
        reorder_level: Number(document.getElementById("reorderLevel").value)
    };

    if (
        !productData.product_name ||
        !Number.isInteger(productData.category_id) ||
        productData.category_id <= 0 ||
        !Number.isInteger(productData.supplier_id) ||
        productData.supplier_id <= 0 ||
        !Number.isFinite(productData.unit_price) ||
        productData.unit_price < 0 ||
        !Number.isInteger(productData.quantity) ||
        productData.quantity < 0 ||
        !Number.isInteger(productData.reorder_level) ||
        productData.reorder_level < 0
    ) {
        message.textContent = "Please enter valid product information.";
        message.style.color = "#B42318";
        return;
    }

    saveButton.disabled = true;

    try {

        let result;

        if (editingProductId !== null) {

            result = await apiRequest(
                `${PRODUCT_API}${editingProductId}`,
                "PUT",
                productData
            );

        } else {

            result = await apiRequest(
                PRODUCT_API,
                "POST",
                productData
            );

        }

        message.textContent = result.message || "Operation successful.";
        message.style.color = "#247544";

        await loadProducts();

        setTimeout(() => {
            closeForm();
        }, 700);

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "#B42318";

    } finally {

        saveButton.disabled = false;

    }
});


// EDIT PRODUCT
function editProduct(productId) {

    const product = products.find(p => p.product_id === productId);

    if (!product) {
        return;
    }

    editingProductId = productId;

    document.getElementById("categoryId").value = product.category_id;
    document.getElementById("supplierId").value = product.supplier_id;
    document.getElementById("productName").value = product.product_name;
    document.getElementById("unitPrice").value = product.unit_price;
    document.getElementById("quantity").value = product.quantity;
    document.getElementById("reorderLevel").value = product.reorder_level;

    document.getElementById("formTitle").textContent = "Edit Product";
    document.getElementById("saveButton").textContent = "Update Product";

    document.getElementById("formMessage").textContent = "";

    productFormPanel.classList.add("show");

    productFormPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// DELETE PRODUCT
async function deleteProduct(productId) {

    const confirmed = confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const result = await apiRequest(
            `${PRODUCT_API}${productId}`,
            "DELETE"
        );

        document.getElementById("tableMessage").textContent =
            result.message || "Product deleted successfully.";

        document.getElementById("tableMessage").style.color = "#247544";

        await loadProducts();

    } catch (error) {

        document.getElementById("tableMessage").textContent = error.message;
        document.getElementById("tableMessage").style.color = "#B42318";

    }
}


// SEARCH PRODUCTS
document.getElementById("searchProduct").addEventListener("input", (event) => {

    const searchValue = event.target.value.toLowerCase();

    const filteredProducts = products.filter(product =>
        product.product_name.toLowerCase().includes(searchValue) ||
        String(product.product_id).includes(searchValue)
    );

    displayProducts(filteredProducts);

});


// INITIAL LOAD
loadProducts();
