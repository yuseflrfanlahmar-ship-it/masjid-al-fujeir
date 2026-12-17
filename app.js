const features = [
  { id: "audio", title: "محاضرات صوتية", subtitle: "استمع وحمّل", icon: "audio" },
  { id: "video", title: "محاضرات مرئية", subtitle: "شاهد المحاضرات", icon: "video" },
  { id: "activities", title: "فيديو النشاطات", subtitle: "توثيق فعالياتنا", icon: "activity" },
  { id: "photos", title: "صور النشاطات", subtitle: "ألبومات المسجد", icon: "photos" },
  { id: "calendar", title: "التقويم الهجري", subtitle: "التواريخ والمناسبات", icon: "calendar" },
  { id: "prayerMat", title: "سجادة الصلاة", subtitle: "أدوات الصلاة", icon: "prayerMat" }
];

const icons = {
  audio: '<svg viewBox="0 0 24 24"><path d="M9 18V5l10-2v13M9 9l10-2"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></svg>',
  activity: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>',
  photos: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z"/><path d="M8 13h3v3H8zM13 13h3v3h-3z"/></svg>',
  prayerMat: '<svg viewBox="0 0 24 24"><path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h8"/><path d="M12 15v6"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="m9 7 8 5-8 5z"/></svg>'
};

const prayers = [
  { name: "الفجر", time: "04:51", iqamah: "05:11" },
  { name: "الظهر", time: "11:54", iqamah: "12:14" },
  { name: "العصر", time: "15:48", iqamah: "16:08" },
  { name: "المغرب", time: "17:39", iqamah: "17:44" },
  { name: "العشاء", time: "19:05", iqamah: "19:25" }
];

const content = [
  {
    title: "محاضرة: حسن الظن بالله",
    type: "صوتي",
    duration: "32 دقيقة",
    thumb: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "خطبة الجمعة - واجب العون والإصلاح",
    type: "فيديو",
    duration: "45 دقيقة",
    thumb: "https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=900&q=80"
  },
  {
    title: "فعالية توزيع وجبات إفطار الصائم",
    type: "صور",
    duration: "18 صورة",
    thumb: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=900&q=80"
  }
];

async function api(path, options = {}) {
  try {
    const response = await fetch(path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    if (!response.ok) throw new Error("Server request failed");
    return await response.json();
  } catch (error) {
    console.warn(error);
    return null;
  }
}

async function loadServerData() {
  const data = await api("/api/data");
  if (!data) return;
  localStorage.setItem("masjidAppData", JSON.stringify(data));
  if (Array.isArray(data.prayerTimes) && data.prayerTimes.length) {
    prayers.splice(0, prayers.length, ...data.prayerTimes.map(item => ({
      name: item.name,
      time: item.adhan,
      iqamah: item.iqamah
    })));
  }
  renderPrayerStrip();
}

function renderPrayerStrip() {
  document.getElementById("prayerStrip").innerHTML = prayers.map((p, i) =>
    `<div class="prayer-cell ${i === 2 ? "active" : ""}">
      <span class="prayer-name">${p.name}</span>
      <span class="prayer-time">${p.time}</span>
      <span class="iqamah">الإقامة ${p.iqamah}</span>
    </div>`
  ).join("");
}

function renderFeatures() {
  document.getElementById("featureGrid").innerHTML = features.map(f =>
    `<button class="feature-card" data-page="${f.id}">
      <span class="feature-icon">${icons[f.icon]}</span>
      <strong>${f.title}</strong>
      <small>${f.subtitle}</small>
    </button>`
  ).join("");
}

function renderContent() {
  document.getElementById("contentGrid").innerHTML = content.map(item =>
    `<article class="content-card">
      <div class="content-thumb" style="background-image:url('${item.thumb}')">
        <span class="content-type">${item.type}</span>
      </div>
      <div class="content-copy">
        <h3>${item.title}</h3>
        <div class="content-meta">
          <span>${item.duration}</span>
          <div class="content-actions">
            <button class="mini-btn" aria-label="تشغيل" data-action="play">${icons.play}</button>
            <button class="mini-btn" aria-label="تنزيل" data-action="download">${icons.download}</button>
          </div>
        </div>
      </div>
    </article>`
  ).join("");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function pageHeader(title) {
  return `<div class="page-view-header">
    <h1>${title}</h1>
    <button class="back-btn" data-page="home">← الرئيسية</button>
  </div>`;
}

function renderMediaPage(type) {
  const titles = { audio: "المحاضرات الصوتية", video: "محاضرات الفيديو", activities: "فيديو النشاطات", photos: "صور النشاطات", download: "التحميلات" };
  const filters = type === "photos" ? ["الكل", "شهر رمضان", "المسجد", "الأنشطة"] : ["الكل", "المحدثة", "الأكثر مشاهدة", "المفضلة"];
  const items = type === "photos"
    ? content.map((item, i) => ({ ...item, title: ["اجتماع حلقات الذكر", "صيانة مجمع المسجد", "فعالية رمضان الخيرية"][i] }))
    : content;
  document.getElementById("mainContent").innerHTML = `
    <section class="page-view">
      ${pageHeader(titles[type] || "المكتبة")}
      <div class="filter-row">${filters.map((f,i) => `<button class="filter-chip ${i===0?"active":""}">${f}</button>`).join("")}</div>
      <div class="content-grid">${items.map(item =>
        `<article class="content-card">
          <div class="content-thumb" style="background-image:url('${item.thumb}')">
            <span class="content-type">${type === "photos" ? "صور" : item.type}</span>
          </div>
          <div class="content-copy">
            <h3>${item.title}</h3>
            <div class="content-meta"><span>${item.duration}</span><div class="content-actions">
              ${type !== "photos" ? `<button class="mini-btn" data-action="play" aria-label="تشغيل">${icons.play}</button>` : ""}
              <button class="mini-btn" data-action="download" aria-label="تنزيل">${icons.download}</button>
            </div></div>
          </div>
        </article>`).join("")}</div>
    </section>`;
}

function renderCalendar() {
  const days = Array.from({ length: 35 }, (_, i) => i < 2 ? "" : i - 1);
  document.getElementById("mainContent").innerHTML = `
    <section class="page-view">
      ${pageHeader("التقويم الهجري والميلادي")}
      <div class="calendar-card">
        <div class="section-heading"><h2 style="margin:0">رمضان ١٤٤٨ هـ</h2><strong style="direction:ltr">2026 DEC</strong></div>
        <div class="calendar-grid">
          ${["س","م","أ","خ","ج","ن","ث"].map(d => `<strong class="calendar-day" style="background:#edf4f1">${d}</strong>`).join("")}
          ${days.map(d => d ? `<div class="calendar-day ${d===17?"today":""}">${d}</div>` : `<div></div>`).join("")}
        </div>
      </div>
    </section>`;
}

function renderPrayerMat() {
  document.getElementById("mainContent").innerHTML = `
    <section class="page-view">
      ${pageHeader("سجادة الصلاة")}
      <div class="prayer-mat-layout">
        <div class="qibla-card">
          <div class="qibla-heading">
            <div>
              <small>اتجاه القبلة</small>
              <strong>الجهة التقريبية 221° جنوب غرب</strong>
            </div>
            <span class="location-pill">سيئون</span>
          </div>
          <div class="compass">
            <span class="direction north">ش</span>
            <span class="direction east">شرق</span>
            <span class="direction south">ج</span>
            <span class="direction west">غرب</span>
            <div class="compass-ring">
              <div class="qibla-needle">
                <div class="needle-arrow"></div>
                <span>القبلة</span>
              </div>
            </div>
          </div>
          <button class="qibla-btn" id="qiblaBtn">تحديد الاتجاه تلقائياً</button>
        </div>
        <div class="mat-card">
          <div class="mat-preview" aria-label="تصميم سجادة صلاة">
            <div class="mat-border"></div>
            <div class="mat-inner">
              <div class="mihrab"></div>
              <div class="mihrab-door"></div>
              <div class="prayer-line"></div>
            </div>
          </div>
          <button class="qibla-btn full-screen-mat" id="matBtn">فتح السجادة بملء الشاشة</button>
        </div>
      </div>
    </section>`;

  document.getElementById("qiblaBtn").addEventListener("click", () => {
    showToast("يُستخدم الاتجاه التقريبي حتى تفعيل مستشعر الموقع");
  });
  document.getElementById("matBtn").addEventListener("click", () => {
    const mat = document.querySelector(".mat-preview");
    mat.classList.toggle("mat-expanded");
    document.getElementById("matBtn").textContent =
      mat.classList.contains("mat-expanded") ? "تصغير السجادة" : "فتح السجادة بملء الشاشة";
  });
}

function renderDashboard() {
  const signedInUser = JSON.parse(localStorage.getItem("masjidUser") || "null");
  const displayName = signedInUser?.name || "مشرف التطبيق";
  const roleName = signedInUser?.role === "admin" ? "مدير رئيس" : "مشرف";
  document.getElementById("mainContent").innerHTML = `
    <section class="page-view">
      ${pageHeader("لوحة التحكم")}
      <div class="dashboard">
        <aside class="dashboard-side">
          <div class="dash-profile"><div class="dash-avatar">م</div><div><strong>${displayName}</strong><small>${roleName}</small></div></div>
          <div class="dash-menu">
            <button class="active">الإحصائيات</button>
            <button>المحتوى</button>
            <button>المواقيت</button>
            <button>المشرفون</button>
          </div>
        </aside>
        <div class="dashboard-main">
          <div class="stats-grid">
            <div class="stat-card"><small>المستخدمون</small><strong>1,248</strong></div>
            <div class="stat-card"><small>المحتويات</small><strong>86</strong></div>
            <div class="stat-card"><small>المشاهدات</small><strong>12.8K</strong></div>
          </div>
          <div class="admin-panel">
            <div style="display:flex;justify-content:space-between;align-items:center"><strong>المشرفون</strong><button class="filter-chip active" id="addModerator">+ إضافة مشرف</button></div>
            <table class="admin-table">
              <thead><tr><th>الاسم</th><th>الصلاحية</th><th>الحالة</th><th></th></tr></thead>
              <tbody id="moderators">
                <tr><td>أحمد محمد</td><td>إضافة وحذف</td><td>نشط</td><td><button class="delete-btn" data-id="1">حذف</button></td></tr>
                <tr><td>سالم أحمد</td><td>إضافة وتعديل</td><td>نشط</td><td><button class="delete-btn" data-id="2">حذف</button></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>`;
  document.querySelectorAll(".delete-btn").forEach(btn => btn.addEventListener("click", e => {
    const row = e.target.closest("tr");
    const name = row.children[0].textContent;
    const id = e.target.dataset.id;
    api(`/api/moderators/${id}`, { method: "DELETE" }).then(() => {
      row.remove();
      showToast(`تم حذف المشرف ${name}`);
    });
  }));
  const add = document.getElementById("addModerator");
  if (add) add.addEventListener("click", async () => {
    const name = window.prompt("اسم المشرف الجديد");
    if (!name) return;
    const moderator = await api("/api/moderators", {
      method: "POST",
      body: JSON.stringify({ name, permission: "إضافة وتعديل", status: "نشط" })
    });
    if (moderator) {
      document.getElementById("moderators").insertAdjacentHTML("beforeend",
        `<tr><td>${moderator.name}</td><td>${moderator.permission}</td><td>${moderator.status}</td><td><button class="delete-btn" data-id="${moderator.id}">حذف</button></td></tr>`);
      showToast("تمت إضافة المشرف وحفظه");
    }
  });
}

function navigate(page) {
  const main = document.getElementById("mainContent");
  if (!main.dataset.original) main.dataset.original = main.innerHTML;

  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.page === page));
  if (page === "home") {
    main.innerHTML = main.dataset.original;
  } else if (page === "calendar") {
    renderCalendar();
  } else if (page === "prayerMat") {
    renderPrayerMat();
  } else if (page === "dashboard") {
    renderDashboard();
  } else {
    renderMediaPage(page);
  }
  window.scrollTo({ top: 0, behavior: "smooth"});
}

const main = document.getElementById("mainContent");
renderPrayerStrip();
renderFeatures();
renderContent();
main.dataset.original = main.innerHTML;

document.addEventListener("click", e => {
  const pageTrigger = e.target.closest("[data-page]");
  if (pageTrigger) navigate(pageTrigger.dataset.page);
  const action = e.target.closest("[data-action]");
  if (action) showToast(action.dataset.action === "download" ? "تم بدء التحميل" : "جارٍ تشغيل المحتوى");
  if (e.target.matches(".filter-chip")) {
    e.target.parentElement.querySelectorAll(".filter-chip").forEach(c => c.classList.remove("active"));
    e.target.classList.add("active");
  }
});

const loginModal = document.getElementById("loginModal");
function openLogin() { loginModal.classList.add("open"); loginModal.setAttribute("aria-hidden","false"); }
function closeLogin() { loginModal.classList.remove("open"); loginModal.setAttribute("aria-hidden","true"); }
document.getElementById("loginBtn").addEventListener("click", openLogin);
document.getElementById("navProfile").addEventListener("click", openLogin);
document.getElementById("closeLogin").addEventListener("click", closeLogin);
loginModal.addEventListener("click", e => { if (e.target === loginModal) closeLogin(); });
document.getElementById("calendarBtn").addEventListener("click", () => navigate("calendar"));

document.getElementById("googleLogin").addEventListener("click", () => {
  api("/api/login", {
    method: "POST",
    body: JSON.stringify({
      name: "مدير المسجد",
      email: "admin@masjid-fujeir.local",
      role: "moderator"
    })
  }).then(result => {
    closeLogin();
    const user = result?.user;
    if (user) localStorage.setItem("masjidUser", JSON.stringify(user));
    document.querySelector("#loginBtn span").textContent = user?.name || "مدير المسجد";
    showToast("تم تسجيل الدخول كـمشرف وحفظ الحساب");
    navigate("dashboard");
  });
});

let installPrompt;
const installButton = document.getElementById("installApp");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    showToast("من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية»");
    return;
  }
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
  showToast("تم تثبيت التطبيق");
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(error => console.error("تعذر تفعيل وضع التطبيق:", error));
}

loadServerData();
