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
  openQuoteBtn: document.getElementById("open-quote-btn"),
  socialLinks: document.getElementById("social-contact-links"),
  quoteModal: document.getElementById("quote-modal"),
  closeQuoteBtn: document.getElementById("close-quote-btn"),
  quoteForm: document.getElementById("quote-form"),
  quoteName: document.getElementById("quote-name"),
  quoteIdea: document.getElementById("quote-idea"),
  quoteDetails: document.getElementById("quote-details"),
  quotePreviewCard: document.getElementById("quote-preview-card"),
  qpName: document.getElementById("qp-name"),
  qpIdea: document.getElementById("qp-idea"),
  qpDetailsWrap: document.getElementById("qp-details-wrap"),
  qpDetails: document.getElementById("qp-details"),
  toggleQuotePreviewBtn: document.getElementById("toggle-quote-preview-btn"),
  copyQuoteBtn: document.getElementById("copy-quote-btn"),
  quoteWaBtn: document.getElementById("quote-wa-btn"),
  modal: document.getElementById("product-modal"),
  closeModalBtn: document.getElementById("close-modal-btn"),
  modalImgWrap: document.getElementById("modal-img-wrap"),
  modalImg: document.getElementById("modal-img"),
  modalPrevBtn: document.getElementById("modal-prev-btn"),
  modalNextBtn: document.getElementById("modal-next-btn"),
  modalCounter: document.getElementById("modal-counter"),
  modalThumbs: document.getElementById("modal-thumbs"),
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
    : [{ nombre: "Estándar", precio: product.precio_base ?? null }];
  const idx = state.selectedVariants[product.id] ?? 0;
  return vars[idx] || vars[0];
}

function formatPriceLabel(precio) {
  return precio === null || precio === undefined ? "Por cotizar" : `${state.symbol}${precio}`;
}

function getCartSummary() {
  let total = 0;
  let hasUnpriced = false;
  let count = 0;
  state.cart.forEach((item) => {
    count += item.qty;
    if (item.precio === null || item.precio === undefined) {
      hasUnpriced = true;
    } else {
      total += item.precio * item.qty;
    }
  });
  let totalLabel = `${state.symbol}${total}`;
  if (hasUnpriced && total > 0) {
    totalLabel = `${state.symbol}${total} + por cotizar`;
  } else if (hasUnpriced) {
    totalLabel = "Por cotizar";
  }
  return { count, total, hasUnpriced, totalLabel };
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
    list = [...list].sort((a, b) => (a.precio_base ?? Infinity) - (b.precio_base ?? Infinity));
  } else if (state.sort === "price-desc") {
    list = [...list].sort((a, b) => (b.precio_base ?? -1) - (a.precio_base ?? -1));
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

    const gallery = Array.isArray(p.imagenes_galeria) && p.imagenes_galeria.length > 1
      ? p.imagenes_galeria
      : null;

    let cardIdx = 0;
    if (gallery && typeof activeVar.slide === "number") {
      cardIdx = Math.max(0, Math.min(activeVar.slide, gallery.length - 1));
    }
    const initialCardSrc = gallery ? gallery[cardIdx] : p.imagen_local;
    const hasImage = Boolean(initialCardSrc);

    const imgWrap = document.createElement("div");
    imgWrap.className = "card-img-wrap";

    const imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "card-img-btn";
    const imgInner = hasImage
      ? `<img src="${initialCardSrc}" alt="${p.nombre}" loading="lazy" />`
      : `<div class="img-placeholder"><span class="ph-icon">📷</span><span class="ph-label">Foto pendiente</span></div>`;
    imgBtn.innerHTML = `
      ${imgInner}
      ${p.personalizable ? '<span class="card-pers">Personalizable</span>' : ""}
      ${gallery ? `<span class="card-photos">📷 ${cardIdx + 1} / ${gallery.length}</span>` : ""}
    `;
    imgBtn.addEventListener("click", () => openModal(p, cardIdx));
    imgWrap.appendChild(imgBtn);

    if (gallery) {
      const cardImg = imgBtn.querySelector("img");
      const badge = imgBtn.querySelector(".card-photos");
      const setCardSlide = (nextIdx) => {
        cardIdx = (nextIdx + gallery.length) % gallery.length;
        cardImg.src = gallery[cardIdx];
        badge.textContent = `📷 ${cardIdx + 1} / ${gallery.length}`;
      };
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "gallery-nav prev";
      prev.setAttribute("aria-label", "Foto anterior");
      prev.textContent = "‹";
      prev.addEventListener("click", (e) => {
        e.stopPropagation();
        setCardSlide(cardIdx - 1);
      });

      const next = document.createElement("button");
      next.type = "button";
      next.className = "gallery-nav next";
      next.setAttribute("aria-label", "Foto siguiente");
      next.textContent = "›";
      next.addEventListener("click", (e) => {
        e.stopPropagation();
        setCardSlide(cardIdx + 1);
      });

      let startX = 0;
      imgWrap.addEventListener("touchstart", (e) => {
        startX = e.changedTouches[0].clientX;
      }, { passive: true });
      imgWrap.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 36) setCardSlide(dx < 0 ? cardIdx + 1 : cardIdx - 1);
      }, { passive: true });

      imgWrap.append(prev, next);
    }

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
      const samePrice = new Set(p.variantes.map((v) => v.precio)).size === 1;
      const vGroup = document.createElement("div");
      vGroup.className = "variant-group";
      p.variantes.forEach((v, idx) => {
        const vb = document.createElement("button");
        vb.type = "button";
        vb.className = "variant-btn" + ((state.selectedVariants[p.id] ?? 0) === idx ? " active" : "");
        vb.textContent = samePrice ? v.nombre : `${v.nombre} (${state.symbol}${v.precio})`;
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
    const isQuote = activeVar.precio === null || activeVar.precio === undefined;
    priceEl.className = "price-badge" + (isQuote ? " price-quote" : "");
    priceEl.textContent = formatPriceLabel(activeVar.precio);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-primary";
    addBtn.textContent = "+ Agregar";
    addBtn.addEventListener("click", () => addToCart(p, activeVar));

    foot.appendChild(priceEl);
    foot.appendChild(addBtn);
    body.appendChild(foot);

    card.appendChild(imgWrap);
    card.appendChild(body);
    els.grid.appendChild(card);
  });
}

let modalGallery = [];
let modalGalleryIndex = 0;

function setModalSlide(idx) {
  if (!modalGallery.length) return;
  modalGalleryIndex = (idx + modalGallery.length) % modalGallery.length;
  els.modalImg.src = modalGallery[modalGalleryIndex];
  els.modalCounter.textContent = `${modalGalleryIndex + 1} / ${modalGallery.length}`;
  const thumbs = els.modalThumbs.querySelectorAll(".modal-thumb");
  thumbs.forEach((el, i) => {
    const active = i === modalGalleryIndex;
    el.classList.toggle("active", active);
    if (active) el.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  });
}

function openModal(product, initialIdx = 0) {
  state.modalProduct = product;
  modalGallery = Array.isArray(product.imagenes_galeria) && product.imagenes_galeria.length > 1
    ? product.imagenes_galeria
    : (product.imagen_local ? [product.imagen_local] : []);
  modalGalleryIndex = Math.max(0, Math.min(initialIdx, Math.max(0, modalGallery.length - 1)));
  const existingPh = els.modalImgWrap.querySelector(".img-placeholder");
  if (existingPh) existingPh.remove();

  if (modalGallery.length) {
    els.modalImg.classList.remove("hidden");
    els.modalImg.src = modalGallery[modalGalleryIndex];
    els.modalImg.alt = product.nombre;
  } else {
    els.modalImg.classList.add("hidden");
    els.modalImg.removeAttribute("src");
    const ph = document.createElement("div");
    ph.className = "img-placeholder";
    ph.innerHTML = '<span class="ph-icon">📷</span><span class="ph-label">Foto pendiente</span>';
    els.modalImgWrap.prepend(ph);
  }
  els.modalThumbs.innerHTML = "";

  const hasMulti = modalGallery.length > 1;
  els.modalPrevBtn.classList.toggle("hidden", !hasMulti);
  els.modalNextBtn.classList.toggle("hidden", !hasMulti);
  els.modalCounter.classList.toggle("hidden", !hasMulti);

  if (hasMulti) {
    modalGallery.forEach((src, idx) => {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = "modal-thumb" + (idx === modalGalleryIndex ? " active" : "");
      tb.innerHTML = `<img src="${src}" alt="${product.nombre} (${idx + 1})" />`;
      tb.addEventListener("click", () => setModalSlide(idx));
      els.modalThumbs.appendChild(tb);
    });
    els.modalCounter.textContent = `${modalGalleryIndex + 1} / ${modalGallery.length}`;
    els.modalThumbs.classList.remove("hidden");
  } else {
    els.modalThumbs.classList.add("hidden");
  }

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
  els.modalPrice.textContent = formatPriceLabel(activeVar.precio);
  els.modalVariants.innerHTML = "";

  if (p.variantes && p.variantes.length > 1) {
    const samePrice = new Set(p.variantes.map((v) => v.precio)).size === 1;
    p.variantes.forEach((v, idx) => {
      const vb = document.createElement("button");
      vb.type = "button";
      vb.className = "variant-btn" + ((state.selectedVariants[p.id] ?? 0) === idx ? " active" : "");
      vb.textContent = samePrice ? v.nombre : `${v.nombre} — ${state.symbol}${v.precio}`;
      vb.addEventListener("click", () => {
        state.selectedVariants[p.id] = idx;
        if (typeof v.slide === "number" && modalGallery.length > 1) {
          setModalSlide(v.slide);
        }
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
    const subTxt = item.precio === null || item.precio === undefined ? "Por cotizar" : `${state.symbol}${item.precio * item.qty}`;
    lines.push(`- ${item.qty}x ${item.id} ${item.nombre}${varLabel} — ${subTxt}`);
  });
  const { total, hasUnpriced, totalLabel } = getCartSummary();
  const moneda = hasUnpriced && total === 0 ? "" : ` ${state.config?.negocio?.moneda || "pesos"}`;
  lines.push(`*Total estimado:* ${totalLabel}${moneda}`);
  const cname = els.customerName.value.trim();
  const cnotes = els.customerNotes.value.trim();
  if (cname) lines.push(`Nombre: ${cname}`);
  if (cnotes) lines.push(`Detalles/colores: ${cnotes}`);
  return lines.join("\n");
}

function renderCart() {
  const { count, totalLabel } = getCartSummary();
  els.cartCount.textContent = count;
  els.cartTotal.textContent = totalLabel;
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
    const unitTxt = item.precio === null || item.precio === undefined ? "Por cotizar" : `${state.symbol}${item.precio} c/u`;
    const subTxt = item.precio === null || item.precio === undefined ? "Por cotizar" : `${state.symbol}${item.precio * item.qty}`;
    const thumbSrc = item.imagen || state.config?.negocio?.logo_local || "";
    row.innerHTML = `
      <img src="${thumbSrc}" alt="${item.nombre}" />
      <div class="cart-row-info">
        <span class="cart-row-code">${item.id}${varTxt}</span>
        <div class="cart-row-title">${item.nombre}</div>
        <div class="cart-row-sub">${unitTxt}</div>
        <div class="cart-row-bottom">
          <div class="qty-ctrl">
            <button type="button" data-act="dec">−</button>
            <span>${item.qty}</span>
            <button type="button" data-act="inc">+</button>
          </div>
          <span class="cart-row-subtotal">${subTxt}</span>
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
  const { count: totalCount, total, hasUnpriced, totalLabel } = getCartSummary();
  const now = new Date().toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });

  els.ticketMeta.innerHTML = `${now}<br/>${totalCount} ${totalCount === 1 ? "pieza" : "piezas"}`;
  els.ticketItems.innerHTML = "";

  state.cart.forEach((item) => {
    const card = document.createElement("div");
    card.className = "ticket-item";
    const varBadge = item.variante !== "Estándar"
      ? `<span class="ticket-var-pill">${item.variante}</span>`
      : "";
    const isUnpriced = item.precio === null || item.precio === undefined;
    const qtyTxt = isUnpriced ? `Cantidad: ${item.qty} · Por cotizar` : `Cantidad: ${item.qty} × ${state.symbol}${item.precio}`;
    const subTxt = isUnpriced ? "Por cotizar" : `${state.symbol}${item.precio * item.qty}`;
    const thumbSrc = item.imagen || state.config?.negocio?.logo_local || "";
    card.innerHTML = `
      <img src="${thumbSrc}" alt="${item.nombre}" />
      <div class="ticket-item-body">
        <div class="ticket-item-top">
          <span class="code-pill">${item.id}</span>
          ${varBadge}
        </div>
        <div class="ticket-item-name">${item.nombre}</div>
        <div class="ticket-item-foot">
          <span class="ticket-item-qty">${qtyTxt}</span>
          <span class="ticket-item-price">${subTxt}</span>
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

  const moneda = hasUnpriced && total === 0 ? "" : ` ${state.config?.negocio?.moneda || ""}`;
  els.ticketTotal.textContent = `${totalLabel}${moneda}`.trim();
  toggleCart(false);
  els.ticketModal.classList.remove("hidden");
}

function closeTicketModal() {
  els.ticketModal.classList.add("hidden");
}

function buildQuoteText() {
  const name = els.quoteName.value.trim();
  const idea = els.quoteIdea.value.trim();
  const details = els.quoteDetails.value.trim();
  const lines = [`Hola *${state.config?.negocio?.nombre || "Bua Maker 3D"}*, me gustaría cotizar:`];
  if (idea) lines.push(`- Diseño / producto: ${idea}`);
  if (details) lines.push(`- Colores / detalles: ${details}`);
  if (name) lines.push(`- Mi nombre: ${name}`);
  return lines.join("\n");
}

function updateQuoteContacts() {
  const neg = state.config?.negocio || {};
  const waPhone = (neg.whatsapp || "").replace(/\D/g, "");
  if (waPhone) {
    els.quoteWaBtn.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(buildQuoteText())}`;
    els.quoteWaBtn.classList.remove("hidden");
  } else {
    els.quoteWaBtn.classList.add("hidden");
  }
}

function renderSocialLinks() {
  const neg = state.config?.negocio || {};
  const links = [];
  const waPhone = (neg.whatsapp || "").replace(/\D/g, "");
  if (waPhone) links.push({ label: "WhatsApp", href: `https://wa.me/${waPhone}` });
  if (neg.instagram) {
    const ig = neg.instagram.startsWith("http")
      ? neg.instagram
      : `https://instagram.com/${neg.instagram.replace(/^@/, "")}`;
    links.push({ label: "Instagram", href: ig });
  }
  if (neg.facebook) {
    const fb = neg.facebook.startsWith("http") ? neg.facebook : `https://facebook.com/${neg.facebook}`;
    links.push({ label: "Facebook", href: fb });
  }
  els.socialLinks.innerHTML = "";
  if (links.length) {
    links.forEach((l) => {
      const a = document.createElement("a");
      a.className = "social-pill";
      a.href = l.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = l.label;
      els.socialLinks.appendChild(a);
    });
    els.socialLinks.classList.remove("hidden");
  } else {
    els.socialLinks.classList.add("hidden");
  }
}

function openQuoteModal() {
  els.quoteForm.classList.remove("hidden");
  els.quotePreviewCard.classList.add("hidden");
  els.toggleQuotePreviewBtn.textContent = "📸 Ver limpio para captura";
  updateQuoteContacts();
  els.quoteModal.classList.remove("hidden");
}

function closeQuoteModal() {
  els.quoteModal.classList.add("hidden");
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
    state.products = (cat.productos || []).filter((p) => p.activo_tienda_online);

    els.footerCount.textContent = `${state.products.length} diseños en catálogo`;
    renderSocialLinks();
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
els.modalPrevBtn.addEventListener("click", () => setModalSlide(modalGalleryIndex - 1));
els.modalNextBtn.addEventListener("click", () => setModalSlide(modalGalleryIndex + 1));
let modalTouchStartX = 0;
els.modalImgWrap.addEventListener("touchstart", (e) => {
  modalTouchStartX = e.changedTouches[0].clientX;
}, { passive: true });
els.modalImgWrap.addEventListener("touchend", (e) => {
  if (modalGallery.length <= 1) return;
  const dx = e.changedTouches[0].clientX - modalTouchStartX;
  if (Math.abs(dx) > 36) setModalSlide(dx < 0 ? modalGalleryIndex + 1 : modalGalleryIndex - 1);
}, { passive: true });
document.addEventListener("keydown", (e) => {
  if (els.modal.classList.contains("hidden") || modalGallery.length <= 1) return;
  if (e.key === "ArrowLeft") setModalSlide(modalGalleryIndex - 1);
  if (e.key === "ArrowRight") setModalSlide(modalGalleryIndex + 1);
});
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
els.openQuoteBtn.addEventListener("click", openQuoteModal);
els.closeQuoteBtn.addEventListener("click", closeQuoteModal);
els.quoteModal.addEventListener("click", (e) => {
  if (e.target === els.quoteModal) closeQuoteModal();
});
els.toggleQuotePreviewBtn.addEventListener("click", () => {
  const isShowingPreview = !els.quotePreviewCard.classList.contains("hidden");
  if (!isShowingPreview) {
    const idea = els.quoteIdea.value.trim();
    if (!idea) {
      showToast("Escribe primero qué diseño o producto quieres cotizar");
      return;
    }
    const name = els.quoteName.value.trim();
    const details = els.quoteDetails.value.trim();
    els.qpName.textContent = name || "Sin especificar";
    els.qpIdea.textContent = idea;
    if (details) {
      els.qpDetails.textContent = details;
      els.qpDetailsWrap.classList.remove("hidden");
    } else {
      els.qpDetailsWrap.classList.add("hidden");
    }
    els.quoteForm.classList.add("hidden");
    els.quotePreviewCard.classList.remove("hidden");
    els.toggleQuotePreviewBtn.textContent = "✏️ Editar datos";
  } else {
    els.quoteForm.classList.remove("hidden");
    els.quotePreviewCard.classList.add("hidden");
    els.toggleQuotePreviewBtn.textContent = "📸 Ver limpio para captura";
  }
});
els.copyQuoteBtn.addEventListener("click", async () => {
  if (!els.quoteIdea.value.trim()) {
    showToast("Escribe primero qué diseño o producto quieres cotizar");
    return;
  }
  await navigator.clipboard.writeText(buildQuoteText());
  showToast("Texto de cotización copiado");
});
[els.quoteName, els.quoteIdea, els.quoteDetails].forEach((el) =>
  el.addEventListener("input", updateQuoteContacts)
);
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
