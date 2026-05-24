// static/js/cart.js

// دالة لجلب البيانات وتحديث السلة أول ما الصفحة تفتح
function renderCart() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartItemsContainer = document.getElementById("cart-items");
  const cartEmpty = document.getElementById("cart-empty");
  const cartSummary = document.getElementById("cart-summary");
  const badge = document.querySelector(".cart-badge");

  // تحديث بادج النافبار بعدد القطع الإجمالي
  if (badge) {
    badge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  if (cart.length === 0) {
    if (cartItemsContainer) cartItemsContainer.innerHTML = "";
    if (cartEmpty) {
      cartEmpty.classList.remove("hidden");
      cartEmpty.classList.add("flex");
    }
    if (cartSummary) cartSummary.classList.add("hidden");
    return;
  }

  if (cartEmpty) {
    cartEmpty.classList.remove("flex");
    cartEmpty.classList.add("hidden");
  }
  if (cartSummary) cartSummary.classList.remove("hidden");

  let html = "";
  let subtotal = 0;

  cart.forEach((item, index) => {
    let itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    // ضبط مسار الصورة
    let imgSrc = item.image.startsWith("http")
      ? item.image
      : `/static/${item.image}`;

    html += `
        <div class="bg-[#1b110d] border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <img src="${imgSrc}" class="w-20 h-20 object-cover rounded-xl border border-white/10" alt="${item.name}">
                <div>
                    <h4 class="text-lg font-bold text-white">${item.name}</h4>
                    <p class="text-orange-400 font-semibold mt-1">$${item.price.toFixed(2)}</p>
                </div>
            </div>
            <div class="flex items-center gap-6 justify-between w-full sm:w-auto">
                <div class="flex items-center bg-black/40 rounded-full border border-white/10 p-1">
                    <button onclick="updateQuantity(${index}, -1)" class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition font-bold text-lg">-</button>
                    <span class="w-8 text-center font-bold text-white text-sm">${item.quantity}</span>
                    <button onclick="updateQuantity(${index}, 1)" class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition font-bold text-lg">+</button>
                </div>
                <div class="flex items-center gap-4">
                    <span class="text-lg font-bold text-gray-200">$${itemTotal.toFixed(2)}</span>
                    <button onclick="removeItem(${index})" class="text-red-500 hover:text-red-400 transition p-1">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
        `;
  });

  if (cartItemsContainer) cartItemsContainer.innerHTML = html;

  // الحسابات الإجمالية
  let delivery = 5.0;
  let tax = subtotal * 0.05;
  let total = subtotal + delivery + tax;

  if (document.getElementById("summary-count")) {
    document.getElementById("summary-count").textContent =
      `${cart.reduce((sum, item) => sum + item.quantity, 0)} items`;
  }
  if (document.getElementById("summary-subtotal"))
    document.getElementById("summary-subtotal").textContent =
      `$${subtotal.toFixed(2)}`;
  if (document.getElementById("summary-tax"))
    document.getElementById("summary-tax").textContent = `$${tax.toFixed(2)}`;
  if (document.getElementById("summary-total"))
    document.getElementById("summary-total").textContent =
      `$${total.toFixed(2)}`;
}

// دالة تعديل الكمية
function updateQuantity(index, change) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart[index].quantity += change;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

// دالة حذف وجبة
function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

// دالة الشيك أوت
function proceedToCheckout() {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  window.location.href = "/checkout";
}

// تشغيل الدالة فور تحميل الصفحة
document.addEventListener("DOMContentLoaded", renderCart);
