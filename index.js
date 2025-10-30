// ===== Config =====
const IVA = 0.16;
const CUPONES_VALIDOS = ["SWEET10", "YUMMY5"]; // 10% o $5 mxn

// Catálogo de galletas (precio por pieza)
const catalogo = [
  { codigo: "CHOCO",  nombre: "Choco Chips",            precio: 25 },
  { codigo: "DOBLE",  nombre: "Doble Chocolate",        precio: 28 },
  { codigo: "AVENA",  nombre: "Avena con Pasas",        precio: 22 },
  { codigo: "REDV",   nombre: "Red Velvet",             precio: 30 },
  { codigo: "MM",     nombre: "M&M's",                   precio: 27 },
  { codigo: "NUEZ",   nombre: "Mantequilla con Nuez",   precio: 26 }
];

let carrito = [];

// ===== 1) Entrada: armar carrito =====
function capturarCarrito() {
  alert(
    "Bienvenido a la Bakery.\n" +
    "Códigos: CHOCO, DOBLE, AVENA, REDV, MM, NUEZ.\n" +
    "Deja vacío para terminar."
  );

  while (true) {
    const cod = prompt("Código de galleta (ej: CHOCO) o vacío para finalizar:");
    if (!cod) break;

    const prod = catalogo.find(p => p.codigo === cod.toUpperCase());
    if (!prod) {
      alert("Código inválido. Intenta de nuevo.");
      continue;
    }

    const qty = Number(prompt(`¿Cuántas "${prod.nombre}"? Precio $${prod.precio} c/u`));
    if (!Number.isFinite(qty) || qty <= 0) {
      alert("Cantidad inválida.");
      continue;
    }

    carrito.push({ ...prod, cantidad: qty });
    if (!confirm("¿Agregar otra galleta?")) break;
  }
}

// ===== 2) Proceso: totales =====
function calcularTotales(cuponIngresado) {
  let subtotal = 0;
  for (const item of carrito) subtotal += item.precio * item.cantidad;

  let descuento = 0;
  if (cuponIngresado) {
    const c = cuponIngresado.toUpperCase().trim();
    if (c === "SWEET10") descuento = subtotal * 0.10; 
    else if (c === "YUMMY5") descuento = 5;           
  }

  const base = Math.max(subtotal - descuento, 0);
  const iva = base * IVA;
  const total = base + iva;
  return { subtotal, descuento, iva, total };
}

// ===== 3) Salida: resumen =====
function mostrarResumen(tot) {
  console.clear();
  console.log("=== RESUMEN DE COMPRA – BAKERY ===");
  carrito.forEach(i =>
    console.log(`${i.nombre} x${i.cantidad}  $${i.precio} c/u  => $${(i.precio * i.cantidad).toFixed(2)}`)
  );
  console.log("----------------------------------");
  console.log(`Subtotal:  $${tot.subtotal.toFixed(2)}`);
  console.log(`Descuento: $${tot.descuento.toFixed(2)}`);
  console.log(`IVA:       $${tot.iva.toFixed(2)}`);
  console.log(`TOTAL:     $${tot.total.toFixed(2)}`);

  alert(
    "Resumen:\n" +
    `Subtotal:  $${tot.subtotal.toFixed(2)}\n` +
    `Descuento: $${tot.descuento.toFixed(2)}\n` +
    `IVA:       $${tot.iva.toFixed(2)}\n` +
    `TOTAL:     $${tot.total.toFixed(2)}`
  );
}

// ===== 4) Orquestador =====
function ejecutarSimulador() {
  capturarCarrito();
  if (carrito.length === 0) {
    alert("No agregaste galletas. Fin.");
    return;
  }

  const usarCupon = confirm("¿Quieres aplicar un cupón? (SWEET10 ó YUMMY5)");
  const cupon = usarCupon ? prompt("Ingresa cupón:") : "";
  const tot = calcularTotales(cupon);
  mostrarResumen(tot);
}

ejecutarSimulador();
