document.addEventListener("DOMContentLoaded", function () {
  // بنشوف لو البايثون حاقن البيانات دي جوه الـ body كـ dataset
  const mainBody = document.body;
  const isSuccess = mainBody.getAttribute("data-success") === "true";
  const mealName = mainBody.getAttribute("data-meal-name");

  if (isSuccess) {
    const modal = document.getElementById("success-modal");
    const modalTitle = document.getElementById("modal-meal-title");

    if (modal) {
      // نغير اسم الوجبة جوه المودال لاسم الوجبة الحقيقية
      if (modalTitle && mealName) {
        modalTitle.innerText = mealName;
      }

      // إظهار المودال عن طريق تغيير كلاسات Tailwind
      modal.classList.remove("opacity-0", "pointer-events-none");
      modal.classList.add("opacity-100");

      const modalBox = modal.querySelector("div");
      if (modalBox) {
        modalBox.classList.remove("scale-90");
        modalBox.classList.add("scale-100");
      }
    }
  }
});

// دالة قفل المودال لو داس على Add Another Meal
function closeSuccessModal() {
  const modal = document.getElementById("success-modal");
  if (modal) {
    modal.classList.add("opacity-0", "pointer-events-none");
    modal.classList.remove("opacity-100");
  }
  // بنوديه على صفحة الإضافة الفاضية تاني من غير الـ POST داتا
  window.location.href = "/product/add";
}
