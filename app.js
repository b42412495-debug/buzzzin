let CATEGORIES = getCategories();
let PRODUCTS = getProducts();

const state = {
  category: "all",
  search: "",
  location: "Live Location",
  selectedVariant: {},
  cart: {}
};

const categoryGrid = document.getElementById("categoryGrid");
const trendingRail = document.getElementById("trendingRail");
const productsGrid = document.getElementById("productsGrid");
const productCount = document.getElementById("productCount");
const productsHeading = document.getElementById("productsHeading");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const resetFilterBtn = document.getElementById("resetFilterBtn");

const floatingCartWrap = document.getElementById("floatingCartWrap");
const cartQtyBadge = document.getElementById("cartQtyBadge");
const cartTotalText = document.getElementById("cartTotalText");
const openCartBtn = document.getElementById("openCartBtn");

const locationBtn = document.getElementById("locationBtn");
const selectedLocation = document.getElementById("selectedLocation");
const locationModal = document.getElementById("locationModal");
const closeLocationModal = document.getElementById("closeLocationModal");
const detectLiveLocBtn = document.getElementById("detectLiveLocBtn");
const locStatus = document.getElementById("locStatus");
const savedAddressesWrap = document.getElementById("savedAddressesWrap");
const savedAddressesList = document.getElementById("savedAddressesList");
const toggleAddAddressBtn = document.getElementById("toggleAddAddressBtn");
const addAddressForm = document.getElementById("addAddressForm");
const cancelAddressBtn = document.getElementById("cancelAddressBtn");
const addrLabelPills = document.getElementById("addrLabelPills");

let activeAddressLabel = "Hostel";
let savedAddresses = [];
try {
  savedAddresses = JSON.parse(localStorage.getItem("buzzzin_addresses_v1") || "[]");
} catch (_) {
  savedAddresses = [];
}

let editingAddressIdx = null;

function renderSavedAddresses() {
  if (!savedAddresses.length) {
    savedAddressesWrap.hidden = true;
    return;
  }
  savedAddressesWrap.hidden = false;
  savedAddressesList.innerHTML = savedAddresses
    .map((a, idx) => {
      const display = a.label === "Hostel" ? `Hostel - ${a.building}` : [a.building, a.room].filter(Boolean).join(", ");
      const isActive = state.location === display;
      return `
        <div class="saved-addr-card ${isActive ? "active" : ""}" data-addr-idx="${idx}">
          <div style="flex:1;min-width:0;">
            <span class="saved-addr-tag">${a.label}</span>
            <span class="saved-addr-text">${display}</span>
            ${a.landmark || a.phone ? `<span class="saved-addr-sub">${[a.landmark, a.phone].filter(Boolean).join(" · ")}</span>` : ""}
          </div>
          <div class="saved-addr-actions">
            <button type="button" class="addr-mini-btn" data-edit-addr="${idx}">Edit</button>
            <button type="button" class="addr-mini-btn del" data-del-addr="${idx}">&times;</button>
          </div>
        </div>
      `;
    })
    .join("");
}

const cartModal = document.getElementById("cartModal");
const closeCartModal = document.getElementById("closeCartModal");
const cartDropPoint = document.getElementById("cartDropPoint");
const cartItemsList = document.getElementById("cartItemsList");
const PLATFORM_FEE = 10;

const billSubtotal = document.getElementById("billSubtotal");
const billDeliveryLabel = document.getElementById("billDeliveryLabel");
const billDeliveryFee = document.getElementById("billDeliveryFee");
const billPlatformFee = document.getElementById("billPlatformFee");
const billGrandTotal = document.getElementById("billGrandTotal");
const placeOrderBtn = document.getElementById("placeOrderBtn");

function getDeliveryFeeInfo() {
  return { fee: 20, label: "Delivery fee" };
}

const passBtn = document.getElementById("passBtn");
const profileModal = document.getElementById("profileModal");
const closeProfileModal = document.getElementById("closeProfileModal");
const profileAvatar = document.getElementById("profileAvatar");
const profileDisplayName = document.getElementById("profileDisplayName");
const profileDisplaySub = document.getElementById("profileDisplaySub");
const editProfileToggleBtn = document.getElementById("editProfileToggleBtn");
const editProfilePageOverlay = document.getElementById("editProfilePageOverlay");
const closeEditProfilePage = document.getElementById("closeEditProfilePage");
const editProfileCurrentAddr = document.getElementById("editProfileCurrentAddr");
const editProfileChangeAddrBtn = document.getElementById("editProfileChangeAddrBtn");
const profileForm = document.getElementById("profileForm");
const cancelProfileBtn = document.getElementById("cancelProfileBtn");
const profileChangeLocBtn = document.getElementById("profileChangeLocBtn");
const profileOrdersList = document.getElementById("profileOrdersList");

const orderToast = document.getElementById("orderToast");
const toastMessage = document.getElementById("toastMessage");

const categoryPageOverlay = document.getElementById("categoryPageOverlay");
const closeCategoryPage = document.getElementById("closeCategoryPage");
const catPageTitle = document.getElementById("catPageTitle");
const catPageCount = document.getElementById("catPageCount");
const catPageSearchInput = document.getElementById("catPageSearchInput");
const catPageGrid = document.getElementById("catPageGrid");
let activePageCat = null;

function getCategoryImages(catId) {
  const imgs = [];
  for (const p of PRODUCTS) {
    if (p.category !== catId) continue;
    const src = p.image || (p.variants && p.variants[0] && p.variants[0].image);
    if (src && !imgs.includes(src)) imgs.push(src);
    if (imgs.length === 4) break;
  }
  return imgs;
}

function renderCategories() {
  categoryGrid.innerHTML = CATEGORIES.map((c) => {
    const imgs = getCategoryImages(c.id);
    let innerHtml = `<span class="cat-empty-dot">+</span>`;
    if (imgs.length === 1) {
      innerHtml = `<img class="cat-single-img" src="${imgs[0]}" alt="${c.name}" loading="lazy" />`;
    } else if (imgs.length > 1) {
      innerHtml = `<div class="cat-collage">${imgs
        .map((src) => `<div class="cat-collage-cell"><img src="${src}" alt="" loading="lazy" /></div>`)
        .join("")}</div>`;
    }
    return `
      <button class="cat-tile" data-category="${c.id}" type="button">
        <div class="cat-thumb ${c.bg || "bg-amber"}">${innerHtml}</div>
        <span>${c.name}</span>
      </button>
    `;
  }).join("");
}

function getVariantInfo(item) {
  if (!item.variants || item.variants.length === 0) {
    return { key: `${item.id}::0`, label: item.unit || "", price: item.price, image: item.image };
  }
  const idx = state.selectedVariant[item.id] || 0;
  const v = item.variants[idx] || item.variants[0];
  return { key: `${item.id}::${idx}`, label: v.label, price: v.price, image: v.image || item.image };
}

function productCardHtml(item) {
  const { key, label, price, image } = getVariantInfo(item);
  const qty = state.cart[key] || 0;
  const actionHtml =
    qty === 0
      ? `<button class="add-btn" data-action="add" data-key="${key}" type="button">ADD</button>`
      : `<div class="qty-stepper">
           <button data-action="dec" data-key="${key}" type="button" aria-label="Decrease">&minus;</button>
           <span>${qty}</span>
           <button data-action="inc" data-key="${key}" type="button" aria-label="Increase">+</button>
         </div>`;

  const variantHtml =
    item.variants && item.variants.length > 0
      ? `<button type="button" class="variant-pill-btn" data-open-variant="${item.id}" aria-label="Select option for ${item.name}">
           <span class="variant-pill-text">${label}</span>
           <svg class="variant-pill-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
         </button>`
      : `<div class="product-unit">${label}</div>`;

  return `
    <article class="product-card">
      <div>
        <div class="product-visual">
          ${item.badge18 ? `<span class="badge-18">18+</span>` : ""}
          <img class="product-img" src="${image || "assets/products/p1.jpg"}" alt="${item.name}" loading="lazy" />
          <div class="card-add-wrap">${actionHtml}</div>
        </div>
        <h3 class="product-title">${item.name}</h3>
        ${variantHtml}
      </div>
      <div class="price-row">
        <span class="price-now">₹${price}</span>
      </div>
    </article>
  `;
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  return PRODUCTS.filter((p) => {
    const matchCategory = state.category === "all" || p.category === state.category;
    const catObj = CATEGORIES.find((c) => c.id === p.category);
    const catName = catObj ? catObj.name.toLowerCase() : "";
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      catName.includes(q) ||
      (p.variants && p.variants.some((v) => v.label.toLowerCase().includes(q)));
    return matchCategory && matchSearch;
  });
}

function renderAll() {
  renderCategories();
  trendingRail.innerHTML = PRODUCTS.filter((p) => p.trending).map(productCardHtml).join("");

  const list = getFilteredProducts();
  productCount.textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;

  if (state.category === "all") {
    productsHeading.textContent = "All Products";
  } else {
    const catObj = CATEGORIES.find((c) => c.id === state.category);
    productsHeading.textContent = catObj ? catObj.name : "Products";
  }

  if (list.length === 0) {
    productsGrid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  productsGrid.innerHTML = list.map(productCardHtml).join("");
}

function resolveCartItem(key) {
  const [id, idxStr] = key.split("::");
  const item = PRODUCTS.find((p) => p.id === id);
  if (!item) return null;
  const idx = Number(idxStr) || 0;
  if (item.variants && item.variants[idx]) {
    const v = item.variants[idx];
    return { name: `${item.name} (${v.label})`, price: v.price, image: v.image || item.image };
  }
  return { name: `${item.name}${item.unit ? ` (${item.unit})` : ""}`, price: item.price, image: item.image };
}

function updateCartUI() {
  let totalQty = 0;
  let totalAmount = 0;

  for (const [key, qty] of Object.entries(state.cart)) {
    if (qty <= 0) continue;
    const info = resolveCartItem(key);
    if (info) {
      totalQty += qty;
      totalAmount += info.price * qty;
    }
  }

  const { fee: deliveryFee, label: deliveryLabel } = getDeliveryFeeInfo();
  const grandTotal = totalQty > 0 ? totalAmount + deliveryFee + PLATFORM_FEE : 0;

  if (totalQty > 0) {
    floatingCartWrap.hidden = false;
    cartQtyBadge.textContent = `${totalQty} item${totalQty > 1 ? "s" : ""}`;
    cartTotalText.textContent = `₹${grandTotal}`;
  } else {
    floatingCartWrap.hidden = true;
  }

  billSubtotal.textContent = `₹${totalAmount}`;
  billDeliveryLabel.textContent = deliveryLabel;
  billDeliveryFee.textContent = totalQty > 0 ? `₹${deliveryFee}` : "₹0";
  billPlatformFee.textContent = totalQty > 0 ? `₹${PLATFORM_FEE}` : "₹0";
  billGrandTotal.textContent = `₹${grandTotal}`;
}

function renderCartModal() {
  cartDropPoint.textContent = state.location;
  const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);

  if (entries.length === 0) {
    cartItemsList.innerHTML = `<p style="text-align:center;color:#6b7280;font-size:13px;">Your cart is empty.</p>`;
    placeOrderBtn.disabled = true;
    placeOrderBtn.style.opacity = "0.5";
    return;
  }

  placeOrderBtn.disabled = false;
  placeOrderBtn.style.opacity = "1";

  cartItemsList.innerHTML = entries
    .map(([key, qty]) => {
      const info = resolveCartItem(key);
      if (!info) return "";
      return `
        <div class="cart-row">
          <div class="cart-row-left">
            <img class="cart-row-thumb" src="${info.image || "assets/products/p1.jpg"}" alt="${info.name}" />
            <div class="cart-row-info">
              <span class="cart-row-name">${info.name}</span>
              <span class="cart-row-price">₹${info.price} &times; ${qty} = ₹${info.price * qty}</span>
            </div>
          </div>
          <div class="qty-stepper">
            <button data-action="dec" data-key="${key}" type="button">&minus;</button>
            <span>${qty}</span>
            <button data-action="inc" data-key="${key}" type="button">+</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function openCategoryPage(catId) {
  activePageCat = catId;
  catPageSearchInput.value = "";
  renderCategoryPage();
  categoryPageOverlay.hidden = false;
}

function renderCategoryPage() {
  if (!activePageCat) return;
  const catObj = CATEGORIES.find((c) => c.id === activePageCat);
  catPageTitle.textContent = catObj ? catObj.name : "Products";

  const q = catPageSearchInput.value.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    if (p.category !== activePageCat) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.variants && p.variants.some((v) => v.label.toLowerCase().includes(q)))
    );
  });

  catPageCount.textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
  if (list.length === 0) {
    catPageGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--ink-muted);font-size:13px;padding:28px 0;">No matching products in this category.</p>`;
  } else {
    catPageGrid.innerHTML = list.map(productCardHtml).join("");
  }
}

function adjustCart(key, delta) {
  const current = state.cart[key] || 0;
  const next = Math.max(0, current + delta);
  if (next === 0) {
    delete state.cart[key];
  } else {
    state.cart[key] = next;
  }
  renderAll();
  renderCategoryPage();
  updateCartUI();
  if (!cartModal.hidden) {
    renderCartModal();
  }
}

function setCategory(cat) {
  state.category = cat;
  renderAll();
}

function showToast(title, msg = "") {
  orderToast.querySelector("strong").textContent = title;
  toastMessage.textContent = msg;
  toastMessage.hidden = !msg;
  orderToast.hidden = false;
  setTimeout(() => {
    orderToast.hidden = true;
  }, 3000);
}

const variantModal = document.getElementById("variantModal");
const closeVariantModal = document.getElementById("closeVariantModal");
const variantSheetTitle = document.getElementById("variantSheetTitle");
const variantSheetSub = document.getElementById("variantSheetSub");
const variantSheetList = document.getElementById("variantSheetList");
let activeVariantProductId = null;

function openVariantModal(productId) {
  const item = PRODUCTS.find((p) => p.id === productId);
  if (!item || !item.variants) return;
  activeVariantProductId = productId;
  variantSheetTitle.textContent = item.name;
  variantSheetSub.textContent = `${item.variants.length} options available`;
  renderVariantModal();
  variantModal.hidden = false;
}

function renderVariantModal() {
  if (!activeVariantProductId) return;
  const item = PRODUCTS.find((p) => p.id === activeVariantProductId);
  if (!item || !item.variants) return;
  const selectedIdx = state.selectedVariant[item.id] || 0;

  variantSheetList.innerHTML = item.variants
    .map((v, idx) => {
      const key = `${item.id}::${idx}`;
      const qty = state.cart[key] || 0;
      const thumb = v.image || item.image || "assets/products/p1.jpg";
      const actionHtml =
        qty === 0
          ? `<button class="add-btn" data-action="add" data-key="${key}" type="button">ADD</button>`
          : `<div class="qty-stepper">
               <button data-action="dec" data-key="${key}" type="button" aria-label="Decrease">&minus;</button>
               <span>${qty}</span>
               <button data-action="inc" data-key="${key}" type="button" aria-label="Increase">+</button>
             </div>`;
      return `
        <div class="variant-option-row ${selectedIdx === idx ? "active" : ""}" data-pick-variant="${idx}">
          <div class="variant-option-left">
            <img class="variant-option-thumb" src="${thumb}" alt="${v.label}" />
            <div>
              <span class="variant-option-label">${v.label}</span>
              <span class="variant-option-price">₹${v.price}</span>
            </div>
          </div>
          ${actionHtml}
        </div>
      `;
    })
    .join("");
}

closeVariantModal.addEventListener("click", () => {
  variantModal.hidden = true;
  activeVariantProductId = null;
});

variantModal.addEventListener("click", (e) => {
  if (e.target === variantModal) {
    variantModal.hidden = true;
    activeVariantProductId = null;
  }
});

variantSheetList.addEventListener("click", (e) => {
  const actionBtn = e.target.closest("button[data-action]");
  if (actionBtn) {
    const key = actionBtn.dataset.key;
    const idx = Number(key.split("::")[1]) || 0;
    state.selectedVariant[activeVariantProductId] = idx;
    adjustCart(key, actionBtn.dataset.action === "dec" ? -1 : 1);
    renderVariantModal();
    return;
  }
  const row = e.target.closest("[data-pick-variant]");
  if (row) {
    state.selectedVariant[activeVariantProductId] = Number(row.dataset.pickVariant);
    renderAll();
    renderCategoryPage();
    renderVariantModal();
  }
});

function handleCardClick(e) {
  const varBtn = e.target.closest("button[data-open-variant]");
  if (varBtn) {
    openVariantModal(varBtn.dataset.openVariant);
    return;
  }
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  adjustCart(btn.dataset.key, btn.dataset.action === "dec" ? -1 : 1);
}

productsGrid.addEventListener("click", handleCardClick);
trendingRail.addEventListener("click", handleCardClick);
catPageGrid.addEventListener("click", handleCardClick);
cartItemsList.addEventListener("click", handleCardClick);

categoryGrid.addEventListener("click", (e) => {
  const tile = e.target.closest(".cat-tile");
  if (!tile) return;
  openCategoryPage(tile.dataset.category);
});

closeCategoryPage.addEventListener("click", () => {
  categoryPageOverlay.hidden = true;
  activePageCat = null;
});

catPageSearchInput.addEventListener("input", renderCategoryPage);

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  clearSearchBtn.hidden = state.search.length === 0;
  renderAll();
});

clearSearchBtn.addEventListener("click", () => {
  state.search = "";
  searchInput.value = "";
  clearSearchBtn.hidden = true;
  renderAll();
});

resetFilterBtn.addEventListener("click", () => {
  state.search = "";
  searchInput.value = "";
  clearSearchBtn.hidden = true;
  setCategory("all");
});

locationBtn.addEventListener("click", () => {
  locationModal.hidden = false;
});

closeLocationModal.addEventListener("click", () => {
  locationModal.hidden = true;
});

locationModal.addEventListener("click", (e) => {
  if (e.target === locationModal) locationModal.hidden = true;
});

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
    if (!res.ok) return null;
    const data = await res.json();
    const a = data.address || {};
    const parts = [a.road || a.neighbourhood || a.suburb, a.city || a.town || a.village || a.state_district].filter(Boolean);
    return parts.length ? parts.join(", ") : data.display_name || null;
  } catch (_) {
    return null;
  }
}

function setActiveLocation(locText) {
  state.location = locText;
  selectedLocation.textContent = locText;
  if (editProfileCurrentAddr) editProfileCurrentAddr.textContent = locText;
  localStorage.setItem("buzzzin_last_loc_v1", locText);
  updateCartUI();
  if (!cartModal.hidden) renderCartModal();
}

const savedLastLoc = localStorage.getItem("buzzzin_last_loc_v1");
if (savedLastLoc) {
  state.location = savedLastLoc;
  selectedLocation.textContent = savedLastLoc;
}

async function ipLocationFallback() {
  const providers = [
    async () => {
      const r = await fetch("https://ipwho.is/");
      const d = await r.json();
      if (!d || d.success === false) return null;
      return [d.city, d.region].filter(Boolean).join(", ");
    },
    async () => {
      const r = await fetch("https://ipapi.co/json/");
      const d = await r.json();
      if (!d || d.error) return null;
      return [d.city, d.region].filter(Boolean).join(", ");
    }
  ];
  for (const fn of providers) {
    try {
      const loc = await fn();
      if (loc) return loc;
    } catch (_) {}
  }
  return null;
}

detectLiveLocBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locStatus.textContent = "Geolocation is not supported by your browser.";
    locStatus.hidden = false;
    return;
  }
  detectLiveLocBtn.disabled = true;
  locStatus.textContent = "Detecting your live location...";
  locStatus.hidden = false;

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude.toFixed(5);
      const lng = pos.coords.longitude.toFixed(5);
      locStatus.textContent = "Fetching address...";
      const readable = await reverseGeocode(lat, lng);
      const finalLoc = readable || `Live (${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)})`;
      setActiveLocation(finalLoc);
      locStatus.textContent = `Location set: ${finalLoc}`;
      detectLiveLocBtn.disabled = false;
      setTimeout(() => {
        locationModal.hidden = true;
      }, 650);
    },
    async (err) => {
      if (err && err.code === 1) {
        detectLiveLocBtn.disabled = false;
        locStatus.textContent = "Location permission blocked. Allow location in browser settings or add your address below.";
        return;
      }
      locStatus.textContent = "GPS unavailable, checking network location...";
      const approx = await ipLocationFallback();
      detectLiveLocBtn.disabled = false;
      if (approx) {
        setActiveLocation(approx);
        locStatus.textContent = `Approximate location set: ${approx}`;
        setTimeout(() => {
          locationModal.hidden = true;
        }, 700);
      } else {
        locStatus.textContent = "Could not detect location. Please add your address below.";
      }
    },
    { enableHighAccuracy: false, maximumAge: 60000, timeout: 8000 }
  );
});

toggleAddAddressBtn.addEventListener("click", () => {
  editingAddressIdx = null;
  addAddressForm.reset();
  addAddressForm.hidden = false;
  toggleAddAddressBtn.hidden = true;
});

cancelAddressBtn.addEventListener("click", () => {
  editingAddressIdx = null;
  addAddressForm.reset();
  addAddressForm.hidden = true;
  toggleAddAddressBtn.hidden = false;
});

const hostelFields = document.getElementById("hostelFields");
const pgFields = document.getElementById("pgFields");

function syncAddressMode() {
  const isHostel = activeAddressLabel === "Hostel";
  hostelFields.hidden = !isHostel;
  pgFields.hidden = isHostel;
  document.getElementById("hostelGate").required = isHostel;
  document.getElementById("hostelPhone").required = isHostel;
  document.getElementById("addrBuilding").required = !isHostel;
  document.getElementById("addrPhone").required = !isHostel;
}

addrLabelPills.addEventListener("click", (e) => {
  const pill = e.target.closest(".addr-pill");
  if (!pill) return;
  activeAddressLabel = pill.dataset.label;
  addrLabelPills.querySelectorAll(".addr-pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  syncAddressMode();
});

addAddressForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let entry;
  let display;

  if (activeAddressLabel === "Hostel") {
    const gate = document.getElementById("hostelGate").value.trim();
    const phone = document.getElementById("hostelPhone").value.trim();
    if (!gate || !phone) return;
    entry = { label: "Hostel", building: gate, room: "", phone, landmark: "" };
    display = `Hostel - ${gate}`;
  } else {
    const building = document.getElementById("addrBuilding").value.trim();
    const room = document.getElementById("addrRoom").value.trim();
    const phone = document.getElementById("addrPhone").value.trim();
    const landmark = document.getElementById("addrLandmark").value.trim();
    if (!building || !phone) return;
    entry = { label: "PG / Flat", building, room, phone, landmark };
    display = [building, room].filter(Boolean).join(", ");
  }

  if (editingAddressIdx !== null && savedAddresses[editingAddressIdx]) {
    savedAddresses[editingAddressIdx] = entry;
  } else {
    savedAddresses.unshift(entry);
  }
  editingAddressIdx = null;
  localStorage.setItem("buzzzin_addresses_v1", JSON.stringify(savedAddresses));

  setActiveLocation(display);
  if (entry.phone) {
    userProfile.phone = entry.phone;
    localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
  }
  syncProfileToSupabase();

  addAddressForm.reset();
  addAddressForm.hidden = true;
  toggleAddAddressBtn.hidden = false;
  syncAddressMode();
  renderSavedAddresses();
  locationModal.hidden = true;
});

savedAddressesList.addEventListener("click", (e) => {
  const editBtn = e.target.closest("[data-edit-addr]");
  if (editBtn) {
    const idx = Number(editBtn.dataset.editAddr);
    const addr = savedAddresses[idx];
    if (!addr) return;
    editingAddressIdx = idx;
    activeAddressLabel = addr.label || "Hostel";
    addrLabelPills.querySelectorAll(".addr-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.label === activeAddressLabel);
    });
    syncAddressMode();
    if (activeAddressLabel === "Hostel") {
      document.getElementById("hostelGate").value = addr.building || "";
      document.getElementById("hostelPhone").value = addr.phone || "";
    } else {
      document.getElementById("addrBuilding").value = addr.building || "";
      document.getElementById("addrRoom").value = addr.room || "";
      document.getElementById("addrPhone").value = addr.phone || "";
      document.getElementById("addrLandmark").value = addr.landmark || "";
    }
    addAddressForm.hidden = false;
    toggleAddAddressBtn.hidden = true;
    return;
  }

  const delBtn = e.target.closest("[data-del-addr]");
  if (delBtn) {
    const idx = Number(delBtn.dataset.delAddr);
    savedAddresses.splice(idx, 1);
    localStorage.setItem("buzzzin_addresses_v1", JSON.stringify(savedAddresses));
    renderSavedAddresses();
    return;
  }

  const card = e.target.closest(".saved-addr-card");
  if (!card) return;
  const addr = savedAddresses[Number(card.dataset.addrIdx)];
  if (!addr) return;
  const display = addr.label === "Hostel" ? `Hostel - ${addr.building}` : [addr.building, addr.room].filter(Boolean).join(", ");
  setActiveLocation(display);
  if (entry.phone) {
    userProfile.phone = entry.phone;
    localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
  }
  syncProfileToSupabase();
  renderSavedAddresses();
  locationModal.hidden = true;
});

renderSavedAddresses();
syncAddressMode();

openCartBtn.addEventListener("click", () => {
  renderCartModal();
  cartModal.hidden = false;
});

document.getElementById("navCartBtn").addEventListener("click", () => {
  renderCartModal();
  cartModal.hidden = false;
});

closeCartModal.addEventListener("click", () => {
  cartModal.hidden = true;
});

document.getElementById("cartChangeLocBtn").addEventListener("click", () => {
  locationModal.hidden = false;
});

placeOrderBtn.addEventListener("click", () => {
  const note = document.getElementById("roomNote").value.trim();
  const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
  let total = 0;
  const itemSummary = entries
    .map(([key, qty]) => {
      const info = resolveCartItem(key);
      if (!info) return null;
      total += info.price * qty;
      return `${info.name} x${qty}`;
    })
    .filter(Boolean)
    .join(", ");

  if (entries.length > 0) {
    const { fee: deliveryFee } = getDeliveryFeeInfo();
    const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
    const rawItems = entries
      .map(([key, qty]) => {
        const info = resolveCartItem(key);
        return info ? { name: info.name, price: info.price, qty, image: info.image } : null;
      })
      .filter(Boolean);
    orderHistory.unshift({
      id: `BZ${Date.now().toString().slice(-4)}`,
      items: itemSummary,
      rawItems,
      total: total + deliveryFee + PLATFORM_FEE,
      location: state.location,
      status: "Placed",
      otp: deliveryOtp,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    localStorage.setItem("buzzzin_orders_v1", JSON.stringify(orderHistory.slice(0, 10)));
    saveOrderToSupabase(entries, total, note, deliveryOtp).then(() => refreshLiveOrderBanner());
    refreshLiveOrderBanner();
  }

  state.cart = {};
  cartModal.hidden = true;
  renderAll();
  updateCartUI();
  showToast("Order placed");
});

document.querySelectorAll(".bottom-nav .nav-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const nav = btn.dataset.nav;
    if (nav === "cart") return;
    document.querySelectorAll(".bottom-nav .nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (nav === "home") {
      setCategory("all");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (nav === "snacks") {
      setCategory("snacks");
      document.getElementById("productsSection").scrollIntoView({ behavior: "smooth" });
    } else if (nav === "drinks") {
      setCategory("drinks");
      document.getElementById("productsSection").scrollIntoView({ behavior: "smooth" });
    }
  });
});

let userProfile = { name: "Student", email: "", phone: "" };
let orderHistory = [];
try {
  userProfile = JSON.parse(localStorage.getItem("buzzzin_profile_v1") || "null") || userProfile;
  orderHistory = JSON.parse(localStorage.getItem("buzzzin_orders_v1") || "[]");
} catch (_) {}

const ordersPageOverlay = document.getElementById("ordersPageOverlay");
const closeOrdersPage = document.getElementById("closeOrdersPage");
const ordersPageCount = document.getElementById("ordersPageCount");
const ordersPageList = document.getElementById("ordersPageList");

function renderProfile() {
  const name = userProfile.name && userProfile.name !== "Student" ? userProfile.name : "Your account";
  profileDisplayName.textContent = name;
  const sub = [userProfile.phone, userProfile.email].filter(Boolean).join(" · ");
  profileDisplaySub.textContent = sub || "Tap Edit profile details below";
  if (editProfileCurrentAddr) editProfileCurrentAddr.textContent = state.location;
}

async function openOrdersPage() {
  ordersPageOverlay.hidden = false;
  let displayOrders = [...orderHistory];

  if (sb) {
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (user) {
        const { data } = await sb
          .from("orders")
          .select("id, items, grand_total, delivery_address, status, delivery_otp, created_at")
          .order("created_at", { ascending: false })
          .limit(20);
        if (data && data.length > 0) {
          displayOrders = data.map((o) => ({
            id: o.id.slice(0, 6).toUpperCase(),
            items: (o.items || []).map((i) => `${i.name} x${i.qty}`).join(", "),
            total: o.grand_total,
            location: o.delivery_address,
            status: o.status || "Placed",
            otp: o.delivery_otp || "",
            time: new Date(o.created_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
          }));
        }
      }
    } catch (_) {}
  }

  ordersPageCount.textContent = `${displayOrders.length} order${displayOrders.length === 1 ? "" : "s"}`;

  if (!displayOrders.length) {
    ordersPageList.innerHTML = `
      <div class="empty-state">
        <p class="empty-title">No past orders yet</p>
        <p class="empty-sub">Your placed orders will appear here.</p>
      </div>
    `;
    return;
  }

  ordersPageList.innerHTML = displayOrders
    .map((o) => {
      const otpHtml = o.otp
        ? o.status === "Delivered"
          ? `<div class="order-otp-row verified">OTP Verified (${o.otp})</div>`
          : `<div class="order-otp-row"><span>Delivery OTP: <strong>${o.otp}</strong></span><span class="order-otp-hint">Share with rider</span></div>`
        : "";
      return `
      <div class="order-history-card">
        <div class="order-history-top">
          <span>Order #${o.id}</span>
          <span class="order-status-pill">${o.status || "Placed"}</span>
        </div>
        <div class="order-history-items">${o.items}</div>
        <div class="order-history-meta">${o.time}${o.location ? ` &middot; ${o.location}` : ""} &middot; <strong>₹${o.total}</strong></div>
        ${otpHtml}
      </div>
    `;
    })
    .join("");
}

closeOrdersPage.addEventListener("click", () => {
  ordersPageOverlay.hidden = true;
});

passBtn.addEventListener("click", () => {
  renderProfile();
  profileModal.hidden = false;
});

closeProfileModal.addEventListener("click", () => {
  profileModal.hidden = true;
});

profileModal.addEventListener("click", (e) => {
  if (e.target === profileModal) profileModal.hidden = true;
});

editProfileToggleBtn.addEventListener("click", () => {
  document.getElementById("profName").value = userProfile.name || "";
  document.getElementById("profEmail").value = userProfile.email || "";
  document.getElementById("profPhone").value = userProfile.phone || "";
  if (editProfileCurrentAddr) editProfileCurrentAddr.textContent = state.location;
  editProfilePageOverlay.hidden = false;
});

closeEditProfilePage.addEventListener("click", () => {
  editProfilePageOverlay.hidden = true;
});

cancelProfileBtn.addEventListener("click", () => {
  editProfilePageOverlay.hidden = true;
});

editProfileChangeAddrBtn.addEventListener("click", () => {
  locationModal.hidden = false;
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  userProfile = {
    name: document.getElementById("profName").value.trim() || "Student",
    email: document.getElementById("profEmail").value.trim(),
    phone: document.getElementById("profPhone").value.trim()
  };
  localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
  editProfilePageOverlay.hidden = true;
  renderProfile();
  const synced = await syncProfileToSupabase();
  showToast(synced ? "Profile saved to database" : "Profile saved locally");
});

profileChangeLocBtn.addEventListener("click", () => {
  profileModal.hidden = true;
  locationModal.hidden = false;
});

document.getElementById("pqOrdersBtn").addEventListener("click", openOrdersPage);
document.getElementById("toggleOrdersSectionBtn").addEventListener("click", openOrdersPage);

document.getElementById("pqHelpBtn").addEventListener("click", () => {
  showToast("Campus Support", "Available 7 AM – 9 PM");
});

// Light / Dark Appearance Toggle
const appearanceToggleBtn = document.getElementById("appearanceToggleBtn");
const appearanceLabel = document.getElementById("appearanceLabel");
let currentTheme = localStorage.getItem("buzzzin_theme_v1") || "light";

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  appearanceLabel.textContent = theme === "dark" ? "DARK" : "LIGHT";
  localStorage.setItem("buzzzin_theme_v1", theme);
}

appearanceToggleBtn.addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

applyTheme(currentTheme);

// Phone Login Flow
// Supabase Client (BuzzzIn)
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

async function syncProfileToSupabase() {
  if (!sb) return false;
  try {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return false;
    const { error } = await sb.from("profiles").upsert({
      id: user.id,
      email: userProfile.email || user.email,
      full_name: userProfile.name,
      phone: userProfile.phone,
      default_address: state.location,
      updated_at: new Date().toISOString()
    });
    return !error;
  } catch (_) {
    return false;
  }
}

async function saveOrderToSupabase(entries, itemTotal, note, deliveryOtp) {
  if (!sb) return;
  try {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const items = entries.map(([key, qty]) => {
      const info = resolveCartItem(key);
      return info ? { name: info.name, price: info.price, qty, image: info.image } : null;
    }).filter(Boolean);
    const { fee: deliveryFee } = getDeliveryFeeInfo();
    await sb.from("orders").insert({
      user_id: user.id,
      items,
      item_total: itemTotal,
      delivery_fee: deliveryFee,
      platform_fee: PLATFORM_FEE,
      grand_total: itemTotal + deliveryFee + PLATFORM_FEE,
      delivery_address: state.location,
      delivery_note: note,
      delivery_otp: deliveryOtp,
      status: "Placed"
    });
  } catch (_) {}
}

// Phone / Email OTP Login Flow
const loginPageOverlay = document.getElementById("loginPageOverlay");
const loginForm = document.getElementById("loginForm");
const otpForm = document.getElementById("otpForm");
const passwordForm = document.getElementById("passwordForm");
const loginEmailInput = document.getElementById("loginEmailInput");
const loginError = document.getElementById("loginError");
const otpEmailDisplay = document.getElementById("otpEmailDisplay");
const loginOtpInput = document.getElementById("loginOtpInput");
const otpError = document.getElementById("otpError");
const otpBackBtn = document.getElementById("otpBackBtn");
const otpTimerText = document.getElementById("otpTimerText");
const resendOtpBtn = document.getElementById("resendOtpBtn");
const pwPhoneDisplay = document.getElementById("pwPhoneDisplay");
const loginPhoneInput = document.getElementById("loginPhoneInput");
const loginPasswordInput = document.getElementById("loginPasswordInput");
const pwError = document.getElementById("pwError");
const pwBackBtn = document.getElementById("pwBackBtn");
const togglePwBtn = document.getElementById("togglePwBtn");
const logoutBtn = document.getElementById("logoutBtn");
const otpBannerText = document.getElementById("otpBannerText");
const demoOtpCode = document.getElementById("demoOtpCode");
// Toggle to true when ready to re-enable Email OTP verification
const REQUIRE_EMAIL_OTP = false;

let pendingEmail = "";
let fallbackOtp = "";
let otpCountdown = null;

async function sendSupabaseOtp(email) {
  fallbackOtp = "";
  demoOtpCode.hidden = true;
  otpBannerText.textContent = "Check your email inbox (or spam) for the OTP code.";

  if (!sb) throw new Error("Supabase SDK not loaded");
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true }
  });
  if (error) {
    const msg = (error.message || "").toLowerCase();
    if (msg.includes("rate limit") || error.status === 429) {
      // Graceful fallback when Supabase default 2-email/hr limit is hit
      fallbackOtp = String(Math.floor(100000 + Math.random() * 900000));
      otpBannerText.textContent = "SMTP limit hit — Demo OTP:";
      demoOtpCode.textContent = fallbackOtp;
      demoOtpCode.hidden = false;
      return;
    }
    throw error;
  }
}

function startOtpTimer() {
  clearInterval(otpCountdown);
  let sec = 30;
  otpTimerText.hidden = false;
  resendOtpBtn.hidden = true;
  otpTimerText.textContent = `Resend OTP in ${sec}s`;
  otpCountdown = setInterval(() => {
    sec -= 1;
    if (sec <= 0) {
      clearInterval(otpCountdown);
      otpTimerText.hidden = true;
      resendOtpBtn.hidden = false;
    } else {
      otpTimerText.textContent = `Resend OTP in ${sec}s`;
    }
  }, 1000);
}

const loginHero = document.getElementById("loginHero");
const authLandingActions = document.getElementById("authLandingActions");
const authFormCard = document.getElementById("authFormCard");
const openLoginViewBtn = document.getElementById("openLoginViewBtn");
const openSignupViewBtn = document.getElementById("openSignupViewBtn");
const authTopBar = document.getElementById("authTopBar");
const loginFlowHead = document.getElementById("loginFlowHead");
const signupFlowHead = document.getElementById("signupFlowHead");
const authBottomQuestion = document.getElementById("authBottomQuestion");
const authBottomSwitchBtn = document.getElementById("authBottomSwitchBtn");
const signupNameInput = document.getElementById("signupNameInput");
const forgotPwBtn = document.getElementById("forgotPwBtn");
const existingLoginForm = document.getElementById("existingLoginForm");
const existingEmailInput = document.getElementById("existingEmailInput");
const existingPasswordInput = document.getElementById("existingPasswordInput");
const existingLoginError = document.getElementById("existingLoginError");
const toggleExistingPwBtn = document.getElementById("toggleExistingPwBtn");

let currentAuthMode = "landing";

function setAuthMode(mode) {
  currentAuthMode = mode;
  if (mode === "landing") {
    loginHero.hidden = false;
    authLandingActions.hidden = false;
    authFormCard.hidden = true;
    otpForm.hidden = true;
    passwordForm.hidden = true;
    return;
  }
  loginHero.hidden = true;
  authLandingActions.hidden = true;
  authFormCard.hidden = false;
  otpForm.hidden = true;
  passwordForm.hidden = true;

  if (mode === "login") {
    authTopBar.hidden = true;
    loginFlowHead.hidden = false;
    signupFlowHead.hidden = true;
    loginForm.hidden = true;
    existingLoginForm.hidden = false;
    authBottomQuestion.textContent = "Don't have an account?";
    authBottomSwitchBtn.textContent = "Sign up";
  } else {
    authTopBar.hidden = false;
    loginFlowHead.hidden = true;
    signupFlowHead.hidden = false;
    existingLoginForm.hidden = true;
    loginForm.hidden = false;
    authBottomQuestion.textContent = "Already have an account?";
    authBottomSwitchBtn.textContent = "Login";
  }
}

openLoginViewBtn.addEventListener("click", () => setAuthMode("login"));
openSignupViewBtn.addEventListener("click", () => setAuthMode("signup"));
authBottomSwitchBtn.addEventListener("click", () => {
  setAuthMode(currentAuthMode === "login" ? "signup" : "login");
});
forgotPwBtn.addEventListener("click", () => {
  const email = existingEmailInput.value.trim();
  if (email) loginEmailInput.value = email;
  setAuthMode("signup");
  showToast("Verify via Email OTP to set a new password");
});

const EYE_OPEN_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_CLOSED_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

toggleExistingPwBtn.addEventListener("click", () => {
  const isPw = existingPasswordInput.type === "password";
  existingPasswordInput.type = isPw ? "text" : "password";
  toggleExistingPwBtn.innerHTML = isPw ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
  toggleExistingPwBtn.setAttribute("aria-label", isPw ? "Hide password" : "Show password");
});

existingLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = existingEmailInput.value.trim();
  const password = existingPasswordInput.value;
  const btn = existingLoginForm.querySelector("button[type='submit']");
  btn.disabled = true;
  btn.textContent = "Logging in...";
  existingLoginError.hidden = true;

  try {
    if (!sb) throw new Error("Auth service unavailable");
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;

    localStorage.setItem("buzzzin_auth_email_v1", email);
    userProfile.email = email;
    if (data && data.user) {
      const { data: prof } = await sb.from("profiles").select("full_name, phone").eq("id", data.user.id).maybeSingle();
      if (prof) {
        if (prof.full_name) userProfile.name = prof.full_name;
        if (prof.phone) userProfile.phone = prof.phone;
      }
    }
    localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
    existingPasswordInput.value = "";
    loginPageOverlay.hidden = true;
    renderProfile();
  } catch (err) {
    existingLoginError.textContent = err.message || "Invalid email or password.";
    existingLoginError.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Login to BuzzzIn";
  }
});

function checkAuth() {
  const email = localStorage.getItem("buzzzin_auth_email_v1");
  if (!email) {
    setAuthMode("landing");
    loginPageOverlay.hidden = false;
  } else {
    loginPageOverlay.hidden = true;
    if (!userProfile.email) {
      userProfile.email = email;
      localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
    }
  }
}

loginEmailInput.addEventListener("input", () => {
  loginError.hidden = true;
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = loginEmailInput.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    loginError.textContent = "Please enter a valid email address.";
    loginError.hidden = false;
    return;
  }

  const submitBtn = loginForm.querySelector("button[type='submit']");
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending OTP...";
  loginError.hidden = true;

  try {
    const fullName = signupNameInput ? signupNameInput.value.trim() : "";
    if (fullName) {
      userProfile.name = fullName;
      localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
    }

    pendingEmail = email;
    pwPhoneDisplay.textContent = email;

    if (!REQUIRE_EMAIL_OTP) {
      loginForm.hidden = true;
      passwordForm.hidden = false;
      if (loginPhoneInput) loginPhoneInput.focus();
      return;
    }

    await sendSupabaseOtp(email);
    otpEmailDisplay.textContent = email;
    startOtpTimer();
    loginOtpInput.value = "";
    otpError.hidden = true;
    loginForm.hidden = true;
    otpForm.hidden = false;
    loginOtpInput.focus();
  } catch (err) {
    loginError.textContent = err.message || "Could not send OTP. Try again.";
    loginError.hidden = false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign Up";
  }
});

loginOtpInput.addEventListener("input", () => {
  loginOtpInput.value = loginOtpInput.value.replace(/\D/g, "").slice(0, 8);
  otpError.hidden = true;
});

otpBackBtn.addEventListener("click", () => {
  clearInterval(otpCountdown);
  otpForm.hidden = true;
  loginForm.hidden = false;
  otpError.hidden = true;
});

resendOtpBtn.addEventListener("click", async () => {
  try {
    await sendSupabaseOtp(pendingEmail);
    startOtpTimer();
    showToast("OTP resent to your email");
  } catch (err) {
    otpError.textContent = err.message || "Failed to resend OTP.";
    otpError.hidden = false;
  }
});

otpForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = loginOtpInput.value.trim();
  if (token.length < 6 || token.length > 8) {
    otpError.textContent = "Enter the 6–8 digit OTP from your email.";
    otpError.hidden = false;
    return;
  }

  const verifyBtn = otpForm.querySelector("button[type='submit']");
  verifyBtn.disabled = true;
  verifyBtn.textContent = "Verifying...";
  otpError.hidden = true;

  try {
    if (fallbackOtp) {
      if (token !== fallbackOtp) throw new Error("Invalid Demo OTP.");
    } else {
      const { error } = await sb.auth.verifyOtp({
        email: pendingEmail,
        token,
        type: "email"
      });
      if (error) throw error;
    }
    clearInterval(otpCountdown);
    otpForm.hidden = true;
    passwordForm.hidden = false;
    loginPasswordInput.focus();
  } catch (err) {
    otpError.textContent = err.message || "Invalid or expired OTP.";
    otpError.hidden = false;
  } finally {
    verifyBtn.disabled = false;
    verifyBtn.textContent = "Verify & Continue";
  }
});

pwBackBtn.addEventListener("click", () => {
  passwordForm.hidden = true;
  if (REQUIRE_EMAIL_OTP) {
    otpForm.hidden = false;
  } else {
    loginForm.hidden = false;
  }
  pwError.hidden = true;
});

togglePwBtn.addEventListener("click", () => {
  const isPw = loginPasswordInput.type === "password";
  loginPasswordInput.type = isPw ? "text" : "password";
  togglePwBtn.innerHTML = isPw ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
  togglePwBtn.setAttribute("aria-label", isPw ? "Hide password" : "Show password");
});

loginPasswordInput.addEventListener("input", () => {
  pwError.hidden = true;
});

if (loginPhoneInput) {
  loginPhoneInput.addEventListener("input", () => {
    loginPhoneInput.value = loginPhoneInput.value.replace(/\D/g, "").slice(0, 10);
    pwError.hidden = true;
  });
}

passwordForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const phoneDigits = loginPhoneInput ? loginPhoneInput.value.replace(/\D/g, "") : "";
  if (loginPhoneInput && phoneDigits.length !== 10) {
    pwError.textContent = "Please enter a valid 10-digit phone number.";
    pwError.hidden = false;
    return;
  }
  const pw = loginPasswordInput.value;
  if (pw.length < 8) {
    pwError.textContent = "Password must be at least 8 characters.";
    pwError.hidden = false;
    return;
  }
  if (sb) {
    if (REQUIRE_EMAIL_OTP) {
      await sb.auth.updateUser({ password: pw }).catch(() => {});
    } else {
      await sb.auth.signUp({ email: pendingEmail, password: pw }).catch(() => {});
    }
  }
  localStorage.setItem("buzzzin_auth_email_v1", pendingEmail);
  userProfile.email = pendingEmail;
  if (phoneDigits) userProfile.phone = phoneDigits;
  localStorage.setItem("buzzzin_profile_v1", JSON.stringify(userProfile));
  syncProfileToSupabase();
  if (loginPhoneInput) loginPhoneInput.value = "";
  loginPasswordInput.value = "";
  passwordForm.hidden = true;
  loginForm.hidden = false;
  loginPageOverlay.hidden = true;
  renderProfile();
});

const logoutBreakOverlay = document.getElementById("logoutBreakOverlay");

logoutBtn.addEventListener("click", async () => {
  if (sb) {
    await sb.auth.signOut().catch(() => {});
  }
  localStorage.removeItem("buzzzin_auth_email_v1");
  profileModal.hidden = true;
  loginEmailInput.value = "";

  // Trigger screen-break & "Bye!" animation
  logoutBreakOverlay.classList.remove("fade-out");
  logoutBreakOverlay.hidden = false;

  setTimeout(() => {
    logoutBreakOverlay.classList.add("fade-out");
    setAuthMode("landing");
    loginPageOverlay.hidden = false;
    setTimeout(() => {
      logoutBreakOverlay.hidden = true;
    }, 350);
  }, 1450);
});

checkAuth();

async function syncCatalogFromSupabase() {
  if (!sb) return;
  try {
    const [{ data: cats }, { data: prods }] = await Promise.all([
      sb.from("categories").select("id, name, emoji, bg").order("sort_order", { ascending: true }),
      sb.from("products").select("id, name, unit, price, category, image, eta, trending, in_stock, variants")
    ]);
    if (cats && cats.length > 0) {
      CATEGORIES = cats;
      saveCategories(cats);
    }
    if (prods && prods.length > 0) {
      PRODUCTS = prods.filter((p) => p.in_stock !== false);
      saveProducts(prods);
    }
    if ((cats && cats.length > 0) || (prods && prods.length > 0)) {
      renderAll();
      updateCartUI();
    }
  } catch (_) {}
}

syncCatalogFromSupabase();

const liveOrderBanner = document.getElementById("liveOrderBanner");
const trackOrderPageOverlay = document.getElementById("trackOrderPageOverlay");
const closeTrackOrderPage = document.getElementById("closeTrackOrderPage");
const trackOrderTitle = document.getElementById("trackOrderTitle");
const trackOrderSub = document.getElementById("trackOrderSub");
const trackOrderDetails = document.getElementById("trackOrderDetails");

let currentActiveOrder = null;
let liveOrderPollTimer = null;
let trackMap = null;
let trackRiderMarker = null;

function renderTrackOrderMap(order) {
  const mapEl = document.getElementById("trackOrderMap");
  if (!mapEl || typeof L === "undefined") return;

  const hasRiderGps = Number.isFinite(order.rider_lat) && Number.isFinite(order.rider_lng);
  const lat = hasRiderGps ? order.rider_lat : 12.9716;
  const lng = hasRiderGps ? order.rider_lng : 77.5946;

  if (!trackMap) {
    trackMap = L.map(mapEl, { zoomControl: false }).setView([lat, lng], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap"
    }).addTo(trackMap);
    trackRiderMarker = L.marker([lat, lng]).addTo(trackMap);
  } else {
    trackRiderMarker.setLatLng([lat, lng]);
    trackMap.setView([lat, lng], 16);
  }

  trackRiderMarker
    .bindPopup(hasRiderGps ? "Delivery partner is here" : "Waiting for rider live GPS")
    .openPopup();

  setTimeout(() => {
    if (trackMap) trackMap.invalidateSize();
  }, 180);
}

function findProductImageByName(itemName) {
  const clean = (itemName || "").toLowerCase();
  const base = clean.split(" (")[0].trim();
  const match = PRODUCTS.find((p) => {
    const pName = p.name.toLowerCase();
    return clean.startsWith(pName) || pName === base;
  });
  return match ? match.image : "assets/products/p1.jpg";
}

function renderTrackOrderPage() {
  if (!currentActiveOrder) return;
  const o = currentActiveOrder;
  trackOrderTitle.textContent = `Order #${o.id}`;
  trackOrderSub.textContent =
    o.status === "Out for Delivery"
      ? "Rider is on the way"
      : o.status === "Preparing"
      ? "Packing your order"
      : "Order placed · Waiting for rider";

  const itemList = Array.isArray(o.rawItems) && o.rawItems.length > 0
    ? o.rawItems
    : (o.items || "").split(", ").filter(Boolean).map((str) => {
        const m = str.match(/^(.*)\s+x(\d+)$/);
        return {
          name: m ? m[1] : str,
          qty: m ? Number(m[2]) : 1,
          price: null,
          image: findProductImageByName(m ? m[1] : str)
        };
      });

  const itemsRowsHtml = itemList
    .map((item) => {
      const img = item.image || findProductImageByName(item.name);
      const lineTotal = item.price ? `₹${item.price * item.qty}` : "";
      return `
        <div class="track-item-row">
          <img src="${img}" alt="${item.name}" class="track-item-img" />
          <div class="track-item-info">
            <div class="track-item-name">${item.name}</div>
            <div class="track-item-qty">Qty: ${item.qty}</div>
          </div>
          ${lineTotal ? `<div class="track-item-price">${lineTotal}</div>` : ""}
        </div>
      `;
    })
    .join("");

  trackOrderDetails.innerHTML = `
    ${
      o.otp
        ? `<div class="track-card">
            <span class="track-card-title">4-Digit Delivery OTP</span>
            <div class="track-otp-val">${o.otp}</div>
            <div class="live-order-meta">Share this OTP with your delivery partner at handover.</div>
          </div>`
        : ""
    }
    <div class="track-card">
      <span class="track-card-title">Items Ordered</span>
      <div class="track-items-list">${itemsRowsHtml}</div>
      <div class="track-total-row">
        <div>
          <div class="track-total-label">Total</div>
          <div class="track-payment-mode">Cash on Delivery (COD)</div>
        </div>
        <div class="track-total-amount">₹${o.total}</div>
      </div>
    </div>
  `;

  renderTrackOrderMap(o);
}

if (liveOrderBanner) {
  liveOrderBanner.addEventListener("click", () => {
    if (!currentActiveOrder) return;
    trackOrderPageOverlay.hidden = false;
    renderTrackOrderPage();
  });
}

if (closeTrackOrderPage) {
  closeTrackOrderPage.addEventListener("click", () => {
    trackOrderPageOverlay.hidden = true;
  });
}

async function refreshLiveOrderBanner() {
  if (!liveOrderBanner) return;
  let activeOrder = null;

  if (sb) {
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (user) {
        const { data } = await sb
          .from("orders")
          .select("id, items, grand_total, delivery_address, status, delivery_otp, rider_lat, rider_lng, created_at")
          .neq("status", "Delivered")
          .order("created_at", { ascending: false })
          .limit(1);
        if (data && data.length > 0) {
          const o = data[0];
          activeOrder = {
            id: o.id.slice(0, 6).toUpperCase(),
            items: (o.items || []).map((i) => `${i.name} x${i.qty}`).join(", "),
            rawItems: o.items || [],
            total: o.grand_total,
            location: o.delivery_address,
            status: o.status || "Placed",
            otp: o.delivery_otp || "",
            rider_lat: o.rider_lat,
            rider_lng: o.rider_lng
          };
        } else {
          orderHistory = orderHistory.map((o) => (o.status !== "Delivered" ? { ...o, status: "Delivered" } : o));
          localStorage.setItem("buzzzin_orders_v1", JSON.stringify(orderHistory));
        }
      }
    } catch (_) {}
  }

  if (!activeOrder && !sb) {
    activeOrder = orderHistory.find((o) => o.status && o.status !== "Delivered") || null;
  } else if (!activeOrder) {
    const hasSession = sb ? Boolean((await sb.auth.getSession()).data?.session) : false;
    if (!hasSession) {
      activeOrder = orderHistory.find((o) => o.status && o.status !== "Delivered") || null;
    }
  }

  currentActiveOrder = activeOrder;

  if (!activeOrder) {
    liveOrderBanner.hidden = true;
    liveOrderBanner.innerHTML = "";
    if (trackOrderPageOverlay && !trackOrderPageOverlay.hidden) {
      trackOrderPageOverlay.hidden = true;
      showToast("Order delivered!");
    }
    return;
  }

  liveOrderBanner.innerHTML = `
    <span class="live-order-status"><span class="live-pulse-dot"></span>Order on the way</span>
    <span class="live-order-arrow">&rsaquo;</span>
  `;
  liveOrderBanner.hidden = false;

  if (trackOrderPageOverlay && !trackOrderPageOverlay.hidden) {
    renderTrackOrderPage();
  }
}

if (sb) {
  sb.channel("student-live-order")
    .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
      refreshLiveOrderBanner();
    })
    .subscribe();
}
liveOrderPollTimer = setInterval(refreshLiveOrderBanner, 8000);
refreshLiveOrderBanner();

// Dismiss writing-animation splash loader
const splashLoader = document.getElementById("splashLoader");
if (splashLoader) {
  setTimeout(() => {
    splashLoader.classList.add("hide");
    setTimeout(() => {
      splashLoader.hidden = true;
    }, 400);
  }, 2000);
}

// Live sync if admin page edits in another tab
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEYS.categories || e.key === STORAGE_KEYS.products) {
    CATEGORIES = getCategories();
    PRODUCTS = getProducts();
    renderAll();
    updateCartUI();
  }
});

renderAll();
updateCartUI();
