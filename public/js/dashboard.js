
const API = "http://127.0.0.1:5000/api";

const userId = sessionStorage.getItem("user_id");
const username = sessionStorage.getItem("username");

// Check login
if (!userId) {
    window.location.href = "login.html";
}

// Display username
document.getElementById("username").textContent = username || "User";
document.getElementById("welcomeName").textContent = username || "User";
document.getElementById("userAvatar").textContent =
    (username || "U").charAt(0).toUpperCase();

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.clear();
    window.location.href = "login.html";
});

// Fetch API data
async function fetchData(endpoint) {
    const response = await fetch(`${API}/${endpoint}/`);

    if (!response.ok) {
        throw new Error(`Failed to fetch ${endpoint}`);
    }

    return await response.json();
}

// Load dashboard statistics
async function loadDashboard() {
    try {
        const [products, categories, suppliers, sales] = await Promise.all([
            fetchData("products"),
            fetchData("categories"),
            fetchData("suppliers"),
            fetchData("sales")
        ]);

        document.getElementById("totalProducts").textContent = products.length;
        document.getElementById("totalCategories").textContent = categories.length;
        document.getElementById("totalSuppliers").textContent = suppliers.length;
        document.getElementById("totalSales").textContent = sales.length;

        loadRecentProducts(products);
        loadLowStockProducts(products);

    } catch (error) {
        console.error(error);
    }
}

// Recent products
function loadRecentProducts(products) {
    const table = document.getElementById("recentProducts");

    const recent = [...products].reverse().slice(0, 5);

    if (recent.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="4">No products found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = recent.map(product => `
        <tr>
            <td>${product.product_id}</td>
            <td>${product.product_name}</td>
            <td>₱${Number(product.unit_price).toFixed(2)}</td>
            <td>${product.quantity}</td>
        </tr>
    `).join("");
}

// Low stock products
function loadLowStockProducts(products) {
    const container = document.getElementById("lowStockProducts");

    const lowStock = products.filter(product =>
        product.quantity <= product.reorder_level
    );

    if (lowStock.length === 0) {
        container.innerHTML = "<p>No low-stock products.</p>";
        return;
    }

    container.innerHTML = lowStock.map(product => `
        <div class="low-stock-item">
            <span>${product.product_name}</span>
            <span class="stock-warning">
                ${product.quantity} left
            </span>
        </div>
    `).join("");
}

loadDashboard();
