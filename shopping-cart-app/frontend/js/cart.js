requireLogin();

async function loadCart() {
  try {
    const cart = await apiRequest("/cart");
    renderCart(cart);
  } catch (err) {
    document.getElementById("cartContainer").innerHTML = `<div class="empty-state">Failed to load cart: ${err.message}</div>`;
  }
}

function renderCart(cart) {
  const container = document.getElementById("cartContainer");

  if (!cart.items || cart.items.length === 0) {
    container.innerHTML = `<div class="empty-state">Your cart is empty. <a href="index.html" class="btn" style="margin-top:12px;display:inline-block;">Browse Products</a></div>`;
    return;
  }

  const rows = cart.items
    .map(
      (item) => `
      <tr data-item-id="${item._id}">
        <td><img src="${resolveImageUrl(item.image)}" alt="${item.name}"></td>
        <td>${item.name}</td>
        <td>${formatPrice(item.price)}</td>
        <td>
          <div class="qty-control">
            <button class="qty-decrease">-</button>
            <input type="number" min="1" value="${item.quantity}" class="qty-input">
            <button class="qty-increase">+</button>
          </div>
        </td>
        <td class="line-total">${formatPrice(item.price * item.quantity)}</td>
        <td><button class="icon-btn delete remove-item">Remove</button></td>
      </tr>`
    )
    .join("");

  container.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr><th>Image</th><th>Item</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="cart-summary">
      <div class="total-row"><span>Total</span><span id="cartTotal">${formatPrice(cart.total)}</span></div>
      <button class="btn block" id="checkoutBtn">Proceed to Checkout</button>
      <button class="btn outline block" id="clearCartBtn" style="margin-top:8px;">Clear Cart</button>
    </div>
  `;

  attachRowEvents();
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    alert("Checkout / payment integration is coming in a future release. Order summary noted!");
  });
  document.getElementById("clearCartBtn").addEventListener("click", async () => {
    if (!confirm("Remove all items from your cart?")) return;
    const cart = await apiRequest("/cart", { method: "DELETE" });
    renderCart(cart);
    refreshCartBadge();
  });
}

function attachRowEvents() {
  document.querySelectorAll("tr[data-item-id]").forEach((row) => {
    const itemId = row.dataset.itemId;
    const input = row.querySelector(".qty-input");

    const updateQty = async (newQty) => {
      if (newQty < 1) newQty = 1;
      try {
        const cart = await apiRequest(`/cart/${itemId}`, { method: "PUT", body: { quantity: newQty } });
        renderCart(cart);
        refreshCartBadge();
      } catch (err) {
        alert(err.message);
      }
    };

    row.querySelector(".qty-increase").addEventListener("click", () => updateQty(parseInt(input.value) + 1));
    row.querySelector(".qty-decrease").addEventListener("click", () => updateQty(parseInt(input.value) - 1));
    input.addEventListener("change", () => updateQty(parseInt(input.value) || 1));

    row.querySelector(".remove-item").addEventListener("click", async () => {
      try {
        const cart = await apiRequest(`/cart/${itemId}`, { method: "DELETE" });
        renderCart(cart);
        refreshCartBadge();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);
loadCart();
refreshCartBadge();
