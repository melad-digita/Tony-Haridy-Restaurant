/* =============================================
   Tony & Haridy — Main JS
   Cart, Smooth Scroll, Mobile Menu, Toast
============================================= */

/* ---------- CONTACT FORM ---------- */
function handleContact(e) {
  e.preventDefault();
  const name = document.getElementById("contact-name")?.value.trim();
  const email = document.getElementById("contact-email")?.value.trim();
  const msg = document.getElementById("contact-msg")?.value.trim();
  if (!name || !email || !msg) {
    showToast("Please fill in all fields 😊");
    return;
  }
  showToast(`Thanks <strong>${name}</strong>! We'll get back to you soon 🚀`);
  document.getElementById("contact-name").value = "";
  document.getElementById("contact-email").value = "";
  document.getElementById("contact-msg").value = "";
}

/* ---------- CART STATE ---------- */
// توحيد اسم السلة ليكون 'cart' في المشروع كله
let cart = JSON.parse(localStorage.getItem("cart") || "[]");

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const total = cart.reduce((s, i) => s + (i.quantity || 1), 0);
  document.querySelectorAll(".cart-badge").forEach((el) => {
    el.textContent = total;
    el.style.display = total === 0 ? "none" : "flex";
  });
}

function addToCart(id, name, price, img) {
  const existing = cart.find((i) => String(i.id) === String(id));
  if (existing) {
    existing.quantity++;
  } else {
    // توحيد أسماء الحقول إلى (image و quantity) لتطابق ملف الـ Cart والـ Checkout
    cart.push({
      id: id,
      name: name,
      price: parseFloat(price),
      image: img,
      quantity: 1,
    });
  }
  saveCart();
  showToast(`<span class="font-bold">${name}</span> added to cart 🔥`);
}

function removeFromCart(id) {
  cart = cart.filter((i) => String(i.id) !== String(id));
  saveCart();
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((i) => String(i.id) === String(id));
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) removeFromCart(id);
  else {
    saveCart();
    renderCart();
  }
}

/* ---------- CART PAGE RENDER ---------- */
function renderCart() {
  const listEl = document.getElementById("cart-items");
  const emptyEl = document.getElementById("cart-empty");
  const summaryEl = document.getElementById("cart-summary");
  if (!listEl) return;

  if (cart.length === 0) {
    listEl.innerHTML = "";
    if (emptyEl) emptyEl.style.display = "flex";
    if (summaryEl) summaryEl.style.display = "none";
    return;
  }

  if (emptyEl) emptyEl.style.display = "none";
  if (summaryEl) summaryEl.style.display = "block";

  listEl.innerHTML = cart
    .map(
      (item) => `
    <div class="bg-[#241611] border border-white/5 rounded-3xl p-5 flex flex-col sm:flex-row items-center gap-6 shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all duration-300">
      <img src="${item.image.startsWith("http") ? item.image : "/static/" + item.image}" class="w-32 h-24 object-cover rounded-2xl" alt="${item.name}">
      <div class="flex-1 text-center sm:text-left">
        <h3 class="text-xl font-bold text-white">${item.name}</h3>
        <p class="text-orange-400 font-bold text-lg mt-1">$${(item.price * item.quantity).toFixed(2)}</p>
        <p class="text-gray-500 text-sm">$${item.price.toFixed(2)} each</p>
      </div>
      <div class="flex items-center gap-4">
        <div class="flex items-center bg-[#120b08] rounded-full px-2 py-1 border border-white/10">
          <button onclick="changeQty('${item.id}', -1)" class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition text-lg">−</button>
          <span class="w-8 text-center font-semibold">${item.quantity}</span>
          <button onclick="changeQty('${item.id}', 1)" class="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition text-lg">+</button>
        </div>
        <button onclick="removeFromCart('${item.id}')" class="w-10 h-10 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  `,
    )
    .join("");

  updateSummary();
}

function updateSummary() {
  // حساب الحسبة بناءً على البيانات المتوافقة الجديدة (توصيل ثابت 5$ وضريبة 5% كما في كارت وصفحة الشيك أوت)
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal > 0 ? 5.0 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + delivery + tax;
  const count = cart.reduce((s, i) => s + i.quantity, 0);

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set("summary-count", `${count} item${count !== 1 ? "s" : ""}`);
  set("summary-subtotal", `$${subtotal.toFixed(2)}`);
  set("summary-delivery", `$${delivery.toFixed(2)}`);
  set("summary-tax", `$${tax.toFixed(2)}`);
  set("summary-total", `$${total.toFixed(2)}`);
}

/* ---------- TOAST ---------- */
function showToast(msg) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "fixed bottom-6 right-6 z-[100] flex flex-col gap-3";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className =
    "bg-[#241611] border border-orange-500/40 text-white px-5 py-4 rounded-2xl shadow-[0_10px_30px_rgba(255,136,0,0.2)] flex items-center gap-3 text-sm max-w-xs translate-x-10 opacity-0 transition-all duration-500";
  toast.innerHTML = `<span class="text-orange-400 text-xl">🛒</span><span>${msg}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.transform = "translateX(0)";
    toast.style.opacity = "1";
  });
  setTimeout(() => {
    toast.style.transform = "translateX(10px)";
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 500);
  }, 3000);
}

/* ---------- MOBILE MENU ---------- */
function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", () => {
    menu.classList.toggle("hidden");
  });
}

/* ---------- PREMIUM SMOOTH SCROLL ---------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

/* ---------- SCROLL REVEAL (Intersection Observer) ---------- */
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ---------- NAVBAR SCROLL EFFECT ---------- */
function initNavbarScroll() {
  const nav = document.querySelector("nav");
  if (!nav) return;
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      nav.classList.add("nav-scrolled");
    } else {
      nav.classList.remove("nav-scrolled");
    }
  });
}

// دالة للانتقال لصفحة الشيك أوت مستخدمة في زرار cart.html
function proceedToCheckout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  window.location.href = "/checkout";
}

/* ---------- INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCart();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initNavbarScroll();

  /* Add to cart buttons */
  document.querySelectorAll("[data-add-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart(
        btn.dataset.id,
        btn.dataset.name,
        btn.dataset.price,
        btn.dataset.img,
      );
    });
  });
});
