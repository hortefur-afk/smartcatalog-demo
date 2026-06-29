/* ============================================================
   SmartCatalog PRO — Lógica de la aplicación
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Estado ---------- */
  const LS_KEYS = {
    cart: "scpro_cart",
    fav: "scpro_fav",
    tutorial: "scpro_tutorial_done",
  };

  const state = {
    cart: loadJSON(LS_KEYS.cart, {}),      // { productId: qty }
    favorites: loadJSON(LS_KEYS.fav, []),  // [productId]
    category: "all",
    query: "",
    view: "catalog",
  };

  /* ---------- Helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }
  function loadJSON(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save() {
    localStorage.setItem(LS_KEYS.cart, JSON.stringify(state.cart));
    localStorage.setItem(LS_KEYS.fav, JSON.stringify(state.favorites));
  }
  function money(n) {
    return CONFIG.currency + n.toLocaleString("es-CO");
  }
  function getProduct(id) { return PRODUCTS.find((p) => p.id === id); }
  function catName(id) { return (CATEGORIES.find((c) => c.id === id) || {}).name || ""; }

  /* ---------- Cart helpers ---------- */
  function cartCount() {
    return Object.values(state.cart).reduce((a, b) => a + b, 0);
  }
  function cartTotal() {
    return Object.entries(state.cart).reduce((sum, [id, qty]) => {
      const p = getProduct(Number(id));
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }
  function cartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => ({ product: getProduct(Number(id)), qty }))
      .filter((e) => e.product);
  }

  /* ============================================================
     ARRANQUE: splash -> (tutorial?) -> app
     ============================================================ */
  function boot() {
    setTimeout(() => {
      $("#splash").classList.add("hidden");
      if (!localStorage.getItem(LS_KEYS.tutorial)) {
        startTutorial();
      } else {
        showApp();
      }
    }, 2200);
  }

  /* ============================================================
     TUTORIAL
     ============================================================ */
  let tutStep = 0;
  function startTutorial() {
    const slides = $("#tutorialSlides");
    const dots = $("#tutorialDots");
    slides.innerHTML = TUTORIAL_STEPS.map((s, i) => `
      <div class="tutorial__slide ${i === 0 ? "is-active" : ""}" data-idx="${i}">
        <div class="tutorial__art">${s.icon}</div>
        <h2>${s.title}</h2>
        <p>${s.text}</p>
      </div>`).join("");
    dots.innerHTML = TUTORIAL_STEPS.map((_, i) => `<i class="${i === 0 ? "is-active" : ""}"></i>`).join("");
    tutStep = 0;
    updateTutorial();
    $("#tutorial").classList.remove("hidden");
  }

  function updateTutorial() {
    $$(".tutorial__slide").forEach((s, i) => s.classList.toggle("is-active", i === tutStep));
    $$("#tutorialDots i").forEach((d, i) => d.classList.toggle("is-active", i === tutStep));
    $("#tutorialPrev").style.visibility = tutStep === 0 ? "hidden" : "visible";
    $("#tutorialNext").textContent = tutStep === TUTORIAL_STEPS.length - 1 ? "¡Empezar!" : "Siguiente";
  }

  function endTutorial() {
    localStorage.setItem(LS_KEYS.tutorial, "1");
    $("#tutorial").classList.add("hidden");
    showApp();
  }

  /* ============================================================
     MOSTRAR APP
     ============================================================ */
  function showApp() {
    $("#main").classList.remove("hidden");
    $("#tabbar").classList.remove("hidden");
    renderCategories();
    renderProducts();
    updateBadges();
  }

  /* ============================================================
     RENDER: categorías
     ============================================================ */
  function renderCategories() {
    $("#catList").innerHTML = CATEGORIES.map((c) => `
      <button class="cat ${c.id === state.category ? "is-active" : ""}" data-cat="${c.id}">
        <span class="cat__bubble">${c.icon}</span>
        <span class="cat__name">${c.name}</span>
      </button>`).join("");
  }

  /* ============================================================
     RENDER: productos (catálogo)
     ============================================================ */
  function filteredProducts() {
    const q = state.query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const okCat = state.category === "all" || p.cat === state.category;
      const okQ = !q || p.name.toLowerCase().includes(q) || catName(p.cat).toLowerCase().includes(q);
      return okCat && okQ;
    });
  }

  function productCardHTML(p) {
    const inCart = state.cart[p.id] || 0;
    const isFav = state.favorites.includes(p.id);
    const tag = p.tag && TAGS[p.tag];
    const tagHTML = tag ? `<span class="tag ${tag.cls}">${tag.label}</span>` : "";
    const oldHTML = p.oldPrice ? `<span class="card__old">${money(p.oldPrice)}</span>` : "";

    const actionHTML = inCart > 0
      ? `<div class="qty" data-qty="${p.id}">
           <button data-dec="${p.id}">−</button>
           <span>${inCart}</span>
           <button data-inc="${p.id}">+</button>
         </div>`
      : `<button class="card__add" data-add="${p.id}">＋ Agregar</button>`;

    return `
      <article class="card">
        <div class="card__media" data-open="${p.id}">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
          <div class="card__tags">${tagHTML}</div>
          <button class="card__fav ${isFav ? "is-active" : ""}" data-fav="${p.id}" aria-label="Favorito">${isFav ? "❤️" : "🤍"}</button>
        </div>
        <div class="card__body">
          <span class="card__cat">${catName(p.cat)}</span>
          <h4 class="card__name" data-open="${p.id}">${p.name}</h4>
          <div class="card__rating">★ ${p.rating.toFixed(1)}</div>
          <div class="card__price-row">
            <span class="card__price">${money(p.price)}</span>
            ${oldHTML}
          </div>
          ${actionHTML}
        </div>
      </article>`;
  }

  function renderProducts() {
    const list = filteredProducts();
    const grid = $("#productGrid");
    const empty = $("#emptyState");

    grid.innerHTML = list.map(productCardHTML).join("");
    empty.classList.toggle("hidden", list.length > 0);

    $("#sectionTitle").textContent = state.query
      ? `Resultados de "${state.query}"`
      : state.category === "all" ? "Todos los productos" : catName(state.category);
    $("#resultCount").textContent = `${list.length} producto${list.length === 1 ? "" : "s"}`;
  }

  /* ============================================================
     RENDER: favoritos
     ============================================================ */
  function renderFavorites() {
    const favs = PRODUCTS.filter((p) => state.favorites.includes(p.id));
    $("#favGrid").innerHTML = favs.map(productCardHTML).join("");
    $("#favEmpty").classList.toggle("hidden", favs.length > 0);
  }

  /* ============================================================
     RENDER: carrito
     ============================================================ */
  function renderCart() {
    const entries = cartEntries();
    const box = $("#cartItems");

    if (entries.length === 0) {
      box.innerHTML = "";
      $("#cartEmpty").classList.remove("hidden");
      $("#cartFoot").classList.add("hidden");
    } else {
      $("#cartEmpty").classList.add("hidden");
      $("#cartFoot").classList.remove("hidden");
      box.innerHTML = entries.map(({ product: p, qty }) => `
        <div class="cart-item">
          <img class="cart-item__img" src="${p.img}" alt="${p.name}" />
          <div class="cart-item__info">
            <div class="cart-item__name">${p.name}</div>
            <div class="cart-item__price">${money(p.price * qty)}</div>
            <div class="cart-item__ctrl">
              <button data-dec="${p.id}">−</button>
              <span>${qty}</span>
              <button data-inc="${p.id}">+</button>
            </div>
          </div>
          <button class="cart-item__remove" data-remove="${p.id}">🗑️</button>
        </div>`).join("");
    }
    $("#cartTotal").textContent = money(cartTotal());
  }

  /* ============================================================
     BADGES
     ============================================================ */
  function updateBadges() {
    const c = cartCount();
    const f = state.favorites.length;
    const cb = $("#cartBadge"), fb = $("#favBadge");
    setBadge(cb, c);
    setBadge(fb, f);
  }
  function setBadge(el, n) {
    el.textContent = n;
    el.style.display = n > 0 ? "grid" : "none";
    el.classList.remove("is-bump");
    void el.offsetWidth;
    el.classList.add("is-bump");
  }

  /* ============================================================
     ACCIONES: carrito / favoritos
     ============================================================ */
  function addToCart(id) {
    state.cart[id] = (state.cart[id] || 0) + 1;
    afterCartChange();
    toast("Agregado al carrito 🛒");
  }
  function incItem(id) { state.cart[id] = (state.cart[id] || 0) + 1; afterCartChange(); }
  function decItem(id) {
    if (!state.cart[id]) return;
    state.cart[id] -= 1;
    if (state.cart[id] <= 0) delete state.cart[id];
    afterCartChange();
  }
  function removeItem(id) { delete state.cart[id]; afterCartChange(); toast("Producto eliminado"); }

  function afterCartChange() {
    save();
    updateBadges();
    renderProducts();
    if (state.view === "favorites") renderFavorites();
    renderCart();
    refreshModalIfOpen();
  }

  function toggleFav(id) {
    const i = state.favorites.indexOf(id);
    if (i >= 0) { state.favorites.splice(i, 1); toast("Quitado de favoritos"); }
    else { state.favorites.push(id); toast("Añadido a favoritos ❤️"); }
    save();
    updateBadges();
    renderProducts();
    if (state.view === "favorites") renderFavorites();
    refreshModalIfOpen();
  }

  /* ============================================================
     NAVEGACIÓN entre vistas
     ============================================================ */
  function switchView(view) {
    state.view = view;
    $("#view-catalog").classList.toggle("hidden", view !== "catalog");
    $("#view-favorites").classList.toggle("hidden", view !== "favorites");
    $$(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === view));
    if (view === "favorites") renderFavorites();
    $("#main").scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ============================================================
     DRAWER carrito
     ============================================================ */
  function openCart() {
    renderCart();
    $("#overlay").classList.remove("hidden");
    $("#cartDrawer").classList.add("is-open");
    $$(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === "cart"));
  }
  function closeCart() {
    $("#cartDrawer").classList.remove("is-open");
    $("#overlay").classList.add("hidden");
    $$(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === state.view));
  }

  /* ============================================================
     MODAL detalle de producto
     ============================================================ */
  let openModalProductId = null;

  function openProduct(id) {
    const p = getProduct(id);
    if (!p) return;
    openModalProductId = id;
    $("#productModalCard").innerHTML = productDetailHTML(p);
    $("#productModal").classList.remove("hidden");
  }
  function closeProduct() {
    $("#productModal").classList.add("hidden");
    openModalProductId = null;
  }
  function refreshModalIfOpen() {
    if (openModalProductId != null && !$("#productModal").classList.contains("hidden")) {
      const p = getProduct(openModalProductId);
      if (p) $("#productModalCard").innerHTML = productDetailHTML(p);
    }
  }

  function productDetailHTML(p) {
    const inCart = state.cart[p.id] || 0;
    const isFav = state.favorites.includes(p.id);
    const tag = p.tag && TAGS[p.tag];
    const tagHTML = tag ? `<span class="tag ${tag.cls}">${tag.label}</span>` : "";
    const saveHTML = p.oldPrice
      ? `<span class="pd__save">-${Math.round((1 - p.price / p.oldPrice) * 100)}%</span>` : "";
    const oldHTML = p.oldPrice ? `<span class="pd__old">${money(p.oldPrice)}</span>` : "";

    const action = inCart > 0
      ? `<div class="qty" style="max-width:160px;margin:0 auto 4px;">
           <button data-dec="${p.id}">−</button><span>${inCart}</span><button data-inc="${p.id}">+</button>
         </div>
         <button class="btn btn--ghost btn--block" data-opencart="1">Ver carrito 🛒</button>`
      : `<button class="btn btn--primary btn--block" data-add="${p.id}">＋ Agregar al carrito</button>`;

    return `
      <div class="modal__head">
        <h3>Detalle</h3>
        <button class="icon-btn" data-closeproduct="1">✕</button>
      </div>
      <div class="modal__body">
        <div class="pd__media">
          <img src="${p.img}" alt="${p.name}" />
          <div class="pd__tags">${tagHTML}</div>
          <button class="card__fav ${isFav ? "is-active" : ""}" data-fav="${p.id}" style="top:12px;right:12px;">${isFav ? "❤️" : "🤍"}</button>
        </div>
        <div class="pd__body">
          <span class="pd__cat">${catName(p.cat)}</span>
          <h2 class="pd__name">${p.name}</h2>
          <div class="pd__rating">★ ${p.rating.toFixed(1)} · Valoración de clientes</div>
          <p class="pd__desc">${p.desc}</p>
          <div class="pd__price-row">
            <span class="pd__price">${money(p.price)}</span>
            ${oldHTML}${saveHTML}
          </div>
          ${action}
        </div>
      </div>`;
  }

  /* ============================================================
     CHECKOUT
     ============================================================ */
  function openCheckout() {
    if (cartCount() === 0) { toast("Tu carrito está vacío"); return; }
    const entries = cartEntries();
    $("#orderMini").innerHTML = entries.map(({ product: p, qty }) => `
      <div class="order-mini__row"><span>${qty}× ${p.name}</span><span>${money(p.price * qty)}</span></div>
    `).join("") + `<div class="order-mini__row" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px;">
      <span><b>Total</b></span><span><b>${money(cartTotal())}</b></span></div>`;
    $("#checkoutTotal").textContent = money(cartTotal());
    closeCart();
    $("#checkoutModal").classList.remove("hidden");
  }
  function closeCheckout() { $("#checkoutModal").classList.add("hidden"); }

  function validateCheckout() {
    let ok = true;
    ["custName", "custPhone", "custAddress"].forEach((id) => {
      const el = $("#" + id);
      const valid = el.value.trim().length >= (id === "custPhone" ? 7 : 3);
      el.classList.toggle("is-error", !valid);
      if (!valid) ok = false;
    });
    return ok;
  }

  function submitOrder(e) {
    e.preventDefault();
    if (!validateCheckout()) { toast("Completa los campos obligatorios"); return; }

    const name = $("#custName").value.trim();
    const phone = $("#custPhone").value.trim();
    const address = $("#custAddress").value.trim();
    const note = $("#custNote").value.trim();
    const entries = cartEntries();

    let msg = `*🛍️ NUEVO PEDIDO — ${CONFIG.storeName}*\n\n`;
    msg += `*Cliente:* ${name}\n*Teléfono:* ${phone}\n*Dirección:* ${address}\n`;
    if (note) msg += `*Nota:* ${note}\n`;
    msg += `\n*— Productos —*\n`;
    entries.forEach(({ product: p, qty }) => {
      msg += `• ${qty}× ${p.name} — ${money(p.price * qty)}\n`;
    });
    msg += `\n*TOTAL: ${money(cartTotal())}*\n\n¡Gracias! 💖`;

    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");

    // Limpiar carrito tras enviar
    state.cart = {};
    save();
    updateBadges();
    renderProducts();
    renderCart();
    closeCheckout();
    $("#checkoutForm").reset();
    switchView("catalog");
    toast("Pedido enviado por WhatsApp 💬");
  }

  /* ============================================================
     TOAST
     ============================================================ */
  let toastTimer = null;
  function toast(text) {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-show"), 1800);
  }

  /* ============================================================
     EVENTOS
     ============================================================ */
  function bindEvents() {
    // Tutorial
    $("#tutorialSkip").addEventListener("click", endTutorial);
    $("#tutorialPrev").addEventListener("click", () => { if (tutStep > 0) { tutStep--; updateTutorial(); } });
    $("#tutorialNext").addEventListener("click", () => {
      if (tutStep < TUTORIAL_STEPS.length - 1) { tutStep++; updateTutorial(); }
      else endTutorial();
    });

    // Buscador
    const input = $("#searchInput");
    input.addEventListener("input", () => {
      state.query = input.value;
      $("#searchClear").classList.toggle("hidden", !input.value);
      if (state.view !== "catalog") switchView("catalog");
      renderProducts();
    });
    $("#searchClear").addEventListener("click", () => {
      input.value = ""; state.query = "";
      $("#searchClear").classList.add("hidden");
      renderProducts(); input.focus();
    });

    // Categorías (delegación)
    $("#catList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      if (state.view !== "catalog") switchView("catalog");
      renderCategories();
      renderProducts();
      $("#main").scrollTo({ top: $("#catList").offsetTop - 10, behavior: "smooth" });
    });

    // Header actions
    $("#openFavorites").addEventListener("click", () => switchView("favorites"));
    $("#openCart").addEventListener("click", openCart);
    $("#backFromFav").addEventListener("click", () => switchView("catalog"));

    // Tabbar
    $("#tabbar").addEventListener("click", (e) => {
      const tab = e.target.closest(".tab");
      if (!tab) return;
      const t = tab.dataset.tab;
      if (t === "cart") openCart();
      else switchView(t);
    });

    // Drawer carrito
    $("#closeCart").addEventListener("click", closeCart);
    $("#overlay").addEventListener("click", closeCart);
    $("#goCheckout").addEventListener("click", openCheckout);

    // Checkout
    $("#closeCheckout").addEventListener("click", closeCheckout);
    $("#checkoutForm").addEventListener("submit", submitOrder);

    // Delegación global de clics (cards, modal, drawer)
    document.addEventListener("click", (e) => {
      const t = e.target;
      const add = t.closest("[data-add]");
      const inc = t.closest("[data-inc]");
      const dec = t.closest("[data-dec]");
      const rem = t.closest("[data-remove]");
      const fav = t.closest("[data-fav]");
      const open = t.closest("[data-open]");
      const closeP = t.closest("[data-closeproduct]");
      const openC = t.closest("[data-opencart]");

      if (add) { addToCart(Number(add.dataset.add)); return; }
      if (inc) { incItem(Number(inc.dataset.inc)); return; }
      if (dec) { decItem(Number(dec.dataset.dec)); return; }
      if (rem) { removeItem(Number(rem.dataset.remove)); return; }
      if (fav) { toggleFav(Number(fav.dataset.fav)); return; }
      if (closeP) { closeProduct(); return; }
      if (openC) { closeProduct(); openCart(); return; }
      if (open) { openProduct(Number(open.dataset.open)); return; }
    });

    // Cerrar modal producto al tocar fondo
    $("#productModal").addEventListener("click", (e) => {
      if (e.target.id === "productModal") closeProduct();
    });
    $("#checkoutModal").addEventListener("click", (e) => {
      if (e.target.id === "checkoutModal") closeCheckout();
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    boot();
  });
})();
