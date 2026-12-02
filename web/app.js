const state = {
  config: {},
  products: [],
  symbol: "$",
  activeCategory: "Todos",
  search: "",
  sort: "default",
  selectedVariants: {},
  cart: [],
  modalProduct: null,
};

const els = {
  brandLogo: document.getElementById("brand-logo"),
  brandName: document.getElementById("brand-name"),
  searchInput: document.getElementById("search-input"),
  filters: document.getElementById("category-filters"),
  sortSelect: document.getElementById("sort-select"),
  resultsMeta: document.getElementById("results-meta"),
  grid: document.getElementById("products-grid"),
  emptyState: document.getElementById("empty-state"),
  resetBtn: document.getElementById("reset-filters-btn"),
  footerCount: document.getElementById("footer-count"),
  cartCount: document.getElementById("cart-count"),
  openCartBtn: document.getElementById("open-cart-btn"),
  closeCartBtn: document.getElementById("close-cart-btn"),
  cartBackdrop: document.getElementById("cart-backdrop"),
  cartDrawer: document.getElementById("cart-drawer"),
  cartItems: document.getElementById("cart-items"),
  cartTotal: document.getElementById("cart-total"),
  customerName: document.getElementById("customer-name"),
  customerNotes: document.getElementById("customer-notes"),
  whatsappBtn: document.getElementById("whatsapp-btn"),
  screenshotViewBtn: document.getElementById("screenshot-view-btn"),
  copyOrderBtn: document.getElementById("copy-order-btn"),
  clearCartBtn: document.getElementById("clear-cart-btn"),
  ticketModal: document.getElementById("ticket-modal"),
  closeTicketBtn: document.getElementById("close-ticket-btn"),
  ticketMeta: document.getElementById("ticket-meta"),
  ticketItems: document.getElementById("ticket-items"),
  ticketExtra: document.getElementById("ticket-extra"),
  ticketTotal: document.getElementById("ticket-total"),
  modal: document.getElementById("product-modal"),
  closeModalBtn: document.getElementById("close-modal-btn"),
  modalImg: document.getElementById("modal-img"),
  modalCode: document.getElementById("modal-code"),
  modalTitle: document.getElementById("modal-title"),
  modalCat: document.getElementById("modal-cat"),
  modalNote: document.getElementById("modal-note"),
  modalVariants: document.getElementById("modal-variants"),
  modalPrice: document.getElementById("modal-price"),
  modalAddBtn: document.getElementById("modal-add-btn"),
  toast: document.getElementById("toast"),
};

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.toast.classList.add("hidden"), 2400);
}

function getMainCategory(catStr) {
  return (catStr || "Otros").split("/")[0].trim();
}

function getActiveVariant(product) {
  const vars = product.variantes && product.variantes.length
    ? product.variantes
    : [{ nombre: "Estándar", precio: product.precio_base || 0 }];
  const idx = state.selectedVariants[product.id] ?? 0;
  return vars[idx] || vars[0];
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  let list = state.products.filter((p) => {
    const mainCat = getMainCategory(p.categoria);
    const matchesCat = state.activeCategory === "Todos" || mainCat === state.activeCategory;
    const matchesQ =
      !q ||
      p.nombre.toLowerCase().includes(q) ||
      (p.nombre_original || "").toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      (p.categoria || "").toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  if (state.sort === "price-asc") {
    list = [...list].sort((a, b) => (a.precio_base || 0) - (b.precio_base || 0));
  } else if (state.sort === "price-desc") {
    list = [...list].sort((a, b) => (b.precio_base || 0) - (a.precio_base || 0));
  } else if (state.sort === "name-asc") {
    list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }
  return list;
}

function renderCategories() {
  const cats = ["Todos", ...new Set(state.products.map((p) => getMainCategory(p.categoria)))];
  els.filters.innerHTML = "";
  cats.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-pill" + (state.activeCategory === cat ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.activeCategory = cat;
      renderCategories();
      renderProducts();
    });
    els.filters.appendChild(btn);
  });
}

function renderProducts() {
  const list = getFilteredProducts();
  els.resultsMeta.textContent = `Mostrando ${list.length} de ${state.products.length} modelos disponibles`;
  els.grid.innerHTML = "";

  if (!list.length) {
    els.emptyState.classList.remove("hidden");
    return;
  }
  els.emptyState.classList.add("hidden");

  list.forEach((p) => {
    const activeVar = getActiveVariant(p);
    const card = document.createElement("article");
    card.className = "product-card";

    const imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "card-img-btn";
    imgBtn.innerHTML = `
      <img src="${p.imagen_local}" alt="${p.nombre}" loading="lazy" />
      ${p.personalizable ? '<span class="card-pers">Personalizable</span>' : ""}
    `;
    imgBtn.addEventListener("click", () => openModal(p));

    const body = document.createElement("div");
    body.className = "card-body";

    const topMeta = document.createElement("div");
    topMeta.className = "card-top-meta";
    topMeta.innerHTML = `
      <span class="code-pill">${p.id}</span>
      <span class="cat-label">${getMainCategory(p.categoria)}</span>
    `;

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = p.nombre;
    title.addEventListener("click", () => openModal(p));

    body.appendChild(topMeta);
    body.appendChild(title);

    if (p.variantes && p.variantes.length > 1) {
      const vGroup = document.createElement("div");
      vGroup.className = "variant-group";
      p.variantes.forEach((v, idx) => {
        const vb = document.createElement("button");
        vb.type = "button";
        vb.className = "variant-btn" + ((state.selectedVariants[p.id] ?? 0) === idx ? " active" : "");
        vb.textContent = `${v.nombre} (${state.symbol}${v.precio})`;
        vb.addEventListener("click", () => {
          state.selectedVariants[p.id] = idx;
          renderProducts();
        });
        vGroup.appendChild(vb);
      });
      body.appendChild(vGroup);
    }

    const foot = document.createElement("div");
    foot.className = "card-foot";

    const priceEl = document.createElement("span");
    priceEl.className = "price-badge";
    priceEl.textContent = `${state.symbol}${activeVar.precio}`;

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-primary";
    addBtn.textContent = "+ Agregar";
    addBtn.addEventListener("click", () => addToCart(p, activeVar));

    foot.appendChild(priceEl);
    foot.appendChild(addBtn);
    body.appendChild(foot);

    card.appendChild(imgBtn);
    card.appendChild(body);
    els.grid.appendChild(card);
  });
}

function openModal(product) {
  state.modalProduct = product;
  els.modalImg.src = product.imagen_local;
  els.modalImg.alt = product.nombre;
  els.modalCode.textContent = product.id;
  els.modalTitle.textContent = product.nombre;
  els.modalCat.textContent = product.categoria || "";

  if (product.notas_personalizacion) {
    els.modalNote.textContent = product.notas_personalizacion;
    els.modalNote.classList.remove("hidden");
  } else {
    els.modalNote.classList.add("hidden");
  }

  renderModalVariantState();
  els.modal.classList.remove("hidden");
}

function renderModalVariantState() {
  const p = state.modalProduct;
  if (!p) return;
  const activeVar = getActiveVariant(p);
  els.modalPrice.textContent = `${state.symbol}${activeVar.precio}`;
  els.modalVariants.innerHTML = "";

  if (p.variantes && p.variantes.length > 1) {
    p.variantes.forEach((v, idx) => {
      const vb = document.createElement("button");
      vb.type = "button";
      vb.className = "variant-btn" + ((state.selectedVariants[p.id] ?? 0) === idx ? " active" : "");
      vb.textContent = `${v.nombre} — ${state.symbol}${v.precio}`;
      vb.addEventListener("click", () => {
        state.selectedVariants[p.id] = idx;
        renderModalVariantState();
        renderProducts();
      });
      els.modalVariants.appendChild(vb);
    });
  }
}

function closeModal() {
  els.modal.classList.add("hidden");
  state.modalProduct = null;
}

function addToCart(product, variant) {
  const key = `${product.id}__${variant.nombre}`;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      key,
      id: product.id,
      nombre: product.nombre,
      variante: variant.nombre,
      precio: variant.precio,
      imagen: product.imagen_local,
      qty: 1,
    });
  }
  renderCart();
  showToast(`Agregado: ${product.nombre}`);
}

function buildOrderText() {
  const lines = [`Hola *${state.config?.negocio?.nombre || "Bua Maker 3D"}*, quiero pedir:`];
  state.cart.forEach((item) => {
    const varLabel = item.variante && item.variante !== "Estándar" ? ` (${item.variante})` : "";
    lines.push(`- ${item.qty}x ${item.id} ${item.nombre}${varLabel} — ${state.symbol}${item.precio * item.qty}`);
  });
  const total = state.cart.reduce((sum, i) => sum + i.precio * i.qty, 0);
  lines.push(`*Total estimado:* ${state.symbol}${total} ${state.config?.negocio?.moneda || "pesos"}`);
  const cname = els.customerName.value.trim();
  const cnotes = els.customerNotes.value.trim();
  if (cname) lines.push(`Nombre: ${cname}`);
  if (cnotes) lines.push(`Detalles/colores: ${cnotes}`);
  return lines.join("\n");
}

function renderCart() {
  const count = state.cart.reduce((s, i) => s + i.qty, 0);
  const total = state.cart.reduce((s, i) => s + i.precio * i.qty, 0);
  els.cartCount.textContent = count;
  els.cartTotal.textContent = `${state.symbol}${total}`;
  els.cartItems.innerHTML = "";

  if (!state.cart.length) {
    els.cartItems.innerHTML = '<div class="cart-empty">Tu lista está vacía. Agrega los modelos que te gusten del catálogo.</div>';
    els.whatsappBtn.classList.add("hidden");
    return;
  }

  state.cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    const varTxt = item.variante !== "Estándar" ? ` · ${item.variante}` : "";
    row.innerHTML = `
      <img src="${item.imagen}" alt="${item.nombre}" />
      <div class="cart-row-info">
        <span class="cart-row-code">${item.id}${varTxt}</span>
        <div class="cart-row-title">${item.nombre}</div>
        <div class="cart-row-sub">${state.symbol}${item.precio} c/u</div>
        <div class="cart-row-bottom">
          <div class="qty-ctrl">
            <button type="button" data-act="dec">−</button>
            <span>${item.qty}</span>
            <button type="button" data-act="inc">+</button>
          </div>
          <span class="cart-row-subtotal">${state.symbol}${item.precio * item.qty}</span>
        </div>
      </div>
    `;
    row.querySelector('[data-act="dec"]').addEventListener("click", () => {
      item.qty -= 1;
      if (item.qty <= 0) state.cart = state.cart.filter((x) => x.key !== item.key);
      renderCart();
    });
    row.querySelector('[data-act="inc"]').addEventListener("click", () => {
      item.qty += 1;
      renderCart();
    });
    els.cartItems.appendChild(row);
  });

  const waPhone = (state.config?.negocio?.whatsapp || "").replace(/\D/g, "");
  if (waPhone) {
    els.whatsappBtn.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(buildOrderText())}`;
    els.whatsappBtn.classList.remove("hidden");
  } else {
    els.whatsappBtn.classList.add("hidden");
  }
}

function toggleCart(open) {
  els.cartDrawer.classList.toggle("open", open);
  els.cartBackdrop.classList.toggle("hidden", !open);
}

function openTicketModal() {
  if (!state.cart.length) {
    showToast("Agrega al menos un modelo primero");
    return;
  }
  const totalCount = state.cart.reduce((s, i) => s + i.qty, 0);
  const total = state.cart.reduce((s, i) => s + i.precio * i.qty, 0);
  const now = new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });

  els.ticketMeta.innerHTML = `${now}<br/>${totalCount} ${totalCount === 1 ? "pieza" : "piezas"}`;
  els.ticketItems.innerHTML = "";

  state.cart.forEach((item) => {
    const card = document.createElement("div");
    card.className = "ticket-item";
    const varBadge = item.variante !== "Estándar"
      ? `<span class="ticket-var-pill">${item.variante}</span>`
      : "";
    card.innerHTML = `
      <img src="${item.imagen}" alt="${item.nombre}" />
      <div class="ticket-item-body">
        <div class="ticket-item-top">
          <span class="code-pill">${item.id}</span>
          ${varBadge}
        </div>
        <div class="ticket-item-name">${item.nombre}</div>
        <div class="ticket-item-foot">
          <span class="ticket-item-qty">Cantidad: ${item.qty} × ${state.symbol}${item.precio}</span>
          <span class="ticket-item-price">${state.symbol}${item.precio * item.qty}</span>
        </div>
      </div>
    `;
    els.ticketItems.appendChild(card);
  });

  const cname = els.customerName.value.trim();
  const cnotes = els.customerNotes.value.trim();
  els.ticketExtra.innerHTML = "";
  if (cname || cnotes) {
    if (cname) {
      const d = document.createElement("div");
      const b = document.createElement("strong");
      b.textContent = "Cliente: ";
      d.append(b, document.createTextNode(cname));
      els.ticketExtra.appendChild(d);
    }
    if (cnotes) {
      const d = document.createElement("div");
      const b = document.createElement("strong");
      b.textContent = "Colores / detalles: ";
      d.append(b, document.createTextNode(cnotes));
      els.ticketExtra.appendChild(d);
    }
    els.ticketExtra.classList.remove("hidden");
  } else {
    els.ticketExtra.classList.add("hidden");
  }

  els.ticketTotal.textContent = `${state.symbol}${total} ${state.config?.negocio?.moneda || ""}`.trim();
  toggleCart(false);
  els.ticketModal.classList.remove("hidden");
}

function closeTicketModal() {
  els.ticketModal.classList.add("hidden");
}

async function init() {
  try {
    const [cfgRes, catRes] = await Promise.all([
      fetch("datos/configuracion.json"),
      fetch("datos/catalogo_precios.json"),
    ]);
    state.config = await cfgRes.json();
    const cat = await catRes.json();

    state.symbol = state.config?.negocio?.simbolo_moneda || "$";
    if (state.config?.negocio?.nombre) {
      els.brandName.textContent = state.config.negocio.nombre;
    }
    state.products = (cat.productos || []).filter((p) => p.activo_tienda_online && p.precio_base !== null);

    els.footerCount.textContent = `${state.products.length} diseños en catálogo`;
    renderCategories();
    renderProducts();
    renderCart();
  } catch (err) {
    els.resultsMeta.textContent = "Error al cargar el catálogo.";
    console.error(err);
  }
}

els.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderProducts();
});
els.sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
});
els.resetBtn.addEventListener("click", () => {
  state.activeCategory = "Todos";
  state.search = "";
  els.searchInput.value = "";
  renderCategories();
  renderProducts();
});
els.openCartBtn.addEventListener("click", () => toggleCart(true));
els.closeCartBtn.addEventListener("click", () => toggleCart(false));
els.cartBackdrop.addEventListener("click", () => toggleCart(false));
els.closeModalBtn.addEventListener("click", closeModal);
els.modal.addEventListener("click", (e) => {
  if (e.target === els.modal) closeModal();
});
els.modalAddBtn.addEventListener("click", () => {
  if (state.modalProduct) {
    addToCart(state.modalProduct, getActiveVariant(state.modalProduct));
    closeModal();
  }
});
els.clearCartBtn.addEventListener("click", () => {
  state.cart = [];
  renderCart();
});
els.screenshotViewBtn.addEventListener("click", openTicketModal);
els.closeTicketBtn.addEventListener("click", closeTicketModal);
els.ticketModal.addEventListener("click", (e) => {
  if (e.target === els.ticketModal) closeTicketModal();
});
els.copyOrderBtn.addEventListener("click", async () => {
  if (!state.cart.length) {
    showToast("Agrega al menos un modelo primero");
    return;
  }
  await navigator.clipboard.writeText(buildOrderText());
  showToast("Resumen del pedido copiado");
});
[els.customerName, els.customerNotes].forEach((el) =>
  el.addEventListener("input", () => {
    const waPhone = (state.config?.negocio?.whatsapp || "").replace(/\D/g, "");
    if (waPhone && state.cart.length) {
      els.whatsappBtn.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(buildOrderText())}`;
    }
  })
);

init();
