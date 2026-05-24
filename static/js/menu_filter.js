// static/js/menu_filter.js

document.addEventListener("DOMContentLoaded", function () {
  // ربط حدث البحث بالمدخلات
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const q = this.value.toLowerCase();
      const cards = document.querySelectorAll("#meals-grid [data-category]");
      let visible = 0;

      cards.forEach((c) => {
        const nameElement = c.querySelector("h3");
        if (nameElement) {
          const name = nameElement.textContent.toLowerCase();
          const show = name.includes(q);
          c.style.display = show ? "" : "none";
          if (show) visible++;
        }
      });

      const noResults = document.getElementById("no-results");
      if (noResults) {
        noResults.classList.toggle("hidden", visible > 0);
      }
    });
  }
});

// دالة الفلترة حسب الأقسام
function filterCategory(cat) {
  document.querySelectorAll(".cat-btn").forEach((b) => {
    const isCurrent = b.dataset.cat === cat;
    b.classList.toggle("bg-orange-500", isCurrent);
    b.classList.toggle("text-white", isCurrent);
    b.classList.toggle("shadow-[0_0_15px_rgba(255,136,0,0.3)]", isCurrent);
    b.classList.toggle("bg-[#241611]", !isCurrent);
    b.classList.toggle("text-gray-400", !isCurrent);
  });

  const cards = document.querySelectorAll("#meals-grid [data-category]");
  let visible = 0;

  cards.forEach((c) => {
    const show =
      cat === "all" || c.dataset.category.toLowerCase() === cat.toLowerCase();
    c.style.display = show ? "" : "none";
    if (show) visible++;
  });

  const noResults = document.getElementById("no-results");
  if (noResults) {
    noResults.classList.toggle("hidden", visible > 0);
  }
}
