/* ============================================================================
   web-pwa — پیغام «نصب برنامه» و پیغام «نسخهٔ جدید» در وب‌اپ (دسکتاپ و گوشی)

   ۱) نصب
      • کروم/اج/سامسونگ (اندروید و رایانه): مرورگر رویداد beforeinstallprompt می‌فرستد؛
        آن را نگه می‌داریم و چند ثانیه پس از بالا آمدن پنل کارت «نصب» نشان می‌دهیم.
        دکمهٔ «نصب» همان پنجرهٔ نصبِ خود مرورگر را باز می‌کند.
      • آیفون/آیپد (Safari): چنین رویدادی وجود ندارد؛ راهنمای «افزودن به صفحهٔ اصلی» می‌آید.
      • وقتی برنامه نصب‌شده (حالت standalone) اجرا می‌شود، پیغام نصب هرگز نمی‌آید.
      • «بعداً» پیغام را ۷ روز پنهان می‌کند؛ نصب موفق آن را برای همیشه بی‌نیاز می‌کند.

   ۲) بروزرسانی
      • version.json با شمارهٔ ساخت همین صفحه مقایسه می‌شود (هر ۶۰ ثانیه، هنگام برگشت به
        برنامه و هنگام وصل شدن اینترنت).
      • اگر همان لحظهٔ باز شدن (پیش از هر کاری) نسخهٔ تازه‌تری باشد، بی‌صدا یک‌بار
        بارگذاری مجدد می‌شود؛ وگرنه کارت «نسخهٔ جدید آماده است» با دکمهٔ «بروزرسانی» می‌آید
        و کاربر هر وقت خواست می‌زند.

   سرویس‌ورکر (sw.js) عمداً هیچ‌چیز کش نمی‌کند، چون برنامه پشت ورود است؛ بنابراین
   «بروزرسانی» همان بارگذاری مجدد صفحه است و منتظر worker در انتظار نمی‌ماند.

   ظاهر در web-pwa.css است که فقط هنگام نخستین نمایش بارگذاری می‌شود (بدون هزینه در
   بالا آمدن اولیهٔ برنامه). رنگ‌ها از توکن‌های پنل خوانده می‌شود تا با تم روشن/تیره بخواند.
   فایل جدا است چون CSP برنامه script-src 'self' دارد (اسکریپت درون‌خطی اجرا نمی‌شود).
   ============================================================================ */
(function () {
  "use strict";
  if (window.__tsextPwa) return;

  var doc = document;
  var root = doc.documentElement;
  var BUILD = root.getAttribute("data-tsext-build") || ""; // شمارهٔ نسخه همیشه 1.0.0 است؛ بروزرسانی را شمارهٔ ساخت مشخص می‌کند
  var cfg = window.__tsextPwaCfg || {}; // فقط برای تست خودکار

  var SHOW_DELAY = num(cfg.showDelay, 5000); // مکث پس از بالا آمدن پنل تا کارت نصب بیاید
  var CHECK_EVERY = num(cfg.checkEvery, 60000); // فاصلهٔ بررسی نسخهٔ جدید
  var BOOT_WINDOW = num(cfg.bootWindow, 15000); // تا چند میلی‌ثانیه پس از باز شدن «بارگذاری بی‌صدا» مجاز است
  var INSTALL_LATER = 7 * 864e5; // «بعداً» نصب: ۷ روز
  var UPDATE_LATER = 2 * 36e5; // «بعداً» بروزرسانی: ۲ ساعت
  var KEY_LATER = "tsext-pwa-install-later";
  var KEY_RELOADED = "tsext-web-reloaded-for";

  var hasPopover = typeof HTMLElement !== "undefined" && "popover" in HTMLElement.prototype;
  var ua = navigator.userAgent || "";

  var api = (window.__tsextPwa = {
    build: BUILD,
    standalone: isStandalone(),
    installable: false, // رویداد beforeinstallprompt رسیده است
    update: { available: false, remoteBuild: "", checks: 0 },
    shown: "", // کارت دیده‌شده: install | ios | update | done | ""
    showInstall: function () { tryInstall(true); },
    checkUpdate: function () { checkUpdate(false); },
  });

  var deferred = null; // رویداد beforeinstallprompt نگه‌داشته‌شده
  var box = null; // ظرف کارت‌ها (#tsext-pwa)
  var cssLoad = null; // وعدهٔ بارگذاری web-pwa.css
  var installPlanned = false;
  var userActed = false; // کاربر از باز شدن صفحه کاری کرده است؟
  var checking = false;
  var lastCheck = 0;
  var updateLaterUntil = {}; // build → زمان پایان «بعداً»
  var themeObs = null;
  var hideTimer = 0;
  var placeRaf = 0;
  var themeRaf = 0;
  var showSeq = 0; // شمارندهٔ درخواست‌های نمایش؛ فقط آخرین درخواست رسم می‌شود

  /* ---------- ابزارهای کوچک ---------- */
  function num(v, d) { return typeof v === "number" && isFinite(v) ? v : d; }
  function noop() {}
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function isStandalone() {
    try {
      if (navigator.standalone === true) return true; // آیفون
      var modes = ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"];
      for (var k = 0; k < modes.length; k++) {
        if (window.matchMedia("(display-mode: " + modes[k] + ")").matches) return true;
      }
    } catch (e) {}
    return false;
  }

  /* آیفون/آیپد (آیپدِ جدید خودش را مک معرفی می‌کند)؛ فقط مرورگرهایی که «افزودن به صفحهٔ اصلی» دارند،
     نه مرورگرِ درون‌برنامه‌ای مثل تلگرام یا اینستاگرام */
  function iosCanAddToHome() {
    var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return ios && /Safari\//.test(ua) && !/FBAN|FBAV|Instagram|Line\/|Twitter|MicroMessenger|GSA\//.test(ua);
  }

  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function button(label, cls, onClick) {
    var b = el("button", "pw-btn " + cls, label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  /* ---------- ظاهر: بارگذاری تنبل CSS و ساخت ظرف ---------- */
  function ensureCss() {
    if (cssLoad) return cssLoad;
    cssLoad = new Promise(function (resolve) {
      try {
        var l = doc.createElement("link");
        l.rel = "stylesheet";
        l.href = "web-pwa.css?v=" + (BUILD || "1");
        l.onload = function () { resolve(true); };
        l.onerror = function () { resolve(false); };
        doc.head.appendChild(l);
        setTimeout(function () { resolve(false); }, 4000);
      } catch (e) { resolve(false); }
    });
    return cssLoad;
  }

  function ensureBox() {
    if (box && box.isConnected) return box;
    box = el("div");
    box.id = "tsext-pwa";
    box.setAttribute("dir", "rtl");
    if (hasPopover) box.setAttribute("popover", "manual"); // لایهٔ بالای مرورگر: روی #tsext-host هم دیده می‌شود
    box.hidden = true;
    (doc.body || root).appendChild(box);
    return box;
  }

  /* رنگ‌ها از توکن‌های پنل؛ اگر پنل هنوز نیست، از تم سیستم */
  function applyTheme() {
    if (!box) return;
    var host = doc.getElementById("tsext-host");
    var dark = false;
    try {
      var t = host && host.getAttribute("data-tsext-theme");
      dark = t ? t === "dark" : !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    } catch (e) {}
    box.setAttribute("data-theme", dark ? "dark" : "light");
    var map = { "--pw-bg": "--tsext-panel", "--pw-fg": "--tsext-fg", "--pw-bright": "--tsext-bright", "--pw-muted": "--tsext-muted", "--pw-border": "--tsext-border" };
    var cs = host ? getComputedStyle(host) : null;
    for (var k in map) {
      var v = cs ? cs.getPropertyValue(map[k]).trim() : "";
      if (v) box.style.setProperty(k, v);
      else box.style.removeProperty(k);
    }
  }

  /* فاصلهٔ پایین: روی گوشی بالای نوار تب‌ها (ثابت و پایین صفحه)؛ روی دسکتاپ کنار لبه.
     ارتفاع کارت هم در --pwa-lift می‌ماند تا پیغام‌های اتصال (web-adapter) رویش نیفتد */
  function place() {
    if (!box || box.hidden) return;
    var off = 0;
    var tabs = doc.getElementById("tsext-tabs");
    if (tabs) {
      var r = tabs.getBoundingClientRect();
      if (r.height > 0 && r.height < 120 && getComputedStyle(tabs).position === "fixed" && r.top > innerHeight * 0.5) {
        off = Math.max(0, Math.round(innerHeight - r.top));
      }
    }
    root.style.setProperty("--pwa-nav", off + "px");
    box.style.setProperty("--pw-bottom", (off ? off + 10 : 14) + "px");
    root.style.setProperty("--pwa-lift", Math.round(box.getBoundingClientRect().height + 8) + "px");
  }
  function placeSoon() {
    if (placeRaf) return;
    placeRaf = requestAnimationFrame(function () { placeRaf = 0; place(); });
  }

  /* ---------- نمایش و پنهان‌کردن ---------- */
  /* o = {icon: گره، ttl: رشته، sub: رشته یا آرایه‌ای از رشته/گره، buttons: [[برچسب، کلاس، تابع]]} */
  function show(kind, o) {
    var seq = ++showSeq;
    clearTimeout(hideTimer);
    api.shown = kind;
    ensureCss().then(function (ok) {
      if (seq !== showSeq) return; // در این فاصله کارت دیگری خواسته یا این یکی بسته شد
      if (!ok) { api.shown = ""; return; } // بدون استایل چیزی نشان نمی‌دهیم
      ensureBox();
      box.textContent = "";
      var card = el("div", "pw-card pw-" + kind);
      var grouped = kind === "install" || kind === "ios";
      card.setAttribute("role", grouped ? "group" : "status");
      if (grouped) card.setAttribute("aria-labelledby", "pw-ttl");
      card.appendChild(o.icon);
      var txt = el("div", "pw-txt");
      var ttl = el("b", "pw-ttl", o.ttl);
      ttl.id = "pw-ttl";
      txt.appendChild(ttl);
      var sub = el("span", "pw-sub");
      (Array.isArray(o.sub) ? o.sub : [o.sub]).forEach(function (n) { sub.appendChild(typeof n === "string" ? doc.createTextNode(n) : n); });
      txt.appendChild(sub);
      card.appendChild(txt);
      if (o.buttons && o.buttons.length) {
        var act = el("div", "pw-act");
        o.buttons.forEach(function (b) { act.appendChild(button(b[0], b[1], b[2])); });
        card.appendChild(act);
      }
      box.appendChild(card);
      box.hidden = false;
      applyTheme();
      if (hasPopover) {
        try { box.hidePopover(); } catch (e) {}
        try { box.showPopover(); } catch (e) {}
      }
      place();
      watch(true);
    });
  }

  function hide(kind) {
    if (!api.shown || (kind && api.shown !== kind)) return;
    showSeq++; // نمایشِ در انتظار هم لغو شود
    clearTimeout(hideTimer);
    api.shown = "";
    watch(false);
    root.style.removeProperty("--pwa-lift");
    root.style.removeProperty("--pwa-nav");
    if (!box) return;
    if (hasPopover) { try { box.hidePopover(); } catch (e) {} }
    box.hidden = true;
    box.textContent = "";
  }

  /* در زمان نمایش: تغییر اندازهٔ صفحه و تغییر تم پنل */
  function watch(on) {
    window.removeEventListener("resize", placeSoon);
    window.removeEventListener("orientationchange", placeSoon);
    if (themeObs) { themeObs.disconnect(); themeObs = null; }
    if (!on) return;
    window.addEventListener("resize", placeSoon);
    window.addEventListener("orientationchange", placeSoon);
    var host = doc.getElementById("tsext-host");
    if (host && typeof MutationObserver === "function") {
      themeObs = new MutationObserver(function () {
        if (themeRaf) return;
        themeRaf = requestAnimationFrame(function () { themeRaf = 0; applyTheme(); });
      });
      themeObs.observe(host, { attributes: true, attributeFilter: ["data-tsext-theme", "style"] });
    }
  }

  /* ---------- آیکن‌ها ---------- */
  function appIcon() {
    var w = el("span", "pw-ico");
    var img = doc.createElement("img");
    img.src = "icons/icon128.png";
    img.alt = "";
    img.width = img.height = 44;
    img.decoding = "async";
    w.appendChild(img);
    return w;
  }
  function refreshIcon() {
    var w = el("span", "pw-ico");
    w.appendChild(svgIcon("pw-refresh", D_REFRESH));
    return w;
  }
  function svgIcon(cls, d) {
    var ns = "http://www.w3.org/2000/svg";
    var s = doc.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    if (cls) s.setAttribute("class", cls);
    var p = doc.createElementNS(ns, "path");
    p.setAttribute("d", d);
    s.appendChild(p);
    return s;
  }
  var D_REFRESH = "M20 12a8 8 0 1 1-2.34-5.66M20 4v4.5h-4.5"; // فلش چرخشی
  var D_SHARE = "M12 15V3m0 0L8 7m4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"; // مربع با فلش رو به بالا

  /* ---------- نصب ---------- */
  function laterActive() {
    var t = Number(lsGet(KEY_LATER));
    return t > 0 && Date.now() - t < INSTALL_LATER;
  }
  function installLater() { lsSet(KEY_LATER, String(Date.now())); }

  /* پنل بالا آمده و کاربر درگیر چیز دیگری نیست */
  function busy() {
    if (root.classList.contains("m-sheet-open") || root.classList.contains("m-panel-open")) return true;
    var a = doc.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;
    var n = doc.getElementById("tsext-web-notices"); // پیغام خطای اتصال روی صفحه است
    return !!(n && n.children.length);
  }

  function whenReady(fn) {
    var t0 = Date.now();
    (function wait() {
      if ((doc.readyState === "complete" && doc.getElementById("tsext-host")) || Date.now() - t0 > 20000) fn();
      else setTimeout(wait, 400);
    })();
  }

  function planInstall() {
    if (installPlanned || api.standalone) return;
    installPlanned = true;
    whenReady(function () {
      setTimeout(function () { installPlanned = false; tryInstall(false); }, SHOW_DELAY);
    });
  }

  function tryInstall(force) {
    if (api.standalone) return;
    var ios = !deferred && iosCanAddToHome();
    if (!deferred && !ios) return;
    if (!force && laterActive()) return;
    if (api.shown) { // کارت دیگری (مثلاً بروزرسانی) روی صفحه است؛ بعد از آن
      if (!force) setTimeout(function () { tryInstall(false); }, 60000);
      return;
    }
    if (!force && busy()) { setTimeout(function () { tryInstall(false); }, 4000); return; }
    if (ios) showIos();
    else showInstall();
  }

  function showInstall() {
    show("install", {
      icon: appIcon(),
      ttl: "دستیار آپشن را نصب کنید",
      sub: "مثل یک برنامهٔ جداگانه و بدون نوار مرورگر باز می‌شود و از صفحهٔ اصلی در دسترس است.",
      buttons: [["نصب", "pw-pri", doInstall], ["بعداً", "pw-ghost", function () { installLater(); hide("install"); }]],
    });
  }

  function showIos() {
    var share = svgIcon("pw-share", D_SHARE);
    show("ios", {
      icon: appIcon(),
      ttl: "افزودن به صفحهٔ اصلی",
      sub: ["دکمهٔ اشتراک‌گذاری ", share, " را در نوار مرورگر بزنید و «افزودن به صفحهٔ اصلی» (Add to Home Screen) را انتخاب کنید."],
      buttons: [["متوجه شدم", "pw-pri", function () { installLater(); hide("ios"); }]],
    });
  }

  function doInstall() {
    var d = deferred;
    if (!d) { hide("install"); return; }
    deferred = null; // هر رویداد فقط یک‌بار prompt می‌شود
    api.installable = false;
    hide("install");
    try { d.prompt(); } catch (e) { return; }
    Promise.resolve(d.userChoice).then(function (c) {
      if (!c || c.outcome !== "accepted") installLater(); // نصب انجام شد → رویداد appinstalled می‌آید
    }).catch(noop);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); // کارت خودمان به‌جای نوار کوچک مرورگر
    deferred = e;
    api.installable = true;
    planInstall();
  });

  window.addEventListener("appinstalled", function () {
    deferred = null;
    api.installable = false;
    lsDel(KEY_LATER);
    hide();
    show("done", {
      icon: appIcon(),
      ttl: "برنامه نصب شد",
      sub: "از این پس می‌توانید دستیار آپشن را از صفحهٔ اصلی یا منوی برنامه‌ها باز کنید.",
    });
    hideTimer = setTimeout(function () { hide("done"); }, 7000);
  });

  /* ---------- بروزرسانی ---------- */
  function reloadNow() {
    var done = false;
    function go() { if (!done) { done = true; location.reload(); } }
    try {
      // یک‌بار نسخهٔ تازهٔ خود صفحه را از سرور بگیر تا کش مرورگر قدیمی نماند
      fetch(location.href, { cache: "reload", credentials: "same-origin" }).then(go, go);
      setTimeout(go, 2500);
    } catch (e) { go(); }
  }

  function showUpdate(build) {
    show("update", {
      icon: refreshIcon(),
      ttl: "نسخهٔ جدید آماده است",
      sub: "با بروزرسانی، صفحه یک‌بار دوباره بارگذاری می‌شود؛ تنظیمات و جفت‌های ذخیره‌شدهٔ شما می‌ماند.",
      buttons: [
        ["بروزرسانی", "pw-pri", function () {
          var btns = box ? box.querySelectorAll(".pw-btn") : [];
          for (var k = 0; k < btns.length; k++) btns[k].disabled = true;
          if (btns[0]) btns[0].textContent = "در حال بروزرسانی…";
          reloadNow();
        }],
        ["بعداً", "pw-ghost", function () { updateLaterUntil[build] = Date.now() + UPDATE_LATER; hide("update"); }],
      ],
    });
  }

  /* در همان لحظهٔ باز شدن، پیش از هر کاری، بارگذاری بی‌صدا بی‌خطر است (و یک‌بار برای هر ساخت) */
  function canReloadSilently(build) {
    return !userActed && performance.now() < BOOT_WINDOW && ssGet(KEY_RELOADED) !== build;
  }

  function checkUpdate(atBoot) {
    if (!BUILD || typeof fetch !== "function" || checking) return;
    checking = true;
    lastCheck = Date.now();
    fetch("version.json?t=" + Date.now(), { cache: "no-store", credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        api.update.checks++;
        if (!j || !j.build) return;
        var build = String(j.build);
        api.update.remoteBuild = build;
        if (build === BUILD) {
          api.update.available = false;
          hide("update");
          return;
        }
        api.update.available = true;
        if (atBoot && canReloadSilently(build)) {
          ssSet(KEY_RELOADED, build);
          reloadNow();
          return;
        }
        if ((updateLaterUntil[build] || 0) > Date.now()) return;
        if (api.shown === "update") return;
        showUpdate(build);
      })
      .catch(noop) // سرور در حال راه‌اندازی/ورود منقضی/آفلاین: بی‌صدا، دفعهٔ بعد
      .then(function () { checking = false; });
  }

  /* ---------- راه‌اندازی ---------- */
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (t) {
    window.addEventListener(t, function () { userActed = true; }, { once: true, passive: true, capture: true });
  });
  doc.addEventListener("visibilitychange", function () {
    if (!doc.hidden && Date.now() - lastCheck > 15000) checkUpdate(false);
  });
  window.addEventListener("online", function () { checkUpdate(false); });
  setInterval(function () { if (!doc.hidden) checkUpdate(false); }, CHECK_EVERY);
  checkUpdate(true);
  if (!api.standalone && !deferred && iosCanAddToHome()) planInstall();
})();
