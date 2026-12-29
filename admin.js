let categories = getCategories();
let products = getProducts();

const statsText = document.getElementById("statsText");
const itemsList = document.getElementById("itemsList");
const categoriesList = document.getElementById("categoriesList");
const adminSearch = document.getElementById("adminSearch");
const adminCatFilter = document.getElementById("adminCatFilter");

const itemModal = document.getElementById("itemModal");
const itemForm = document.getElementById("itemForm");
const itemModalTitle = document.getElementById("itemModalTitle");
const variantsContainer = document.getElementById("variantsContainer");

const catModal = document.getElementById("catModal");
const catForm = document.getElementById("catForm");
const catModalTitle = document.getElementById("catModalTitle");

const adminToast = document.getElementById("adminToast");

function showToast(msg) {
  adminToast.textContent = msg;
  adminToast.hidden = false;
  setTimeout(() => {
    adminToast.hidden = true;
  }, 2200);
}

function populateCategoryDropdowns() {
  const currentFilter = adminCatFilter.value || "all";
  adminCatFilter.innerHTML = [
    `<option value="all">All Categories</option>`,
    ...categories.map((c) => `<option value="${c.id}">${c.name}</option>`)
  ].join("");
  adminCatFilter.value = currentFilter;

  const itemCatSelect = document.getElementById("itemCategory");
  itemCatSelect.innerHTML = categories
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join("");
}

function renderStats() {
  statsText.textContent = `${products.length} items · ${categories.length} categories`;
  const itemBadge = document.getElementById("navItemCount");
  const catBadge = document.getElementById("navCatCount");
  if (itemBadge) itemBadge.textContent = products.length;
  if (catBadge) catBadge.textContent = categories.length;
}

function renderItems() {
  const q = adminSearch.value.trim().toLowerCase();
  const catFilter = adminCatFilter.value;

  const filtered = products.filter((p) => {
    const matchCat = catFilter === "all" || p.category === catFilter;
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtered.length === 0) {
    itemsList.innerHTML = `<p style="text-align:center;color:#6b7280;font-size:13px;padding:24px 0;">No items match your filter.</p>`;
    return;
  }

  itemsList.innerHTML = filtered
    .map((p) => {
      const cat = categories.find((c) => c.id === p.category);
      const catLabel = cat ? cat.name : p.category;
      const variantNote = p.variants && p.variants.length ? ` &middot; ${p.variants.length} options` : "";
      return `
        <div class="row-card">
          <div class="row-left">
            <img class="row-thumb" src="${p.image || "assets/products/p1.jpg"}" alt="${p.name}" />
            <div class="row-info">
              <div class="row-title">${p.name}</div>
              <div class="row-meta">${catLabel} &middot; ₹${p.price}${variantNote}</div>
            </div>
          </div>
          <div class="row-actions">
            <button class="icon-action" data-edit-item="${p.id}" type="button">Edit</button>
            <button class="icon-action del" data-del-item="${p.id}" type="button">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function getCatImages(catId) {
  const imgs = [];
  for (const p of products) {
    if (p.category !== catId) continue;
    const src = p.image || (p.variants && p.variants[0] && p.variants[0].image);
    if (src && !imgs.includes(src)) imgs.push(src);
    if (imgs.length === 4) break;
  }
  return imgs;
}

function renderCategories() {
  categoriesList.innerHTML = categories
    .map((c) => {
      const count = products.filter((p) => p.category === c.id).length;
      const imgs = getCatImages(c.id);
      let thumbHtml = `<span style="font-size:14px;color:#6b7280;font-weight:700;">+</span>`;
      if (imgs.length === 1) {
        thumbHtml = `<img class="cat-single-mini" src="${imgs[0]}" alt="${c.name}" />`;
      } else if (imgs.length > 1) {
        thumbHtml = `<div class="cat-collage-mini">${imgs.map((s) => `<img src="${s}" alt="" />`).join("")}</div>`;
      }
      return `
        <div class="row-card">
          <div class="row-left">
            <div class="cat-emoji-box ${c.bg || "bg-amber"}">${thumbHtml}</div>
            <div class="row-info">
              <div class="row-title">${c.name}</div>
              <div class="row-meta">${count} item${count === 1 ? "" : "s"}</div>
            </div>
          </div>
          <div class="row-actions">
            <button class="icon-action" data-edit-cat="${c.id}" type="button">Edit</button>
            <button class="icon-action del" data-del-cat="${c.id}" type="button">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function refreshAll() {
  renderStats();
  populateCategoryDropdowns();
  renderItems();
  renderCategories();
}

function addVariantRow(label = "", price = "", image = "") {
  const row = document.createElement("div");
  row.className = "variant-row";
  row.dataset.image = image || "";
  row.innerHTML = `
    <input type="text" class="v-label" placeholder="Label (e.g. ₹20 Pack)" value="${label}" required />
    <input type="number" class="v-price" placeholder="₹" min="1" value="${price}" required />
    <button type="button" class="variant-del" aria-label="Remove variant">&times;</button>
  `;
  row.querySelector(".variant-del").addEventListener("click", () => row.remove());
  variantsContainer.appendChild(row);
}

function openItemModal(product = null) {
  variantsContainer.innerHTML = "";
  if (product) {
    itemModalTitle.textContent = "Edit Item";
    document.getElementById("itemId").value = product.id;
    document.getElementById("itemName").value = product.name;
    document.getElementById("itemCategory").value = product.category;
    document.getElementById("itemPrice").value = product.price;
    document.getElementById("itemUnit").value = product.unit || "";
    document.getElementById("itemImage").value = product.image || "";
    document.getElementById("itemTrending").checked = Boolean(product.trending);
    document.getElementById("itemBadge18").checked = Boolean(product.badge18);
    if (product.variants) {
      product.variants.forEach((v) => addVariantRow(v.label, v.price, v.image || ""));
    }
  } else {
    itemModalTitle.textContent = "Add Item";
    itemForm.reset();
    document.getElementById("itemId").value = "";
    if (categories.length) {
      document.getElementById("itemCategory").value = categories[0].id;
    }
  }
  itemModal.hidden = false;
}

function openCatModal(cat = null) {
  if (cat) {
    catModalTitle.textContent = "Edit Category";
    document.getElementById("catId").value = cat.id;
    document.getElementById("catName").value = cat.name;
    document.getElementById("catBg").value = cat.bg || "bg-amber";
  } else {
    catModalTitle.textContent = "Add Category";
    catForm.reset();
    document.getElementById("catId").value = "";
  }
  catModal.hidden = false;
}

// Tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const tab = btn.dataset.tab;
    document.getElementById("itemsTab").hidden = tab !== "items";
    document.getElementById("categoriesTab").hidden = tab !== "categories";
    document.getElementById("ordersTab").hidden = tab !== "orders";
    if (tab === "orders") checkAdminSessionAndLoadOrders();
  });
});

adminSearch.addEventListener("input", renderItems);
adminCatFilter.addEventListener("change", renderItems);

document.getElementById("addItemBtn").addEventListener("click", () => openItemModal(null));
document.getElementById("closeItemModal").addEventListener("click", () => (itemModal.hidden = true));
document.getElementById("cancelItemBtn").addEventListener("click", () => (itemModal.hidden = true));
document.getElementById("addVariantBtn").addEventListener("click", () => addVariantRow());

document.getElementById("addCatBtn").addEventListener("click", () => openCatModal(null));
document.getElementById("quickAddCatBtn").addEventListener("click", () => openCatModal(null));
document.getElementById("inlineAddCatBtn").addEventListener("click", () => openCatModal(null));
document.getElementById("closeCatModal").addEventListener("click", () => (catModal.hidden = true));
document.getElementById("cancelCatBtn").addEventListener("click", () => (catModal.hidden = true));

// Local image upload to data URL
document.getElementById("itemImageFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    document.getElementById("itemImage").value = reader.result;
  };
  reader.readAsDataURL(file);
});

// Save Item
itemForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("itemId").value || `item_${Date.now()}`;
  const variants = Array.from(variantsContainer.querySelectorAll(".variant-row")).map((row) => {
    const obj = {
      label: row.querySelector(".v-label").value.trim(),
      price: Number(row.querySelector(".v-price").value)
    };
    if (row.dataset.image) obj.image = row.dataset.image;
    return obj;
  });

  const itemObj = {
    id,
    name: document.getElementById("itemName").value.trim(),
    category: document.getElementById("itemCategory").value,
    price: Number(document.getElementById("itemPrice").value),
    unit: document.getElementById("itemUnit").value.trim(),
    image: document.getElementById("itemImage").value.trim() || "assets/products/p1.jpg",
    trending: document.getElementById("itemTrending").checked,
    badge18: document.getElementById("itemBadge18").checked
  };
  if (variants.length > 0) itemObj.variants = variants;

  const idx = products.findIndex((p) => p.id === id);
  if (idx >= 0) {
    products[idx] = itemObj;
  } else {
    products.unshift(itemObj);
  }
  saveProducts(products);
  itemModal.hidden = true;
  refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
  showToast("Item saved!");
});

// Save Category
catForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const existingId = document.getElementById("catId").value;
  const name = document.getElementById("catName").value.trim();
  const id = existingId || name.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_" + Date.now().toString().slice(-4);

  const catObj = {
    id,
    name,
    bg: document.getElementById("catBg").value
  };

  const idx = categories.findIndex((c) => c.id === id);
  if (idx >= 0) {
    categories[idx] = catObj;
  } else {
    categories.push(catObj);
  }
  saveCategories(categories);
  catModal.hidden = true;
  refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
  if (!itemModal.hidden) {
    document.getElementById("itemCategory").value = id;
  }
  showToast("Category saved!");
});

// Edit / Delete Item clicks
itemsList.addEventListener("click", (e) => {
  const editId = e.target.dataset.editItem;
  if (editId) {
    const item = products.find((p) => p.id === editId);
    if (item) openItemModal(item);
    return;
  }
  const delId = e.target.dataset.delItem;
  if (delId) {
    if (!confirm("Delete this item?")) return;
    products = products.filter((p) => p.id !== delId);
    saveProducts(products);
    refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
    showToast("Item deleted");
  }
});

// Edit / Delete Category clicks
categoriesList.addEventListener("click", (e) => {
  const editId = e.target.dataset.editCat;
  if (editId) {
    const cat = categories.find((c) => c.id === editId);
    if (cat) openCatModal(cat);
    return;
  }
  const delId = e.target.dataset.delCat;
  if (delId) {
    if (categories.length <= 1) {
      alert("Keep at least one category.");
      return;
    }
    if (!confirm("Delete this category and its items?")) return;
    categories = categories.filter((c) => c.id !== delId);
    products = products.filter((p) => p.category !== delId);
    saveCategories(categories);
    saveProducts(products);
    refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
    showToast("Category deleted");
  }
});

document.getElementById("resetAllBtn").addEventListener("click", () => {
  if (!confirm("Reset all categories and items back to default?")) return;
  resetStoreData();
  categories = getCategories();
  products = getProducts();
  refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
  showToast("Restored defaults");
});

refreshAll();

// --- Live Orders & 4-Digit Delivery OTP Verification (Supabase) ---
const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const adminSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const adminAuthBox = document.getElementById("adminAuthBox");
const adminOrdersWorkspace = document.getElementById("adminOrdersWorkspace");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginError = document.getElementById("adminLoginError");
const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
const adminSignOutBtn = document.getElementById("adminSignOutBtn");
const orderSearchInput = document.getElementById("orderSearchInput");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const adminOrdersList = document.getElementById("adminOrdersList");
const navOrdersCount = document.getElementById("navOrdersCount");

let cachedAdminOrders = [];

async function checkAdminSessionAndLoadOrders() {
  if (!adminSb) return;
  const { data: { session } } = await adminSb.auth.getSession();
  const isAdmin = Boolean(session?.user?.app_metadata?.role === "admin");

  adminAuthBox.hidden = isAdmin;
  adminOrdersWorkspace.hidden = !isAdmin;
  refreshOrdersBtn.hidden = !isAdmin;
  adminSignOutBtn.hidden = !isAdmin;

  if (isAdmin) {
    await loadAdminOrders();
  }
}

async function loadAdminOrders() {
  if (!adminSb) return;
  adminOrdersList.innerHTML = `<p class="panel-sub">Loading orders...</p>`;
  const { data: orders, error } = await adminSb
    .from("orders")
    .select("id, user_id, items, item_total, delivery_fee, platform_fee, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    adminOrdersList.innerHTML = `<p class="admin-login-error">Failed to load orders: ${error.message}</p>`;
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await adminSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  cachedAdminOrders = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  const activeCount = cachedAdminOrders.filter((o) => o.status !== "Delivered").length;
  if (navOrdersCount) navOrdersCount.textContent = activeCount;
  renderAdminOrders();
}

function renderAdminOrders() {
  const q = (orderSearchInput.value || "").trim().toLowerCase();
  const statusFilter = orderStatusFilter.value || "all";

  const filtered = cachedAdminOrders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const shortId = o.id.slice(0, 6).toLowerCase();
    const sName = (o.student.full_name || "").toLowerCase();
    const sPhone = (o.student.phone || "").toLowerCase();
    const addr = (o.delivery_address || "").toLowerCase();
    const matchQuery = !q || shortId.includes(q) || sName.includes(q) || sPhone.includes(q) || addr.includes(q);
    return matchStatus && matchQuery;
  });

  if (!filtered.length) {
    adminOrdersList.innerHTML = `<p class="panel-sub">No matching orders found.</p>`;
    return;
  }

  adminOrdersList.innerHTML = filtered
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const timeStr = new Date(o.created_at).toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const studentLine = [o.student.full_name || "Student", o.student.phone, o.student.email].filter(Boolean).join(" · ");
      const isDelivered = o.status === "Delivered";

      return `
        <article class="admin-order-card" data-order-id="${o.id}">
          <div class="admin-order-top">
            <span class="admin-order-id">Order #${shortId}</span>
            <span class="admin-order-badge ${isDelivered ? "delivered" : ""}">${o.status || "Placed"}</span>
          </div>
          <div class="admin-order-student">${studentLine}</div>
          <div class="admin-order-meta">
            <div><strong>Address:</strong> ${o.delivery_address || "N/A"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>COD Total: ₹${o.grand_total}</strong></div>
          </div>
          <div class="admin-order-items">${itemsText}</div>
          <div class="admin-order-actions">
            ${
              isDelivered
                ? `<span class="admin-order-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</span>`
                : `
                  <select class="admin-status-select" data-status-select="${o.id}">
                    <option value="Placed" ${o.status === "Placed" ? "selected" : ""}>Placed</option>
                    <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                    <option value="Out for Delivery" ${o.status === "Out for Delivery" ? "selected" : ""}>Out for Delivery</option>
                  </select>
                  <button type="button" class="btn-secondary btn-sm" data-update-status="${o.id}">Update</button>
                  <input type="text" maxlength="4" inputmode="numeric" class="admin-otp-input" placeholder="4-digit OTP" data-otp-input="${o.id}" />
                  <button type="button" class="btn-primary btn-sm" data-verify-otp="${o.id}">Verify &amp; Deliver</button>
                `
            }
          </div>
        </article>
      `;
    })
    .join("");
}

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!adminSb) return;
  adminLoginError.hidden = true;
  const email = document.getElementById("adminLoginEmail").value.trim();
  const password = document.getElementById("adminLoginPassword").value;

  const { data, error } = await adminSb.auth.signInWithPassword({ email, password });
  if (error) {
    adminLoginError.textContent = error.message;
    adminLoginError.hidden = false;
    return;
  }
  if (data?.user?.app_metadata?.role !== "admin") {
    await adminSb.auth.signOut();
    adminLoginError.textContent = "This account does not have admin access.";
    adminLoginError.hidden = false;
    return;
  }
  showToast("Admin signed in");
  await checkAdminSessionAndLoadOrders();
});

refreshOrdersBtn.addEventListener("click", loadAdminOrders);

adminSignOutBtn.addEventListener("click", async () => {
  if (!adminSb) return;
  await adminSb.auth.signOut();
  cachedAdminOrders = [];
  if (navOrdersCount) navOrdersCount.textContent = "0";
  await checkAdminSessionAndLoadOrders();
  showToast("Signed out");
});

orderSearchInput.addEventListener("input", renderAdminOrders);
orderStatusFilter.addEventListener("change", renderAdminOrders);

adminOrdersList.addEventListener("click", async (e) => {
  const statusOrderId = e.target.dataset.updateStatus;
  if (statusOrderId) {
    const sel = adminOrdersList.querySelector(`[data-status-select="${statusOrderId}"]`);
    const nextStatus = sel ? sel.value : "Placed";
    const { error } = await adminSb.from("orders").update({ status: nextStatus }).eq("id", statusOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(`Status updated to ${nextStatus}`);
    await loadAdminOrders();
    return;
  }

  const verifyOrderId = e.target.dataset.verifyOtp;
  if (verifyOrderId) {
    const input = adminOrdersList.querySelector(`[data-otp-input="${verifyOrderId}"]`);
    const entered = (input ? input.value : "").trim();
    const order = cachedAdminOrders.find((o) => o.id === verifyOrderId);
    if (!order) return;
    if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
      showToast("Incorrect 4-digit OTP");
      return;
    }
    const { error } = await adminSb.from("orders").update({ status: "Delivered" }).eq("id", verifyOrderId);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast("OTP verified! Order marked Delivered");
    await loadAdminOrders();
  }
});

checkAdminSessionAndLoadOrders();
