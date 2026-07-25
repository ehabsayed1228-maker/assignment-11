document.addEventListener("DOMContentLoaded", () => {
  activateSections();

  // تشغيل جلب البيانات للأقسام الثلاثة عند تحميل الصفحة لأول مرة
  fetchAPOD();
  fetchLaunches();
});

//============================================================================================================
// دالة التحكم في التنقل بين الأقسام (Sidebar Navigation)
//============================================================================================================
function activateSections() {
  const sidebarLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".app-section");

  sidebarLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetSectionName = link.getAttribute("data-section");

      if (targetSectionName === "today-in-space") {
        window.location.hash = "TodayinSpace";
      } else {
        window.location.hash = targetSectionName;
      }

      sidebarLinks.forEach((nav) => {
        nav.classList.remove("bg-blue-500/10", "text-blue-400");
        nav.classList.add("text-slate-300", "hover:bg-slate-800");
      });
      link.classList.remove("text-slate-300", "hover:bg-slate-800");
      link.classList.add("bg-blue-500/10", "text-blue-400");

      sections.forEach((sec) => {
        if (sec.getAttribute("id") === targetSectionName) {
          sec.classList.remove("hidden");
        } else {
          sec.classList.add("hidden");
        }
      });
    });
  });
}

//============================================================================================================
// 1. جلب صورة اليوم من ناسا وتفعيل أزرار البحث بالتاريخ (APOD Section)
//============================================================================================================
async function fetchAPOD(date = "") {
  const apodKey = "K2Bg3xN6ZGmS4pvEmgW4da0QO01j2cvh0J1aLd56";
  let url = `https://api.nasa.gov/planetary/apod?api_key=${apodKey}`;

  // إذا مررنا تاريخ معين نقوم بإضافته لرابط الطلب
  if (date) {
    url += `&date=${date}`;
  }

  try {
    const apodResponse = await fetch(url);
    if (!apodResponse.ok) throw new Error("Network response was not ok");
    const apodData = await apodResponse.json();

    // تحديث الواجهة وحقن الـ HTML
    document.getElementById("apod-container").innerHTML = `
      <div class="max-w-7xl mx-auto">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 class="text-xl md:text-2xl font-space font-bold mb-1">Today in Space</h2>
            <p id="apod-date" class="text-slate-400 text-xs md:text-sm">
              Astronomy Picture of the Day - ${apodData.date}
            </p>
          </div>
          <div class="flex items-center space-x-2 md:space-x-3">
            <label for="apod-date-input" class="date-input-wrapper relative block">
              <input type="date" id="apod-date-input" class="custom-date-input bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" min="1995-06-16" />
            </label>
            <button id="load-date-btn" class="px-3 md:px-4 py-2 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold text-sm flex items-center space-x-1 md:space-x-2">
              <i class="fas fa-search"></i>
              <span class="hidden sm:inline">Load</span>
            </button>
            <button id="today-apod-btn" class="px-3 md:px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl hover:bg-slate-700 transition-colors font-semibold text-sm">
              Today
            </button>
          </div>
        </div>
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          <div class="xl:col-span-2">
            <div id="apod-image-container" class="relative rounded-2xl overflow-hidden group h-75 md:h-100 lg:h-150 bg-slate-800/50 flex items-center justify-center">
              <img id="apod-image" class="w-full h-full object-cover" src="${apodData.url}" alt="${apodData.title}" />
              <div class="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div class="absolute bottom-6 left-6 right-6">
                  <a href="${apodData.hdurl || apodData.url}" target="_blank" class="w-full block text-center py-3 bg-white/10 backdrop-blur-md rounded-lg font-semibold hover:bg-white/20 transition-colors">
                    <i class="fas fa-expand mr-2"></i>View Full Resolution
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div class="space-y-4 md:space-y-6">
            <div class="bg-slate-800/50 border border-slate-700 rounded-xl md:rounded-2xl p-4 md:p-6">
              <h3 id="apod-title" class="text-lg md:text-2xl font-semibold mb-3 md:mb-4">${apodData.title}</h3>
              <div class="flex items-center space-x-4 mb-4 text-sm text-slate-400">
                <span><i class="far fa-calendar mr-2"></i>${apodData.date}</span>
              </div>
              <p id="apod-explanation" class="text-slate-300 leading-relaxed text-sm mb-4">${apodData.explanation}</p>
              <div id="apod-copyright" class="text-xs text-slate-400 italic mb-4">
                &copy; ${apodData.copyright || "NASA / Public Domain"}
              </div>
            </div>
            <div class="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
              <h4 class="font-semibold mb-3 flex items-center">
                <i class="fas fa-info-circle text-blue-400 mr-2"></i> Image Details
              </h4>
              <div class="space-y-3 text-sm">
                <div class="flex justify-between"><span class="text-slate-400">Date</span><span class="font-medium">${apodData.date}</span></div>
                <div class="flex justify-between"><span class="text-slate-400">Media Type</span><span class="font-medium">${apodData.media_type}</span></div>
                <div class="flex justify-between"><span class="text-slate-400">Source</span><span class="font-medium">${apodData.copyright || "NASA"}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // ربط الأحداث للأزرار الجديدة بعد حقنها في الـ DOM مباشرة
    setupAPODControls(apodData.date);
  } catch (error) {
    console.error("Error fetching APOD:", error);
  }
}

// دالة فرعية لإعداد عناصر تحكم التاريخ والبحث في قسم APOD
function setupAPODControls(currentDate) {
  const dateInput = document.getElementById("apod-date-input");
  const loadBtn = document.getElementById("load-date-btn");
  const todayBtn = document.getElementById("today-apod-btn");

  // جعل الحد الأقصى للاختيار هو تاريخ اليوم الحالي من جهاز المستخدم
  const todayStr = new Date().toISOString().split("T")[0];
  if (dateInput) {
    dateInput.max = todayStr;
    dateInput.value = currentDate;
  }

  if (loadBtn && dateInput) {
    loadBtn.addEventListener("click", () => {
      if (dateInput.value) {
        fetchAPOD(dateInput.value);
      }
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener("click", () => {
      fetchAPOD(""); // استدعاء بدون تاريخ يجلب تلقائياً صورة اليوم الحالية
    });
  }
}

//============================================================================================================
// 2. جلب إطلاقات الصواريخ بشكل ديناميكي بالكامل (Launches Section)
//============================================================================================================
async function fetchLaunches() {
  try {
    const launchesResponse = await fetch(
      "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",
    );

    if (!launchesResponse.ok) throw new Error("Network response was not ok");

    const launchesData = await launchesResponse.json();
    console.log(launchesData);

    if (!launchesData.results || launchesData.results.length === 0) return;

    // تم تصحيح وسم الإغلاق هنا </span>
    document.getElementById("launchers").innerHTML =
      ` <i class="fas fa-rocket text-purple-400 text-sm"></i>
        <span
          class="text-xs text-slate-300 font-semibold hidden sm:inline"
          id="launches-count"
          >${launchesData.results.length} Launches</span
        >
        <span
          class="text-xs text-slate-300 font-semibold sm:hidden"
          id="launches-count-mobile"
          >${launchesData.results.length}</span>`;

    // 1. استخراج أول إطلاق ليكون هو "الإطلاق المميز" (Featured Launch)
    const featured = launchesData.results[0];

    // حساب كاونتر الأيام المتبقية للإطلاق بدقة
    const now = new Date();
    const launchTime = new Date(featured.net);
    const diffTime = launchTime - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let countdownNum = diffDays;
    let countdownLabel = "Days Until Launch";
    if (diffDays === 0) {
      countdownNum = "0";
      countdownLabel = "Launching Today!";
    }
    if (diffDays < 0) {
      countdownNum = "-";
      countdownLabel = "Launched";
    }

    // تنسيق التاريخ والوقت
    const featDate = launchTime.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const featTime =
      launchTime
        .toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
        .toUpperCase() + " UTC";

    // جلب البيانات التفصيلية للشركة والموقع والبلد والصاروخ مع توفير بدائل أمان
    const provider = featured.launch_service_provider
      ? featured.launch_service_provider.name
      : "Unknown Provider";
    const rocketName =
      featured.rocket && featured.rocket.configuration
        ? featured.rocket.configuration.name
        : "Unknown Rocket";
    const location =
      featured.pad && featured.pad.location
        ? featured.pad.location.name
        : "Unknown Location";
    const country =
      featured.pad &&
      featured.pad.location &&
      featured.pad.location.country_code
        ? featured.pad.location.country_code
        : "Global";
    const status = featured.status ? featured.status.abbrev : "TBD";
    const description = featured.mission
      ? featured.mission.description
      : "No description available for this mission.";

    // تحديد لون شارة الحالة بناءً على حالة الإطلاق الحالية
    const statusColor =
      status === "Go"
        ? "bg-green-500/20 text-green-400"
        : "bg-yellow-500/20 text-yellow-400";

    // حقن هيكل الـ HTML بالكامل ديناميكياً داخل الـ Container الرئيسي للقسم المميز
    const featuredContainer = document.getElementById("featured-launch");
    if (featuredContainer) {
      featuredContainer.innerHTML = `
        <!-- DYNAMIC FEATURED LAUNCH -->
        <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
          <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
            <div class="flex flex-col justify-between">
              <div>
                <div class="flex items-center gap-3 mb-4">
                  <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                    <i data-fa-i2svg=""><svg class="svg-inline--fa fa-star" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="star" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><path fill="currentColor" d="M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z"></path></svg></i>
                    Featured Launch
                  </span>
                  <span class="px-4 py-1.5 ${statusColor} rounded-full text-sm font-semibold">
                    ${status}
                  </span>
                </div>
                <h3 class="text-3xl font-bold mb-3 leading-tight">
                  ${featured.name}
                </h3>
                <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
                  <div class="flex items-center gap-2">
                    <i data-fa-i2svg=""><svg class="svg-inline--fa fa-building" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="building" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path fill="currentColor" d="M48 0C21.5 0 0 21.5 0 48V464c0 26.5 21.5 48 48 48h96V432c0-26.5 21.5-48 48-48s48 21.5 48 48v80h96c26.5 0 48-21.5 48-48V48c0-26.5-21.5-48-48-48H48zM64 240c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V240zm112-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H176c-8.8 0-16-7.2-16-16V240c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H272c-8.8 0-16-7.2-16-16V240zM80 96h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V112c0-8.8 7.2-16 16-16zm80 16c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H176c-8.8 0-16-7.2-16-16V112zM272 96h32c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H272c-8.8 0-16-7.2-16-16V112c0-8.8 7.2-16 16-16z"></path></svg></i>
                    <span>${provider}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <i data-fa-i2svg=""><svg class="svg-inline--fa fa-rocket" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="rocket" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M156.6 384.9L125.7 354c-8.5-8.5-11.5-20.8-7.7-32.2c3-8.9 7-20.5 11.8-33.8L24 288c-8.6 0-16.6-4.6-20.9-12.1s-4.2-16.7 .2-24.1l52.5-88.5c13-21.9 36.5-35.3 61.9-35.3l82.3 0c2.4-4 4.8-7.7 7.2-11.3C289.1-4.1 411.1-8.1 483.9 5.3c11.6 2.1 20.6 11.2 22.8 22.8c13.4 72.9 9.3 194.8-111.4 276.7c-3.5 2.4-7.3 4.8-11.3 7.2v82.3c0 25.4-13.4 49-35.3 61.9l-88.5 52.5c-7.4 4.4-16.6 4.5-24.1 .2s-12.1-12.2-12.1-20.9V380.8c-14.1 4.9-26.4 8.9-35.7 11.9c-11.2 3.6-23.4 .5-31.8-7.8zM384 168a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"></path></svg></i>
                    <span>${rocketName}</span>
                  </div>
                </div>
                <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
                  <i class="text-2xl text-blue-400" data-fa-i2svg=""><svg class="svg-inline--fa fa-clock" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="clock" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M256 0a256 256 0 1 1 0 512A256 256 0 1 1 256 0zM232 120V256c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2V120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"></path></svg></i>
                  <div>
                    <p class="text-2xl font-bold text-blue-400">${countdownNum}</p>
                    <p class="text-xs text-slate-400">${countdownLabel}</p>
                  </div>
                </div>
                <div class="grid xl:grid-cols-2 gap-4 mb-6">
                  <div class="bg-slate-900/50 rounded-xl p-4">
                    <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                      <i data-fa-i2svg=""><svg class="svg-inline--fa fa-calendar" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="calendar" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path fill="currentColor" d="M96 32V64H48C21.5 64 0 85.5 0 112v48H448V112c0-26.5-21.5-48-48-48H352V32c0-17.7-14.3-32-32-32s-32 14.3-32 32V64H160V32c0-17.7-14.3-32-32-32S96 14.3 96 32zM448 192H0V464c0 26.5 21.5 48 48 48H400c26.5 0 48-21.5 48-48V192z"></path></svg></i>
                      Launch Date
                    </p>
                    <p class="font-semibold">${featDate}</p>
                  </div>
                  <div class="bg-slate-900/50 rounded-xl p-4">
                    <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                      <i data-fa-i2svg=""><svg class="svg-inline--fa fa-clock" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="clock" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M256 0a256 256 0 1 1 0 512A256 256 0 1 1 256 0zM232 120V256c0 8 4 15.5 10.7 20l96 64c11 7.4 25.9 4.4 33.3-6.7s4.4-25.9-6.7-33.3L280 243.2V120c0-13.3-10.7-24-24-24s-24 10.7-24 24z"></path></svg></i>
                      Launch Time
                    </p>
                    <p class="font-semibold">${featTime}</p>
                  </div>
                  <div class="bg-slate-900/50 rounded-xl p-4">
                    <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                      <i data-fa-i2svg=""><svg class="svg-inline--fa fa-location-dot" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="location-dot" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path fill="currentColor" d="M215.7 499.2C267 435 384 279.4 384 192C384 86 298 0 192 0S0 86 0 192c0 87.4 117 243 168.3 307.2c12.3 15.3 35.1 15.3 47.4 0zM192 128a64 64 0 1 1 0 128 64 64 0 1 1 0-128z"></path></svg></i>
                      Location
                    </p>
                    <p class="font-semibold text-sm line-clamp-1">${location}</p>
                  </div>
                  <div class="bg-slate-900/50 rounded-xl p-4">
                    <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                      <i data-fa-i2svg=""><svg class="svg-inline--fa fa-globe" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="globe" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M352 256c0 22.2-1.2 43.6-3.3 64H163.3c-2.2-20.4-3.3-41.8-3.3-64s1.2-43.6 3.3-64H348.7c2.2 20.4 3.3 41.8 3.3 64zm28.8-64H503.9c5.3 20.5 8.1 41.9 8.1 64s-2.8 43.5-8.1 64H380.8c2.1-20.6 3.2-42 3.2-64s-1.1-43.4-3.2-64zm112.6-32H376.7c-10-63.9-29.8-117.4-55.3-151.6c78.3 20.7 142 77.5 171.9 151.6zm-149.1 0H167.7c6.1-36.4 15.5-68.6 27-94.7c10.5-23.6 22.2-40.7 33.5-51.5C239.4 3.2 248.7 0 256 0s16.6 3.2 27.8 13.8c11.3 10.8 23 27.9 33.5 51.5c11.6 26 20.9 58.2 27 94.7zm-209 0H18.6C48.6 85.9 112.2 29.1 190.6 8.4C165.1 42.6 145.3 96.1 135.3 160zM8.1 192H131.2c-2.1 20.6-3.2 42-3.2 64s1.1 43.4 3.2 64H8.1C2.8 299.5 0 278.1 0 256s2.8-43.5 8.1-64zM194.7 446.6c-11.6-26-20.9-58.2-27-94.6H344.3c-6.1 36.4-15.5 68.6-27 94.6c-10.5 23.6-22.2 40.7-33.5 51.5C272.6 508.8 263.3 512 256 512s-16.6-3.2-27.8-13.8c-11.3-10.8-23-27.9-33.5-51.5zM135.3 352c10 63.9 29.8 117.4 55.3 151.6C112.2 482.9 48.6 426.1 18.6 352H135.3zm358.1 0c-30 74.1-93.6 130.9-171.9 151.6c25.5-34.2 45.2-87.7 55.3-151.6H493.4z"></path></svg></i>
                      Country
                    </p>
                    <p class="font-semibold">${country}</p>
                  </div>
                </div>
                <p class="text-slate-300 leading-relaxed mb-6 line-clamp-3">
                  ${description}
                </p>
              </div>
              <div class="flex flex-col md:flex-row gap-3">
                <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
                  <i data-fa-i2svg=""><svg class="svg-inline--fa fa-circle-info" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="circle-info" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336h24V272H216c-13.3 0-24-10.7-24-24s10.7-24 24-24h48c13.3 0 24 10.7 24 24v88h8c13.3 0 24 10.7 24 24s-10.7 24-24 24H216c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"></path></svg></i>
                  View Full Details
                </button>
                <div class="icons self-end md:self-center flex gap-2">
                  <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                    <i data-fa-i2svg=""><svg class="svg-inline--fa fa-heart" aria-hidden="true" focusable="false" data-prefix="far" data-icon="heart" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M225.8 468.2l-2.5-2.3L48.1 303.2C17.4 274.7 0 234.7 0 192.8v-3.3c0-70.4 50-130.8 119.2-144C158.6 37.9 198.9 47 231 69.6c9 6.4 17.4 13.8 25 22.3c4.2-4.8 8.7-9.2 13.5-13.3c3.7-3.2 7.5-6.2 11.5-9c0 0 0 0 0 0C313.1 47 353.4 37.9 392.8 45.4C462 58.6 512 119.1 512 189.5v3.3c0 41.9-17.4 81.9-48.1 110.4L288.7 465.9l-2.5 2.3c-8.2 7.6-19 11.9-30.2 11.9s-22-4.2-30.2-11.9zM239.1 145c-.4-.3-.7-.7-1-1.1l-17.8-20c0 0-.1-.1-.1-.1c0 0 0 0 0 0c-23.1-25.9-58-37.7-92-31.2C81.6 101.5 48 142.1 48 189.5v3.3c0 28.5 11.9 55.8 32.8 75.2L256 430.7 431.2 268c20.9-19.4 32.8-46.7 32.8-75.2v-3.3c0-47.3-33.6-88-80.1-96.9c-34-6.5-69 5.4-92 31.2c0 0 0 0-.1 .1s0 0-.1 .1l-17.8 20c-.3 .4-.7 .7-1 1.1c-4.5 4.5-10.6 7-16.9 7s-12.4-2.5-16.9-7z"></path></svg></i>
                  </button>
                  <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                    <i data-fa-i2svg=""><svg class="svg-inline--fa fa-bell" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="bell" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512"><path fill="currentColor" d="M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zm45.3 493.3c12-12 18.7-28.3 18.7-45.3H224 160c0 17 6.7 33.3 18.7 45.3s28.3 18.7 45.3 18.7s33.3-6.7 45.3-18.7z"></path></svg></i>
                  </button>
                </div>
              </div>
            </div>
            <div class="relative">
              <div class="relative h-full min-h-100 rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
                ${
                  featured.image
                    ? `
                  <img src="${featured.image.image_url}" alt="${featured.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                `
                    : `
                  <div class="flex items-center justify-center w-full h-full bg-slate-800">
                    <i class="text-9xl text-slate-700/50" data-fa-i2svg=""><svg class="svg-inline--fa fa-rocket" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="rocket" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="currentColor" d="M156.6 384.9L125.7 354c-8.5-8.5-11.5-20.8-7.7-32.2c3-8.9 7-20.5 11.8-33.8L24 288c-8.6 0-16.6-4.6-20.9-12.1s-4.2-16.7 .2-24.1l52.5-88.5c13-21.9 36.5-35.3 61.9-35.3l82.3 0c2.4-4 4.8-7.7 7.2-11.3C289.1-4.1 411.1-8.1 483.9 5.3c11.6 2.1 20.6 11.2 22.8 22.8c13.4 72.9 9.3 194.8-111.4 276.7c-3.5 2.4-7.3 4.8-11.3 7.2v82.3c0 25.4-13.4 49-35.3 61.9l-88.5 52.5c-7.4 4.4-16.6 4.5-24.1 .2s-12.1-12.2-12.1-20.9V380.8c-14.1 4.9-26.4 8.9-35.7 11.9c-11.2 3.6-23.4 .5-31.8-7.8zM384 168a40 40 0 1 0 0-80 40 40 0 1 0 0 80z"></path></svg></i>
                  </div>
                `
                }
                <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // 2. تحديث باقي القائمة في الـ Grid
    const upcomingLaunches = launchesData.results.slice(1);
    const launchesContainer = document.getElementById("launches-grid");

    launchesContainer.innerHTML = upcomingLaunches
      .map((launch) => {
        const lDate = new Date(launch.net);
        const formattedDate = lDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const formattedTime =
          lDate.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }) + " UTC";

        const lProvider = launch.launch_service_provider
          ? launch.launch_service_provider.name
          : "Unknown Provider";
        const lRocketName =
          launch.rocket && launch.rocket.configuration
            ? launch.rocket.configuration.name
            : "Unknown Rocket";
        const lLocation =
          launch.pad && launch.pad.location
            ? launch.pad.location.name
            : "Unknown Location";
        const lStatus = launch.status ? launch.status.abbrev : "TBD";
        const lStatusColor =
          lStatus === "Go" ? "bg-green-500/90" : "bg-yellow-500/90";

        return `
         <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
            <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
               <img src="${launch.image ? launch.image.image_url : "./assets/images/placeholder.webp"}" alt="${launch.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
              <div class="absolute top-3 right-3">
                <span class="px-3 py-1 ${lStatusColor} text-white backdrop-blur-sm rounded-full text-xs font-semibold">
                  ${lStatus}
                </span>
              </div>
            </div>
            <div class="p-5">
              <div class="mb-3">
                <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                  ${launch.name}
                </h4>
                <p class="text-sm text-slate-400 flex items-center gap-2">
                  <i class="fas fa-building text-xs"></i>
                  ${lProvider}
                </p>
              </div>
              <div class="space-y-2 mb-4">
                <div class="flex items-center gap-2 text-sm">
                  <i class="fas fa-calendar text-slate-500 w-4"></i>
                  <span class="text-slate-300">${formattedDate}</span>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <i class="fas fa-clock text-slate-500 w-4"></i>
                  <span class="text-slate-300">${formattedTime}</span>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <i class="fas fa-rocket text-slate-500 w-4"></i>
                  <span class="text-slate-300">${lRocketName}</span>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                  <span class="text-slate-300 line-clamp-1">${lLocation}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
                <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
                  Details
                </button>
                <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
                  <i class="far fa-heart"></i>
                </button>
              </div>
            </div>
          </div>
      `;
      })
      .join("");
  } catch (error) {
    console.error("Error fetching Launches:", error);
  }
}

//============================================================================================================
// 3. ربط بيانات الكواكب والخصائص الفيزيائية بلوحة العرض (Planets Section)
//============================================================================================================
// 1. قاعدة بيانات الكواكب الثابتة المحتوية على التفاصيل والنصوص المنسقة
const planetsData = {
  mercury: {
    name: "Mercury",
    image: "./assets/images/mercury.png",
    description:
      "Mercury is the smallest planet in our Solar System and the closest to the Sun. It is a terrestrial planet with a heavily cratered surface, experiencing extreme temperature variations between day and night.",
    distance: "57.9M km",
    radius: "2,439 km",
    mass: "3.28 × 10²³ kg",
    density: "5.43 g/cm³",
    orbitalPeriod: "88 days",
    rotation: "59 days",
    moons: "0",
    gravity: "3.7 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Terrestrial",
    volume: "6.08 × 10¹⁰ km³",
    facts: [
      "Closest planet to the Sun",
      "Shortest year in the solar system",
      "Experiences extreme temperature variations",
      "Has no atmosphere or moons",
    ],
  },
  venus: {
    name: "Venus",
    image: "./assets/images/venus.png",
    description:
      "Venus is the second planet from the Sun and our closest planetary neighbor. It has a thick, toxic atmosphere that traps heat in a runaway greenhouse effect, making it the hottest planet in our solar system.",
    distance: "108.2M km",
    radius: "6,051 km",
    mass: "4.87 × 10²⁴ kg",
    density: "5.24 g/cm³",
    orbitalPeriod: "225 days",
    rotation: "243 days",
    moons: "0",
    gravity: "8.9 m/s²",
    discoverer: "Ancient observers",
    discoveryDate: "Ancient",
    bodyType: "Terrestrial",
    volume: "9.28 × 10¹¹ km³",
    facts: [
      "Hottest planet in our solar system",
      "Rotates backwards (retrograde rotation)",
      "Thick toxic atmosphere of carbon dioxide",
      "Brightest natural object in the night sky after the Moon",
    ],
  },
  earth: {
    name: "Earth",
    image: "./assets/images/earth.png",
    description:
      "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water, mostly by oceans, seas, and gulfs.",
    distance: "149.6M km",
    radius: "6,371 km",
    mass: "5.97 × 10²⁴ kg",
    density: "5.51 g/cm³",
    orbitalPeriod: "365.25 days",
    rotation: "24 hours",
    moons: "1",
    gravity: "9.8 m/s²",
    discoverer: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Terrestrial",
    volume: "1.08 × 10¹² km³",
    facts: [
      "Only known planet with liquid water",
      "Atmosphere contains 78% nitrogen",
      "Magnetic field protects from solar wind",
      "Formed 4.54 billion years ago",
    ],
  },
  mars: {
    name: "Mars",
    image: "./assets/images/mars.png",
    description:
      "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System. Often referred to as the 'Red Planet', its reddish appearance is caused by iron oxide (rust) on its surface.",
    distance: "227.9M km",
    radius: "3,389 km",
    mass: "6.42 × 10²³ kg",
    density: "3.93 g/cm³",
    orbitalPeriod: "687 days",
    rotation: "24.6 hours",
    moons: "2",
    gravity: "3.7 m/s²",
    discoverer: "Ancient observers",
    discoveryDate: "Ancient",
    bodyType: "Terrestrial",
    volume: "1.63 × 10¹¹ km³",
    facts: [
      "Known as the Red Planet due to iron oxide",
      "Home to Olympus Mons, the largest volcano in the solar system",
      "Has two small moons: Phobos and Deimos",
      "Thin atmosphere primarily composed of CO2",
    ],
  },
  jupiter: {
    name: "Jupiter",
    image: "./assets/images/jupiter.png",
    description:
      "Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass more than two and a half times that of all the other planets in the Solar System combined.",
    distance: "778.5M km",
    radius: "69,911 km",
    mass: "1.90 × 10²⁷ kg",
    density: "1.33 g/cm³",
    orbitalPeriod: "12 years",
    rotation: "9.9 hours",
    moons: "95",
    gravity: "24.8 m/s²",
    discoverer: "Ancient observers",
    discoveryDate: "Ancient",
    bodyType: "Gas Giant",
    volume: "1.43 × 10¹⁵ km³",
    facts: [
      "Largest planet in our solar system",
      "Has a giant ongoing storm called the Great Red Spot",
      "Shortest day of all the planets",
      "Possesses a tremendously powerful magnetic field",
    ],
  },
  saturn: {
    name: "Saturn",
    image: "./assets/images/saturn.png",
    description:
      "Saturn is the sixth planet from the Sun and the second-largest in the Solar System, after Jupiter. It is a gas giant with an average radius of about nine and a half times that of Earth.",
    distance: "1.4B km",
    radius: "58,232 km",
    mass: "5.68 × 10²⁶ kg",
    density: "0.69 g/cm³",
    orbitalPeriod: "29 years",
    rotation: "10.7 hours",
    moons: "146",
    gravity: "10.4 m/s²",
    discoverer: "Ancient observers",
    discoveryDate: "Ancient",
    bodyType: "Gas Giant",
    volume: "8.27 × 10¹⁴ km³",
    facts: [
      "Famous for its extensive and spectacular ring system",
      "Least dense planet (could float in water)",
      "Has the massive moon Titan with its own thick atmosphere",
      "Second largest planet in the solar system",
    ],
  },
  uranus: {
    name: "Uranus",
    image: "./assets/images/uranus.png",
    description:
      "Uranus is the seventh planet from the Sun. Its name is a reference to the Greek god of the sky, Uranus. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System.",
    distance: "2.9B km",
    radius: "25,362 km",
    mass: "8.68 × 10²⁵ kg",
    density: "1.27 g/cm³",
    orbitalPeriod: "84 years",
    rotation: "17.2 hours",
    moons: "28",
    gravity: "8.7 m/s²",
    discoverer: "William Herschel",
    discoveryDate: "1781",
    bodyType: "Ice Giant",
    volume: "6.83 × 10¹³ km³",
    facts: [
      "Rotates on a unique 98-degree extreme axial tilt",
      "First planet discovered with the use of a telescope",
      "An ice giant with a distinct cyan color due to methane",
      "Has faint vertical rings system",
    ],
  },
  neptune: {
    name: "Neptune",
    image: "./assets/images/neptune.png",
    description:
      "Neptune is the eighth and farthest-known Solar planet from the Sun. In the Solar System, it is the fourth-largest planet by diameter, the third-most-populous planet, and the densest giant planet.",
    distance: "4.5B km",
    radius: "24,622 km",
    mass: "1.02 × 10²⁶ kg",
    density: "1.64 g/cm³",
    orbitalPeriod: "165 years",
    rotation: "16.1 hours",
    moons: "16",
    gravity: "11.1 m/s²",
    discoverer: "Urbain Le Verrier & Johann Galle",
    discoveryDate: "1846",
    bodyType: "Ice Giant",
    volume: "6.25 × 10¹³ km³",
    facts: [
      "Most distant planet from the Sun",
      "Has the fastest winds in the Solar System (up to 2,100 km/h)",
      "Discovered via mathematical predictions before direct visual observation",
      "Deep blue appearance caused by atmospheric methane",
    ],
  },
};

// 2. دالة لجلب البيانات وتحديث الكائن planetsData ديناميكياً
async function fetchSolar() {
  try {
    const solarResponse = await fetch(
      "https://solar-system-opendata-proxy.vercel.app/api/planets",
    );

    if (!solarResponse.ok) {
      throw new Error(`HTTP error! status: ${solarResponse.status}`);
    }

    const solarData = await solarResponse.json();
    console.log("API Solar Data:", solarData);

    const items = solarData.results || solarData;
    if (!Array.isArray(items) || items.length === 0) return;

    // دمج البيانات القادمة من الـ API في الكائن planetsData
    items.forEach((item) => {
      const planetKey = (
        item.id ||
        item.englishName ||
        item.name ||
        ""
      ).toLowerCase();

      if (planetsData[planetKey]) {
        const target = planetsData[planetKey];

        // تحديث الكثافة، الجاذبية، ونصف القطر
        if (item.density) target.density = `${item.density} g/cm³`;
        if (item.gravity) target.gravity = `${item.gravity} m/s²`;
        if (item.meanRadius || item.radius) {
          target.radius = `${(item.meanRadius || item.radius).toLocaleString()} km`;
        }

        // تحديث الكتلة
        if (item.mass) {
          if (
            typeof item.mass === "object" &&
            item.mass.massValue &&
            item.mass.massExponent
          ) {
            target.mass = `${item.mass.massValue} × 10^${item.mass.massExponent} kg`;
          } else if (
            typeof item.mass === "number" ||
            typeof item.mass === "string"
          ) {
            target.mass = `${item.mass} kg`;
          }
        }

        // تحديث عدد الأقمار
        if (item.moons !== undefined && item.moons !== null) {
          target.moons = Array.isArray(item.moons)
            ? `${item.moons.length}`
            : `${item.moons}`;
        }

        // تحديث فترة الدوران، الاكتشاف، والنوع
        if (item.sideralOrbit)
          target.orbitalPeriod = `${item.sideralOrbit} days`;
        if (item.sideralRotation)
          target.rotation = `${Math.abs(item.sideralRotation)} hours`;
        if (item.discoveredBy) target.discoverer = item.discoveredBy;
        if (item.discoveryDate) target.discoveryDate = item.discoveryDate;
        if (item.bodyType) target.bodyType = item.bodyType;
      }
    });

    // إعادة تحديث بطاقة الكوكب النشط حالياً في الواجهة لتنعكس البيانات الجديدة مباشرة
    const activeCard = document.querySelector(".planet-card[data-planet-id]");
    if (activeCard) {
      const activePlanetId = activeCard.getAttribute("data-planet-id");
      if (planetsData[activePlanetId]) {
        updatePlanetDetailPane(planetsData[activePlanetId]);
      }
    }
  } catch (error) {
    console.error("Error fetching solar data:", error);
  }
}

// 3. تفعيل الاستماع للأحداث عند تحميل الصفحة بالكامل
document.addEventListener("DOMContentLoaded", () => {
  // استدعاء جلب البيانات الخارجي
  fetchSolar();

  const planetCards = document.querySelectorAll(".planet-card");

  // إضافة حدث الضغط (Click) لكل بطاقة كوكب
  planetCards.forEach((card) => {
    card.addEventListener("click", () => {
      const planetId = card.getAttribute("data-planet-id");

      if (planetsData[planetId]) {
        updatePlanetDetailPane(planetsData[planetId]);
        updateActiveCardStyling(card);
      }
    });
  });

  // اختيار كوكب "الأرض" بشكل افتراضي عند التحميل
  const defaultCard = document.querySelector(
    '.planet-card[data-planet-id="earth"]',
  );
  if (defaultCard) {
    defaultCard.click();
  }
});

// 4. دالة لتحديث واجهة التفاصيل بالكامل
function updatePlanetDetailPane(planet) {
  // تحديث الصورة وعناوين النصوص الرئيسية
  const imageEl = document.getElementById("planet-detail-image");
  if (imageEl) {
    imageEl.src = planet.image;
    imageEl.alt = `${planet.name} detailed realistic render`;
  }

  setTextContent("planet-detail-name", planet.name);
  setTextContent("planet-detail-description", planet.description);

  // تحديث الخصائص الرقمية
  setTextContent("planet-distance", planet.distance);
  setTextContent("planet-radius", planet.radius);
  setTextContent("planet-mass", planet.mass);
  setTextContent("planet-density", planet.density);
  setTextContent("planet-orbital-period", planet.orbitalPeriod);
  setTextContent("planet-rotation", planet.rotation);
  setTextContent("planet-moons", planet.moons);
  setTextContent("planet-gravity", planet.gravity);

  // تحديث معلومات الاكتشاف
  setTextContent("planet-discoverer", planet.discoverer);
  setTextContent("planet-discovery-date", planet.discoveryDate);
  setTextContent("planet-body-type", planet.bodyType);
  setTextContent("planet-volume", planet.volume);

  // تحديث القائمة الفرعية للحقائق السريعة
  const factsContainer = document.getElementById("planet-facts");
  if (factsContainer) {
    factsContainer.innerHTML = "";

    planet.facts.forEach((fact) => {
      const li = document.createElement("li");
      li.className = "flex items-start";
      li.innerHTML = `
        <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
        <span class="text-slate-300">${fact}</span>
      `;
      factsContainer.appendChild(li);
    });
  }
}

// دالة مساعدة لتفادي أخطاء عدم وجود العناصر في الـ DOM
function setTextContent(elementId, text) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = text;
}

// 5. دالة تحديث الحافة للبطاقة النشطة
function updateActiveCardStyling(activeCard) {
  document.querySelectorAll(".planet-card").forEach((card) => {
    card.style.borderColor = "#334155";
  });

  const planetColor =
    activeCard.style.getPropertyValue("--planet-color") || "#3b82f6";
  activeCard.style.borderColor = planetColor;
}
