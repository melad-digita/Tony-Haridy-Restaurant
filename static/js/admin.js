// static/js/admin.js

function switchImageTab(tab) {
  var tabUrl = document.getElementById("tab-btn-url");
  var tabFile = document.getElementById("tab-btn-file");
  var groupUrl = document.getElementById("image-url-group");
  var groupFile = document.getElementById("image-file-group");

  if (tab === "url") {
    if (tabUrl)
      tabUrl.className =
        "pb-3 px-4 border-b-2 border-orange-500 text-orange-400";
    if (tabFile)
      tabFile.className =
        "pb-3 px-4 border-b-2 border-transparent text-gray-400 hover:text-white";
    if (groupUrl) groupUrl.classList.remove("hidden");
    if (groupFile) groupFile.classList.add("hidden");
  } else {
    if (tabFile)
      tabFile.className =
        "pb-3 px-4 border-b-2 border-orange-500 text-orange-400";
    if (tabUrl)
      tabUrl.className =
        "pb-3 px-4 border-b-2 border-transparent text-gray-400 hover:text-white";
    if (groupFile) groupFile.classList.remove("hidden");
    if (groupUrl) groupUrl.classList.add("hidden");
  }
}

function triggerFileInput() {
  const fileInput = document.getElementById("meal-image-file");
  if (fileInput) fileInput.click();
}

function handleFileSelect(e) {
  var file = e.target.files[0];
  if (!file) return;

  var badge = document.getElementById("file-name-badge");
  if (badge) {
    badge.textContent = "Selected: " + file.name;
    badge.classList.remove("hidden");
  }

  var reader = new FileReader();
  reader.onload = function (event) {
    const preview = document.getElementById("image-preview");
    if (preview) preview.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function updateCharCount(textarea) {
  var count = textarea.value.length;
  const counter = document.getElementById("char-counter");
  if (counter) counter.textContent = count + " / 200 characters";
}

// تعديل دالة الإرسال للسماح للبيانات بالوصول إلى سرفر الفلاسك وقاعدة البيانات بشكل سليم
function submitForm(e) {
  var mealName = document.getElementById("meal-name").value.trim();
  var mealCategory = document.getElementById("meal-category").value;
  var mealPrice = document.getElementById("meal-price").value;

  if (!mealName || !mealCategory || !mealPrice) {
    e.preventDefault(); // نمنع الإرسال فقط لو الحقول ناقصة
    alert("Please fill out all required fields");
    return false;
  }
  // بنسيب الفورم يتبعت عادي للبايثون عشان يتسيف في الـ MySQL
  return true;
}

function closeSuccessModal() {
  var modal = document.getElementById("success-modal");
  if (modal) {
    modal.classList.add("opacity-0", "pointer-events-none");
    if (modal.firstElementChild) {
      modal.firstElementChild.classList.remove("scale-100");
      modal.firstElementChild.classList.add("scale-90");
    }
  }
  const form = document.getElementById("add-meal-form");
  if (form) form.reset();

  if (document.getElementById("char-counter"))
    document.getElementById("char-counter").textContent = "0 / 200 characters";
  if (document.getElementById("image-preview"))
    document.getElementById("image-preview").src =
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop";
  if (document.getElementById("file-name-badge"))
    document.getElementById("file-name-badge").classList.add("hidden");
}
