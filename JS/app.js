// ===============================
// Datos base y configuración
// ===============================

const IVA = 0.16;
const STORAGE_KEY = "bakeryCart";

// Referencias al DOM
const productListEl       = document.getElementById("product-list");
const cartBodyEl          = document.getElementById("cart-body");
const cartTableEl         = document.getElementById("cart-table");
const cartEmptyMessageEl  = document.getElementById("cart-empty-message");

const subtotalValueEl     = document.getElementById("subtotal-value");
const ivaValueEl          = document.getElementById("iva-value");
const totalValueEl        = document.getElementById("total-value");

const clearCartBtn        = document.getElementById("clear-cart-btn");
const checkoutBtn         = document.getElementById("checkout-btn");
const feedbackEl          = document.getElementById("feedback");

// Catálogo de galletas
let products = [];

// ===============================
// Cargar catálogo desde JSON con fetch
// ===============================

function loadProducts() {
  return fetch("/JS/data/products.json")
    .then(response => {
      if (!response.ok) {
        throw new Error("No se pudo cargar el catálogo");
      }
      return response.json();
    })
    .then(data => {
      if (Array.isArray(data)) {
        products = data;
      } else {
        products = [];
      }
    })
    .catch(() => {
      
      products = [];
    });
}

// ===============================
// Objeto encargado de manejar el carrito
// ===============================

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
      
      this.items = [];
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
// Render de productos
// ===============================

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

// ===============================
// Render del carrito
// ===============================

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

// ===============================
// Mensajes de feedback en la UI
// ===============================

function showFeedback(message, isError = false) {
  feedbackEl.textContent = message;
  feedbackEl.style.color = isError ? "#ef9a9a" : "#90caf9";
  if (!message) return;

  setTimeout(() => {
    feedbackEl.textContent = "";
  }, 3000);
}

// ===============================
// Eventos
// ===============================

// Click en "Agregar" (delegación en el contenedor)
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

// Vaciar carrito con SweetAlert
clearCartBtn.addEventListener("click", () => {
  if (cartManager.items.length === 0) {
    showFeedback("El carrito ya está vacío.");
    return;
  }

  Swal.fire({
    title: "¿Vaciar carrito?",
    text: "Se eliminarán todas las galletas agregadas.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#e53935",
    cancelButtonColor: "#424242"
  }).then(result => {
    if (result.isConfirmed) {
      cartManager.clear();
      renderCart();
      showFeedback("Carrito vaciado correctamente.");
    }
  });
});

// Simular compra con SweetAlert y vaciar carrito
checkoutBtn.addEventListener("click", () => {
  if (cartManager.items.length === 0) {
    showFeedback("Agrega al menos una galleta antes de simular la compra.", true);
    return;
  }

  const totals = cartManager.getTotals();

  Swal.fire({
    title: "¿Seguro que quieres simular la compra?",
    text: `Total a pagar: $${totals.total.toFixed(2)}.`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, simular compra",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#ff7043",
    cancelButtonColor: "#424242"
  }).then(result => {
    if (result.isConfirmed) {
      cartManager.clear();
      renderCart();
      showFeedback(
        `Compra simulada correctamente por $${totals.total.toFixed(2)} (guardado en tu navegador).`
      );
    }
  });
});

// ===============================
// Inicialización
// ===============================

loadProducts().then(() => {
  cartManager.loadFromStorage();
  renderProducts();
  renderCart();
});

