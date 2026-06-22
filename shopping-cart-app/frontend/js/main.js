requireLogin();

let allProducts = [];
let allCategories = [];
let activeCategory = "all";

async function loadShop() {
  try {
    const [categories, products] = await Promise.all([
      apiRequest("/categories"),
      apiRequest("/products"),
    ]);
    allCategories = categories;
    allProducts = products;
    renderCategoryBar();
    renderProducts();
  } catch (err) {
    document.getElementById("productGrid").innerHTML = `<div class="empty-state">Failed to load products: ${err.message}</div>`;
  }
}

function renderCategoryBar() {
  const bar = document.getElementById("categoryBar");
  let html = `<div class="category-chip ${activeCategory === "all" ? "active" : ""}" data-id="all">All</div>`;
  html += allCategories
    .map(
      (c) =>
        `<div class="category-chip ${activeCategory === c._id ? "active" : ""}" data-id="${c._id}">${c.name}</div>`
    )
    .join("");
  bar.innerHTML = html;

  bar.querySelectorAll(".category-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCategory = chip.dataset.id;
      renderCategoryBar();
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  const filtered =
    activeCategory === "all"
      ? allProducts
      : allProducts.filter((p) => p.category && p.category._id === activeCategory);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">No products found in this category.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (p) => `
      <div class="product-card">
        <img src="${resolveImageUrl(p.image)}" alt="${p.name}">
        <div class="info">
          <h3>${p.name}</h3>
          <div class="desc">${p.description || ""}</div>
          <div class="price">${formatPrice(p.price)}</div>
          <button class="btn block" data-id="${p._id}">Add to Cart</button>
        </div>
      </div>`
    )
    .join("");

  grid.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Adding...";
      try {
        await apiRequest("/cart", { method: "POST", body: { productId: btn.dataset.id, quantity: 1 } });
        await refreshCartBadge();
        btn.textContent = "Added ✓";
        setTimeout(() => {
          btn.textContent = "Add to Cart";
          btn.disabled = false;
        }, 900);
      } catch (err) {
        alert(err.message);
        btn.textContent = "Add to Cart";
        btn.disabled = false;
      }
    });
  });
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);
loadShop();
refreshCartBadge();
