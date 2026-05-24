// static/js/checkout.js

document.addEventListener("DOMContentLoaded", () => {
  // توحيد اسم السلة ليكون 'cart' زيه زي بقية ملفات المشروع
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  // حساب الفاتورة بنفس آلية عمل الكارت لضمان تطابق الأرقام
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0,
  );
  const delivery = subtotal > 0 ? 5.0 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + delivery + tax;

  // رندر وعرض المنتجات في مراجعة الطلب (Checkout Screen)
  const itemsEl = document.getElementById("checkout-items");
  if (itemsEl) {
    itemsEl.innerHTML = cart.length
      ? cart
          .map(
            (item) => `
                <div class="flex justify-between items-center bg-black/20 p-2 rounded-lg border border-white/5">
                    <span>${item.quantity || 1}x ${item.name}</span>
                    <span class="text-white font-medium">$${(item.price * (item.quantity || 1)).toFixed(2)}</span>
                </div>
            `,
          )
          .join("")
      : '<p class="text-gray-500 text-sm">Your cart is empty.</p>';
  }

  // تحديث نصوص الفواتير والضرائب في الـ HTML واجهة المستخدم
  if (document.getElementById("co-subtotal"))
    document.getElementById("co-subtotal").textContent =
      `$${subtotal.toFixed(2)}`;
  if (document.getElementById("co-delivery"))
    document.getElementById("co-delivery").textContent =
      `$${delivery.toFixed(2)}`;
  if (document.getElementById("co-tax"))
    document.getElementById("co-tax").textContent = `$${tax.toFixed(2)}`;
  if (document.getElementById("co-total"))
    document.getElementById("co-total").textContent = `$${total.toFixed(2)}`;

  // تفعيل حدث الضغط على زرار Confirm Order وإرسال الأوردر للداتا بيز بالـ AJAX
  const confirmBtn = document.getElementById("confirm-order-btn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", async () => {
      const nameInput = document.getElementById("full-name")?.value.trim();
      const phoneInput = document.getElementById("phone-number")?.value.trim();
      const addressInput = document.getElementById("address")?.value.trim();
      const paymentMethod =
        document.querySelector('input[name="payment"]:checked')?.value ||
        "Cash on Delivery";

      if (!nameInput || !phoneInput || !addressInput) {
        alert("Please fill in all your delivery details! 📋");
        return;
      }

      if (cart.length === 0) {
        alert("Your cart is empty! Add some items first.");
        return;
      }

      // تجهيز الـ Payload بنفس مسميات حقول الـ Backend المحدثة
      const orderData = {
        customer_name: nameInput,
        phone: phoneInput,
        address: addressInput,
        payment_method: paymentMethod,
        total_price: total,
        items: cart.map((item) => ({
          name: item.name,
          quantity: item.quantity || 1,
        })),
      };

      confirmBtn.textContent = "Processing... ⏳";
      confirmBtn.disabled = true;

      try {
        const response = await fetch("/order/api/place-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderData),
        });

        const result = await response.json();

        if (response.ok) {
          // مسح سلة المشتريات وتنبيه العميل بنجاح العملية وتوجيهه للداشبورد
          localStorage.removeItem("cart");
          confirmBtn.textContent = "✅ Order Placed!";
          confirmBtn.classList.replace("from-orange-500", "from-green-500");

          setTimeout(() => {
            window.location.href = "/order/list";
          }, 1500);
        } else {
          alert(result.message || "Something went wrong.");
          confirmBtn.textContent = "Confirm Order";
          confirmBtn.disabled = false;
        }
      } catch (error) {
        console.error("Error placing order:", error);
        alert("Server connection failed.");
        confirmBtn.textContent = "Confirm Order";
        confirmBtn.disabled = false;
      }
    });
  }
});
