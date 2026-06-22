requireAdmin();

let categories = [];
let products = [];
let editingProductId = null;
let editingCategoryId = null;

// ---------- Tabs ----------
document.querySelectorAll(".admin-tabs button").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs button").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".admin-section").forEach((s) => s.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.target).classList.add("active");
  });
});

// ================= PRODUCTS =================
async function loadProducts() {
  try {
    products = await apiRequest("/products");
    renderProductTable();
  } catch (err) {
    document.getElementById("productTableBody").innerHTML = `<tr><td colspan="5">Failed to load: ${err.message}</td></tr>`;
  }
}

function renderProductTable() {
  const body = document.getElementById("productTableBody");
  if (products.length === 0) {
    body.innerHTML = `<tr><td colspan="5">No products yet. Add your first one!</td></tr>`;
    return;
  }
  body.innerHTML = products
    .map(
      (p) => `
      <tr>
        <td><img src="${resolveImageUrl(p.image)}" alt="${p.name}"></td>
        <td>${p.name}</td>
        <td>${p.category ? p.category.name : "—"}</td>
        <td>${formatPrice(p.price)}</td>
        <td>
          <button class="icon-btn edit" data-action="edit-product" data-id="${p._id}">Edit</button>
          <button class="icon-btn delete" data-action="delete-product" data-id="${p._id}">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  body.querySelectorAll('[data-action="edit-product"]').forEach((btn) =>
    btn.addEventListener("click", () => openProductModal(btn.dataset.id))
  );
  body.querySelectorAll('[data-action="delete-product"]').forEach((btn) =>
    btn.addEventListener("click", () => deleteProduct(btn.dataset.id))
  );
}

function populateCategorySelect() {
  const select = document.getElementById("productCategory");
  select.innerHTML = categories.map((c) => `<option value="${c._id}">${c.name}</option>`).join("");
}

function openProductModal(productId = null) {
  editingProductId = productId;
  const form = document.getElementById("productForm");
  form.reset();
  document.getElementById("imagePreview").style.display = "none";
  populateCategorySelect();

  if (productId) {
    const p = products.find((x) => x._id === productId);
    document.getElementById("productModalTitle").textContent = "Edit Product";
    document.getElementById("productName").value = p.name;
    document.getElementById("productDescription").value = p.description || "";
    document.getElementById("productPrice").value = p.price;
    document.getElementById("productStock").value = p.stock;
    document.getElementById("productCategory").value = p.category ? p.category._id : "";
    if (p.image) {
      const preview = document.getElementById("imagePreview");
      preview.src = resolveImageUrl(p.image);
      preview.style.display = "block";
    }
  } else {
    document.getElementById("productModalTitle").textContent = "Add Product";
  }

  document.getElementById("productModal").classList.add("open");
}

function closeProductModal() {
  document.getElementById("productModal").classList.remove("open");
  editingProductId = null;
}

document.getElementById("addProductBtn").addEventListener("click", () => openProductModal());
document.getElementById("closeProductModal").addEventListener("click", closeProductModal);
document.getElementById("cancelProductBtn").addEventListener("click", closeProductModal);

document.getElementById("productImage").addEventListener("change", (e) => {
  const file = e.target.files[0];
  const preview = document.getElementById("imagePreview");
  if (file) {
    preview.src = URL.createObjectURL(file);
    preview.style.display = "block";
  }
});

document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const alertBox = document.getElementById("productAlert");
  alertBox.innerHTML = "";

  const formData = new FormData();
  formData.append("name", document.getElementById("productName").value.trim());
  formData.append("description", document.getElementById("productDescription").value.trim());
  formData.append("price", document.getElementById("productPrice").value);
  formData.append("stock", document.getElementById("productStock").value || 100);
  formData.append("category", document.getElementById("productCategory").value);

  const imageFile = document.getElementById("productImage").files[0];
  if (imageFile) formData.append("image", imageFile);

  try {
    if (editingProductId) {
      await apiRequest(`/products/${editingProductId}`, { method: "PUT", body: formData, isFormData: true });
    } else {
      if (!imageFile) {
        showAlert(alertBox, "Please select a cover photo for the product.");
        return;
      }
      await apiRequest("/products", { method: "POST", body: formData, isFormData: true });
    }
    closeProductModal();
    await loadProducts();
  } catch (err) {
    showAlert(alertBox, err.message);
  }
});

async function deleteProduct(id) {
  if (!confirm("Delete this product? This cannot be undone.")) return;
  try {
    await apiRequest(`/products/${id}`, { method: "DELETE" });
    await loadProducts();
  } catch (err) {
    alert(err.message);
  }
}

// ================= CATEGORIES =================
async function loadCategories() {
  try {
    categories = await apiRequest("/categories");
    renderCategoryTable();
    populateCategorySelect();
  } catch (err) {
    document.getElementById("categoryTableBody").innerHTML = `<tr><td colspan="3">Failed to load: ${err.message}</td></tr>`;
  }
}

function renderCategoryTable() {
  const body = document.getElementById("categoryTableBody");
  if (categories.length === 0) {
    body.innerHTML = `<tr><td colspan="3">No categories yet.</td></tr>`;
    return;
  }
  body.innerHTML = categories
    .map(
      (c) => `
      <tr>
        <td>${c.name}</td>
        <td>${c.description || "—"}</td>
        <td>
          <button class="icon-btn edit" data-action="edit-cat" data-id="${c._id}">Edit</button>
          <button class="icon-btn delete" data-action="delete-cat" data-id="${c._id}">Delete</button>
        </td>
      </tr>`
    )
    .join("");

  body.querySelectorAll('[data-action="edit-cat"]').forEach((btn) =>
    btn.addEventListener("click", () => openCategoryModal(btn.dataset.id))
  );
  body.querySelectorAll('[data-action="delete-cat"]').forEach((btn) =>
    btn.addEventListener("click", () => deleteCategory(btn.dataset.id))
  );
}

function openCategoryModal(categoryId = null) {
  editingCategoryId = categoryId;
  document.getElementById("categoryForm").reset();

  if (categoryId) {
    const c = categories.find((x) => x._id === categoryId);
    document.getElementById("categoryModalTitle").textContent = "Edit Category";
    document.getElementById("categoryName").value = c.name;
    document.getElementById("categoryDescription").value = c.description || "";
  } else {
    document.getElementById("categoryModalTitle").textContent = "Add Category";
  }

  document.getElementById("categoryModal").classList.add("open");
}

function closeCategoryModal() {
  document.getElementById("categoryModal").classList.remove("open");
  editingCategoryId = null;
}

document.getElementById("addCategoryBtn").addEventListener("click", () => openCategoryModal());
document.getElementById("closeCategoryModal").addEventListener("click", closeCategoryModal);
document.getElementById("cancelCategoryBtn").addEventListener("click", closeCategoryModal);

document.getElementById("categoryForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const alertBox = document.getElementById("categoryAlert");
  alertBox.innerHTML = "";

  const body = {
    name: document.getElementById("categoryName").value.trim(),
    description: document.getElementById("categoryDescription").value.trim(),
  };

  try {
    if (editingCategoryId) {
      await apiRequest(`/categories/${editingCategoryId}`, { method: "PUT", body });
    } else {
      await apiRequest("/categories", { method: "POST", body });
    }
    closeCategoryModal();
    await loadCategories();
    await loadProducts();
  } catch (err) {
    showAlert(alertBox, err.message);
  }
});

async function deleteCategory(id) {
  if (!confirm("Delete this category?")) return;
  try {
    await apiRequest(`/categories/${id}`, { method: "DELETE" });
    await loadCategories();
  } catch (err) {
    alert(err.message);
  }
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);
document.getElementById("adminName").textContent = getUser()?.name || "Admin";

loadCategories().then(loadProducts);
