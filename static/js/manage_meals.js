// static/js/manage_meals.js

let mealToDelete = null;

document.addEventListener("DOMContentLoaded", () => {
  // ربط كافة أزرار الحذف في الجريد بمستمع الحدث عبر سمة الـ Class والـ Data
  document.querySelectorAll(".delete-meal-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const name = btn.getAttribute("data-name");
      askDelete(id, name);
    });
  });

  // ربط أزرار الإلغاء والـتأكيد في المودال بمستمعات الأحداث
  const cancelBtn = document.getElementById("cancel-delete-btn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", cancelDelete);
  }

  const confirmBtn = document.getElementById("confirm-delete-btn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", confirmDelete);
  }
});

function askDelete(id, name) {
  mealToDelete = id;
  const deleteNameEl = document.getElementById("delete-meal-name");
  if (deleteNameEl) {
    deleteNameEl.textContent = name;
  }
  const deleteModalEl = document.getElementById("delete-modal");
  if (deleteModalEl) {
    deleteModalEl.style.display = "flex";
  }
}

function cancelDelete() {
  mealToDelete = null;
  const deleteModalEl = document.getElementById("delete-modal");
  if (deleteModalEl) {
    deleteModalEl.style.display = "none";
  }
}

async function confirmDelete() {
  if (!mealToDelete) {
    showToast("خطأ: لم يتم تحديد وجبة للحذف!", true);
    return;
  }

  // حفظ المعرف في متغير محلي قبل تصفيره وإغلاق المودال
  const idToDelete = mealToDelete;
  cancelDelete();

  try {
    console.log("Attempting to delete meal ID:", idToDelete);

    const res = await fetch(`/product/delete/${idToDelete}`, {
      method: "POST",
    });

    // قراءة الرد كنص عادي لمعالجة أي خطأ بوضوح
    const textResponse = await res.text();
    console.log("Raw Server Response:", textResponse);

    let data;
    try {
      data = JSON.parse(textResponse);
    } catch (parseError) {
      console.error("Failed to parse response as JSON:", parseError);
      const cleanText = textResponse
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .substring(0, 120)
        .trim();
      showToast(`خطأ الخادم: ${cleanText || "استجابة غير صالحة"}`, true);
      return;
    }

    if (data.status === "success") {
      const card = document.getElementById(`meal-card-${idToDelete}`);
      if (card) {
        card.style.transition = "all 0.3s ease";
        card.style.opacity = "0";
        card.style.transform = "scale(0.9)";
        setTimeout(() => card.remove(), 300);
      }
      showToast("Meal deleted successfully!");
    } else {
      showToast("Error: " + (data.message || "Could not delete"), true);
    }
  } catch (e) {
    showToast("Network error, please try again.", true);
  }
}

function showToast(msg, isError = false) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (toast && toastMsg) {
    toastMsg.textContent = msg;
    toast.querySelector("div").className = isError
      ? "bg-red-500/90 text-white px-6 py-3 rounded-2xl shadow-xl font-semibold flex items-center gap-2"
      : "bg-green-500/90 text-white px-6 py-3 rounded-2xl shadow-xl font-semibold flex items-center gap-2";
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 5000);
  }
}
