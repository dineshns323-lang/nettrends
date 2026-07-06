// Nettrenda — shared site behavior: nav, cart drawer, rendering, forms

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initCartDrawer();
  updateCartBadge();
  renderFeaturedProducts();
  renderShopProducts();
  initContactForm();
  initNewsletterForm();
});

function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    menu.classList.toggle("open");
    toggle.classList.toggle("active");
  });
}

/* ---------- Cart Drawer ---------- */

function initCartDrawer() {
  const openBtn = document.querySelector("[data-cart-open]");
  const closeBtn = document.querySelector("[data-cart-close]");
  const overlay = document.querySelector(".cart-overlay");
  const drawer = document.querySelector(".cart-drawer");
  if (!drawer) return;

  const open = () => {
    renderCartDrawer();
    drawer.classList.add("open");
    overlay.classList.add("open");
  };
  const close = () => {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
  };

  if (openBtn) openBtn.addEventListener("click", (e) => { e.preventDefault(); open(); });
  if (closeBtn) closeBtn.addEventListener("click", close);
  if (overlay) overlay.addEventListener("click", close);
}

function renderCartDrawer() {
  const body = document.querySelector(".cart-drawer-body");
  const totalEl = document.querySelector("[data-cart-total]");
  if (!body) return;

  const items = getCartDetails();

  if (items.length === 0) {
    body.innerHTML = `<p class="cart-empty">Your cart is empty. Start shopping to add items!</p>`;
  } else {
    body.innerHTML = items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img class="cart-item-icon" src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <p class="cart-item-name">${item.name}</p>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-action="remove" title="Remove item"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      </div>
    `).join("");
  }

  if (totalEl) totalEl.textContent = `$${getCartTotal().toFixed(2)}`;

  body.querySelectorAll(".cart-item").forEach(row => {
    const id = Number(row.dataset.id);
    row.querySelector('[data-action="inc"]')?.addEventListener("click", () => {
      const item = getCart().find(i => i.id === id);
      updateQty(id, (item?.qty || 0) + 1);
      renderCartDrawer();
    });
    row.querySelector('[data-action="dec"]')?.addEventListener("click", () => {
      const item = getCart().find(i => i.id === id);
      updateQty(id, (item?.qty || 0) - 1);
      renderCartDrawer();
    });
    row.querySelector('[data-action="remove"]')?.addEventListener("click", () => {
      removeFromCart(id);
      renderCartDrawer();
    });
  });
}

/* ---------- Product Rendering ---------- */

function productCardHTML(p) {
  return `
    <article class="product-card">
      ${p.badge ? `<span class="product-badge badge-${p.badge.toLowerCase()}">${p.badge}</span>` : ""}
      <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy">
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          <span class="stars">${starString(p.rating)}</span>
          <span class="review-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          ${p.oldPrice ? `<span class="product-oldprice">$${p.oldPrice.toFixed(2)}</span>` : ""}
        </div>
        <button class="btn btn-primary btn-block" data-add-to-cart="${p.id}">Add to Cart</button>
      </div>
    </article>
  `;
}

function attachAddToCartHandlers(root) {
  root.querySelectorAll("[data-add-to-cart]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.addToCart);
      addToCart(id, 1);
      const original = btn.textContent;
      btn.textContent = "Added ✓";
      btn.disabled = true;
      setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 900);
    });
  });
}

function renderFeaturedProducts() {
  const grid = document.querySelector("[data-featured-products]");
  if (!grid) return;
  const featured = PRODUCTS.filter(p => p.badge).slice(0, 8);
  grid.innerHTML = featured.map(productCardHTML).join("");
  attachAddToCartHandlers(grid);
}

function renderShopProducts() {
  const grid = document.querySelector("[data-shop-products]");
  if (!grid) return;

  const categorySelect = document.querySelector("[data-filter-category]");
  const sortSelect = document.querySelector("[data-sort-products]");
  const searchInput = document.querySelector("[data-search-products]");
  const resultsCount = document.querySelector("[data-results-count]");

  function draw() {
    let list = [...PRODUCTS];

    const cat = categorySelect ? categorySelect.value : "all";
    if (cat && cat !== "all") {
      list = list.filter(p => p.category === cat);
    }

    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    if (q) {
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }

    const sort = sortSelect ? sortSelect.value : "featured";
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

    grid.innerHTML = list.length
      ? list.map(productCardHTML).join("")
      : `<p class="no-results">No products match your search.</p>`;
    attachAddToCartHandlers(grid);
    if (resultsCount) resultsCount.textContent = `${list.length} product${list.length !== 1 ? "s" : ""}`;
  }

  categorySelect?.addEventListener("change", draw);
  sortSelect?.addEventListener("change", draw);
  searchInput?.addEventListener("input", draw);

  draw();
}

/* ---------- Forms ---------- */

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const status = document.querySelector("[data-contact-status]");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.querySelector("#name").value.trim();
    const email = form.querySelector("#email").value.trim();
    const message = form.querySelector("#message").value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !message) {
      status.textContent = "Please fill in your name, a valid email, and a message.";
      status.className = "form-status form-status-error";
      return;
    }

    status.textContent = `Thanks, ${name}! Your message has been received — we'll reply to ${email} soon.`;
    status.className = "form-status form-status-success";
    form.reset();
  });
}

function initNewsletterForm() {
  const form = document.querySelector("[data-newsletter-form]");
  if (!form) return;
  const status = document.querySelector("[data-newsletter-status]");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.querySelector("input[type=email]").value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      status.textContent = "Please enter a valid email address.";
      status.style.color = "#dc2626";
      return;
    }
    status.textContent = "Subscribed! Watch your inbox for trends & deals.";
    status.style.color = "#16a34a";
    form.reset();
  });
}
