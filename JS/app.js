// ===============================
// Datos base y configuración
// ===============================

const IVA = 0.16;
const STORAGE_KEY = "bakeryCart";

// Catálogo de galletas (array de objetos)
const products = [
  { code: "CHOCO", name: "Choco Chips", price: 25 },
  { code: "DOBLE", name: "Doble Chocolate", price: 28 },
  { code: "AVENA", name: "Avena con Pasas", price: 22 },
  { code: "REDV", name: "Red Velvet", price: 30 },
  { code: "MM", name: "M&M's", price: 27 },
  { code: "NUEZ", name: "Mantequilla con Nuez", price: 26 }
];

// Objeto encargado de manejar el carrito
const cartManager = {
  items: [],

  loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.items = parsed;
      }
    } catch (err) {
      console.error("Error leyendo storage:", err);
    }
  },

  saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
  },

  addItem(productCode, quantity) {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, message: "Cantidad inválida." };
    }

    const product = products.find(p => p.code === productCode);
    if (!product) {
      return { ok: false, message: "Producto no encontrado." };
    }

    const existing = this.items.find(item => item.code === product.code);
    if (existing) {
      existing.quantity += qty;
    } else {
      this.items.push({
        code: product.code,
        name: product.name,
        price: product.price,
        quantity: qty
      });
    }

    this.saveToStorage();
    return { ok: true, message: `Se agregaron ${qty} "${product.name}" al carrito.` };
  },

  removeItem(productCode) {
    this.items = this.items.filter(item => item.code !== productCode);
    this.saveToStorage();
  },

  clear() {
    this.items = [];
    this.saveToStorage();
  },

  getTotals() {
    let subtotal = 0;
    for (const item of this.items) {
      subtotal += item.price * item.quantity;
    }
    const iva = subtotal * IVA;
    const total = subtotal + iva;
    return { subtotal, iva, total };
  }
};

// ===============================
// Manejo del DOM y eventos
// ===============================

document.addEventListener("DOMContentLoaded", () => {
  const productListEl = document.getElementById("product-list");
  const cartBodyEl = document.getElementById("cart-body");
  const cartTableEl = document.getElementById("cart-table");
  const cartEmptyMessageEl = document.getElementById("cart-empty-message");

  const subtotalValueEl = document.getElementById("subtotal-value");
  const ivaValueEl = document.getElementById("iva-value");
  const totalValueEl = document.getElementById("total-value");

  const clearCartBtn = document.getElementById("clear-cart-btn");
  const checkoutBtn = document.getElementById("checkout-btn");
  const feedbackEl = document.getElementById("feedback");

  // ---- Render de productos ----
  function renderProducts() {
    productListEl.innerHTML = "";

    products.forEach(product => {
      const card = document.createElement("article");
      card.className = "product-card";

      card.innerHTML = `
        <div class="product-name">${product.name}</div>
        <div class="product-code">Código: ${product.code}</div>
        <div class="product-price">$${product.price.toFixed(2)} c/u</div>
        <div class="product-actions">
          <input
            type="number"
            min="1"
            value="1"
            class="product-qty-input"
            data-code="${product.code}"
          />
          <button class="btn btn-primary" data-add-code="${product.code}">
            Agregar
          </button>
        </div>
      `;

      productListEl.appendChild(card);
    });
  }

  // ---- Render del carrito ----
  function renderCart() {
    cartBodyEl.innerHTML = "";

    if (cartManager.items.length === 0) {
      cartTableEl.style.display = "none";
      cartEmptyMessageEl.style.display = "block";
    } else {
      cartTableEl.style.display = "table";
      cartEmptyMessageEl.style.display = "none";

      cartManager.items.forEach(item => {
        const row = document.createElement("tr");

        const subtotalItem = item.price * item.quantity;

        row.innerHTML = `
          <td>${item.name}</td>
          <td>$${item.price.toFixed(2)}</td>
          <td>${item.quantity}</td>
          <td>$${subtotalItem.toFixed(2)}</td>
          <td>
            <button class="btn btn-secondary btn-sm" data-remove-code="${item.code}">
              Quitar
            </button>
          </td>
        `;

        cartBodyEl.appendChild(row);
      });
    }

    const totals = cartManager.getTotals();
    subtotalValueEl.textContent = totals.subtotal.toFixed(2);
    ivaValueEl.textContent = totals.iva.toFixed(2);
    totalValueEl.textContent = totals.total.toFixed(2);
  }

  // ---- Mensajes de feedback en la UI ----
  function showFeedback(message, isError = false) {
    feedbackEl.textContent = message;
    feedbackEl.style.color = isError ? "#ef9a9a" : "#90caf9";
    if (!message) return;

    setTimeout(() => {
      feedbackEl.textContent = "";
    }, 3000);
  }

  // ---- Eventos ----

  // Click en "Agregar" (delegación de eventos sobre product-list)
  productListEl.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add-code]");
    if (!addButton) return;

    const code = addButton.getAttribute("data-add-code");
    const qtyInput = productListEl.querySelector(`.product-qty-input[data-code="${code}"]`);
    const quantity = qtyInput ? qtyInput.value : 1;

    const result = cartManager.addItem(code, quantity);
    renderCart();
    showFeedback(result.message, !result.ok);
  });

  // Click en "Quitar" en el carrito
  cartBodyEl.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove-code]");
    if (!removeButton) return;

    const code = removeButton.getAttribute("data-remove-code");
    cartManager.removeItem(code);
    renderCart();
    showFeedback("Producto eliminado del carrito.");
  });

  // Vaciar carrito
  clearCartBtn.addEventListener("click", () => {
    if (cartManager.items.length === 0) {
      showFeedback("El carrito ya está vacío.");
      return;
    }
    cartManager.clear();
    renderCart();
    showFeedback("Carrito vaciado correctamente.");
  });

  // Simular compra (solo mensaje visual, no alert)
  checkoutBtn.addEventListener("click", () => {
    if (cartManager.items.length === 0) {
      showFeedback("Agrega al menos una galleta antes de simular la compra.", true);
      return;
    }
    const totals = cartManager.getTotals();
    showFeedback(
      `Compra simulada. Total a pagar: $${totals.total.toFixed(2)} (guardado en tu navegador).`
    );
  });

  // ---- Inicialización ----
  cartManager.loadFromStorage();
  renderProducts();
  renderCart();
});
