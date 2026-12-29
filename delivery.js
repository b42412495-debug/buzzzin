const SUPABASE_URL = "https://igmbjfawadhslqqyxewl.supabase.co";
const SUPABASE_KEY = "sb_publishable_acr06Qz1aUepJC3q-Kun9w_KomC6Flr";
const riderSb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const riderStatusText = document.getElementById("riderStatusText");
const riderRefreshBtn = document.getElementById("riderRefreshBtn");
const riderSignOutBtn = document.getElementById("riderSignOutBtn");
const riderAuthSection = document.getElementById("riderAuthSection");
const riderLoginForm = document.getElementById("riderLoginForm");
const riderLoginError = document.getElementById("riderLoginError");
const riderWorkspace = document.getElementById("riderWorkspace");
const riderOrdersList = document.getElementById("riderOrdersList");

const newCountBadge = document.getElementById("newCountBadge");
const activeCountBadge = document.getElementById("activeCountBadge");
const doneCountBadge = document.getElementById("doneCountBadge");

const newOrderPopup = document.getElementById("newOrderPopup");
const popupOrderId = document.getElementById("popupOrderId");
const popupTotal = document.getElementById("popupTotal");
const popupStudent = document.getElementById("popupStudent");
const popupAddress = document.getElementById("popupAddress");
const popupNoteRow = document.getElementById("popupNoteRow");
const popupNote = document.getElementById("popupNote");
const popupItems = document.getElementById("popupItems");
const popupDismissBtn = document.getElementById("popupDismissBtn");
const popupAcceptBtn = document.getElementById("popupAcceptBtn");
const riderToast = document.getElementById("riderToast");

let currentTab = "new";
let currentUserId = null;
let ordersCache = [];
let seenOrderIds = new Set();
let initialLoadDone = false;
let popupOrderIdValue = null;
let realtimeChannel = null;
let pollTimer = null;
let wakeLock = null;
let geoWatchId = null;
let lastGeoPushAt = 0;

function startRiderGpsSharing() {
  if (!("geolocation" in navigator) || geoWatchId !== null) return;
  geoWatchId = navigator.geolocation.watchPosition(
    async (pos) => {
      const now = Date.now();
      if (now - lastGeoPushAt < 5000 || !riderSb || !currentUserId) return;
      const activeIds = ordersCache
        .filter((o) => o.status === "Out for Delivery" && o.rider_id === currentUserId)
        .map((o) => o.id);
      if (activeIds.length === 0) return;
      lastGeoPushAt = now;
      await riderSb
        .from("orders")
        .update({
          rider_lat: pos.coords.latitude,
          rider_lng: pos.coords.longitude
        })
        .in("id", activeIds);
    },
    () => {},
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
  );
}

function showRiderToast(msg) {
  riderToast.textContent = msg;
  riderToast.hidden = false;
  setTimeout(() => {
    riderToast.hidden = true;
  }, 2400);
}

function playAlertChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (_) {}
}

function showNewOrderPopup(order) {
  if (!order) return;
  popupOrderIdValue = order.id;
  popupOrderId.textContent = order.id.slice(0, 6).toUpperCase();
  popupTotal.textContent = order.grand_total;
  const s = order.student || {};
  popupStudent.textContent = [s.full_name || "Student", s.phone, s.email].filter(Boolean).join(" · ");
  popupAddress.textContent = order.delivery_address || "Live Location";
  if (order.delivery_note) {
    popupNote.textContent = order.delivery_note;
    popupNoteRow.hidden = false;
  } else {
    popupNoteRow.hidden = true;
  }
  popupItems.textContent = (order.items || []).map((i) => `${i.name} x${i.qty}`).join(", ");
  newOrderPopup.hidden = false;
  playAlertChime();

  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(`New BuzzzIn Order #${order.id.slice(0, 6).toUpperCase()}`, {
        body: `COD ₹${order.grand_total} · ${order.delivery_address || "Campus"}`
      });
    } catch (_) {}
  }
}

async function fetchOrders(triggerPopupForNew = true) {
  if (!riderSb) return;
  const { data: orders, error } = await riderSb
    .from("orders")
    .select("id, user_id, rider_id, items, grand_total, delivery_address, delivery_note, delivery_otp, status, created_at")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    showRiderToast(error.message);
    return;
  }

  const userIds = [...new Set((orders || []).map((o) => o.user_id).filter(Boolean))];
  const profileMap = {};
  if (userIds.length > 0) {
    const { data: profs } = await riderSb
      .from("profiles")
      .select("id, full_name, phone, email")
      .in("id", userIds);
    (profs || []).forEach((p) => {
      profileMap[p.id] = p;
    });
  }

  ordersCache = (orders || []).map((o) => ({
    ...o,
    student: profileMap[o.user_id] || {}
  }));

  if (initialLoadDone && triggerPopupForNew) {
    const brandNew = ordersCache.find((o) => o.status === "Placed" && !seenOrderIds.has(o.id));
    if (brandNew) showNewOrderPopup(brandNew);
  }

  ordersCache.forEach((o) => seenOrderIds.add(o.id));
  initialLoadDone = true;

  renderRiderOrders();
}

function renderRiderOrders() {
  const newOrders = ordersCache.filter((o) => o.status === "Placed");
  const activeOrders = ordersCache.filter(
    (o) => (o.status === "Out for Delivery" || o.status === "Preparing") && (!o.rider_id || o.rider_id === currentUserId)
  );
  const doneOrders = ordersCache.filter((o) => o.status === "Delivered" && (!o.rider_id || o.rider_id === currentUserId));

  newCountBadge.textContent = newOrders.length;
  activeCountBadge.textContent = activeOrders.length;
  doneCountBadge.textContent = doneOrders.length;

  const list = currentTab === "new" ? newOrders : currentTab === "active" ? activeOrders : doneOrders;

  if (!list.length) {
    const emptyMsg =
      currentTab === "new"
        ? "No new orders right now. You will get a pop-up alert as soon as a student orders!"
        : currentTab === "active"
        ? "No active deliveries. Accept a new order to start delivering."
        : "No completed deliveries yet.";
    riderOrdersList.innerHTML = `<div class="rider-empty">${emptyMsg}</div>`;
    return;
  }

  riderOrdersList.innerHTML = list
    .map((o) => {
      const shortId = o.id.slice(0, 6).toUpperCase();
      const s = o.student || {};
      const phoneHtml = s.phone ? `<a href="tel:${s.phone}">${s.phone}</a>` : s.email || "No phone";
      const itemsText = (o.items || []).map((i) => `${i.name} x${i.qty} (₹${i.price * i.qty})`).join(", ");
      const timeStr = new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      let actionHtml = "";
      let pillClass = "";
      if (o.status === "Placed") {
        actionHtml = `<button type="button" class="btn-green" data-accept-order="${o.id}">Accept Order</button>`;
      } else if (o.status === "Delivered") {
        pillClass = "done";
        actionHtml = `<div class="rider-meta">Delivered &middot; OTP (${o.delivery_otp || "----"}) verified</div>`;
      } else {
        pillClass = "active";
        actionHtml = `
          <div class="rider-otp-row">
            <input type="tel" maxlength="4" inputmode="numeric" class="rider-otp-input" placeholder="4-digit OTP" data-rider-otp="${o.id}" />
            <button type="button" class="btn-green" data-complete-order="${o.id}">Verify OTP &amp; Done</button>
          </div>
        `;
      }

      return `
        <article class="rider-order-card">
          <div class="rider-order-top">
            <span class="rider-order-id">Order #${shortId}</span>
            <span class="rider-pill ${pillClass}">${o.status}</span>
          </div>
          <div class="rider-meta">
            <div><strong>Student:</strong> ${s.full_name || "Student"} &middot; ${phoneHtml}</div>
            <div><strong>Address:</strong> ${o.delivery_address || "Live Location"}</div>
            ${o.delivery_note ? `<div><strong>Note:</strong> ${o.delivery_note}</div>` : ""}
            <div><strong>Time:</strong> ${timeStr} &middot; <strong>Collect COD: ₹${o.grand_total}</strong></div>
          </div>
          <div class="rider-items-box">${itemsText}</div>
          ${actionHtml}
        </article>
      `;
    })
    .join("");
}

async function acceptOrder(orderId) {
  if (!riderSb || !orderId || !currentUserId) return;
  const { data, error } = await riderSb
    .from("orders")
    .update({
      status: "Out for Delivery",
      rider_id: currentUserId,
      accepted_at: new Date().toISOString()
    })
    .eq("id", orderId)
    .is("rider_id", null)
    .select("id");

  if (error) {
    showRiderToast(error.message);
    return;
  }
  if (!data || data.length === 0) {
    newOrderPopup.hidden = true;
    showRiderToast("Order already accepted by another rider");
    await fetchOrders(false);
    return;
  }

  newOrderPopup.hidden = true;
  currentTab = "active";
  document.querySelectorAll(".rider-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.riderTab === "active");
  });
  showRiderToast("Order accepted! Head to delivery address");
  await fetchOrders(false);
}

async function completeOrderWithOtp(orderId) {
  const input = riderOrdersList.querySelector(`[data-rider-otp="${orderId}"]`);
  const entered = (input ? input.value : "").trim();
  const order = ordersCache.find((o) => o.id === orderId);
  if (!order) return;

  if (entered.length !== 4 || entered !== String(order.delivery_otp)) {
    showRiderToast("Incorrect 4-digit OTP — ask the customer again");
    return;
  }

  const { error } = await riderSb
    .from("orders")
    .update({ status: "Delivered", delivered_at: new Date().toISOString() })
    .eq("id", orderId);

  if (error) {
    showRiderToast(error.message);
    return;
  }

  showRiderToast("OTP verified! Order delivered");
  await fetchOrders(false);
}

function startLiveListener() {
  if (!riderSb) return;
  if (realtimeChannel) riderSb.removeChannel(realtimeChannel);
  realtimeChannel = riderSb
    .channel("delivery-orders")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => {
      fetchOrders(true);
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, () => {
      fetchOrders(false);
    })
    .subscribe();

  clearInterval(pollTimer);
  pollTimer = setInterval(() => fetchOrders(true), 8000);
}

async function checkRiderSession() {
  if (!riderSb) return;
  const { data: { session } } = await riderSb.auth.getSession();
  const role = session?.user?.app_metadata?.role;
  const allowed = role === "admin" || role === "rider";
  currentUserId = allowed ? session.user.id : null;

  riderAuthSection.hidden = allowed;
  riderWorkspace.hidden = !allowed;
  riderRefreshBtn.hidden = !allowed;
  riderSignOutBtn.hidden = !allowed;
  riderStatusText.textContent = allowed ? "Online · Listening for new orders" : "Offline";

  if (allowed) {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    if ("wakeLock" in navigator && !wakeLock) {
      navigator.wakeLock.request("screen").then((wl) => { wakeLock = wl; }).catch(() => {});
    }
    await fetchOrders(false);
    startLiveListener();
    startRiderGpsSharing();
  }
}

riderLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!riderSb) return;
  riderLoginError.hidden = true;
  const email = document.getElementById("riderEmailInput").value.trim();
  const password = document.getElementById("riderPasswordInput").value;

  const { data, error } = await riderSb.auth.signInWithPassword({ email, password });
  if (error) {
    riderLoginError.textContent = error.message;
    riderLoginError.hidden = false;
    return;
  }

  const role = data?.user?.app_metadata?.role;
  if (role !== "admin" && role !== "rider") {
    await riderSb.auth.signOut();
    riderLoginError.textContent = "This account does not have rider/admin access.";
    riderLoginError.hidden = false;
    return;
  }

  showRiderToast("You are online!");
  await checkRiderSession();
});

riderSignOutBtn.addEventListener("click", async () => {
  if (!riderSb) return;
  clearInterval(pollTimer);
  if (realtimeChannel) riderSb.removeChannel(realtimeChannel);
  await riderSb.auth.signOut();
  ordersCache = [];
  seenOrderIds.clear();
  initialLoadDone = false;
  await checkRiderSession();
});

riderRefreshBtn.addEventListener("click", () => fetchOrders(true));

document.querySelectorAll(".rider-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentTab = btn.dataset.riderTab;
    document.querySelectorAll(".rider-tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderRiderOrders();
  });
});

riderOrdersList.addEventListener("click", (e) => {
  const acceptId = e.target.dataset.acceptOrder;
  if (acceptId) {
    acceptOrder(acceptId);
    return;
  }
  const completeId = e.target.dataset.completeOrder;
  if (completeId) {
    completeOrderWithOtp(completeId);
  }
});

popupDismissBtn.addEventListener("click", () => {
  newOrderPopup.hidden = true;
});

popupAcceptBtn.addEventListener("click", () => {
  if (popupOrderIdValue) acceptOrder(popupOrderIdValue);
});

checkRiderSession();
