/* ============================================================================
   web-adapter — پل نازک بین کد مشترک پنل (content.js) و مرورگر معمولی
   ۱) شیم chrome.runtime.getManifest (نام و نسخه) برای کد مشترک
   ۲) عنوان صفحه و برچسب نسخه (نسخه همیشه 1.0.0 است)
   ۳) حذف سرآیندهای cache-control و pragma از درخواست‌های tsetmc تا مرورگر
      درخواست پیش‌پرواز CORS نفرستد
   ۴) پیام عیب‌یابی راه‌اندازی، اگر پنل تا ۸ ثانیه بالا نیامد
   پیام «قطع یا ناپایدار بودن اتصال» عمداً وجود ندارد.
   ============================================================================ */
(function () {
  "use strict";
  if (window.__tsextWebAdapter) return;

  var root = document.documentElement;
  var BUILD = root.getAttribute("data-tsext-build") || "";
  var VERSION = root.getAttribute("data-tsext-version") || "";
  var APP_NAME = "دستیار آپشن";
  var FONT = "Vazirmatn,Tahoma,Arial,sans-serif";

  window.__tsextWebAdapter = { build: BUILD, version: VERSION };

  /* ── ۱) شیم manifest: کد مشترک نسخه را از chrome.runtime.getManifest() می‌خواند ── */
  try {
    var chromeObj = window.chrome;
    if (!chromeObj || typeof chromeObj !== "object") {
      chromeObj = {};
      window.chrome = chromeObj;
    }
    if (!chromeObj.runtime) chromeObj.runtime = {};
    if (typeof chromeObj.runtime.getManifest !== "function") {
      chromeObj.runtime.getManifest = function () {
        return { manifest_version: 3, name: APP_NAME, version: VERSION || "0.0.0" };
      };
    }
  } catch (e) {}

  /* ── ۲) عنوان صفحه و برچسب نسخه ── */
  function showVersion() {
    try {
      if (!VERSION) return;
      document.title = APP_NAME + " — v" + VERSION;
      var badge = document.getElementById("tsext-version-badge");
      if (!badge) {
        badge = document.createElement("div");
        badge.id = "tsext-version-badge";
        badge.setAttribute("dir", "ltr");
        badge.style.cssText =
          "position:fixed;bottom:8px;left:10px;z-index:99999;font:11px/1.4 " + FONT +
          ";opacity:.55;pointer-events:none;user-select:none;color:inherit";
        (document.body || document.documentElement).appendChild(badge);
      }
      badge.textContent = "v" + VERSION;
    } catch (e) {}
  }
  function showVersionTwice() {
    showVersion();
    setTimeout(showVersion, 500);
  }
  if (document.readyState === "complete") showVersionTwice();
  else window.addEventListener("load", showVersionTwice, { once: true });

  /* ── ۳) درخواست‌های tsetmc بدون سرآیند کش (پیش‌پرواز CORS نمی‌خواهد) ── */
  var TSETMC_HOST = /(^|\.)tsetmc\.com$/i;
  var DROP_HEADERS = { "cache-control": 1, pragma: 1 };
  var nativeFetch = typeof window.fetch === "function" ? window.fetch.bind(window) : null;

  function isTsetmc(input) {
    try {
      var url = typeof input === "string" ? input : (input && input.url) || String(input);
      return TSETMC_HOST.test(new URL(url, location.href).hostname);
    } catch (e) {
      return false;
    }
  }

  function withoutCacheHeaders(init) {
    if (!init || !init.headers) return init;
    var copy = {};
    var key;
    for (key in init) if (Object.prototype.hasOwnProperty.call(init, key)) copy[key] = init[key];
    var src = init.headers;
    var kept = {};
    try {
      if (typeof Headers !== "undefined" && src instanceof Headers) {
        src.forEach(function (value, name) {
          if (!DROP_HEADERS[name.toLowerCase()]) kept[name] = value;
        });
      } else if (Array.isArray(src)) {
        src.forEach(function (pair) {
          if (pair && !DROP_HEADERS[String(pair[0]).toLowerCase()]) kept[pair[0]] = pair[1];
        });
      } else {
        for (key in src) {
          if (Object.prototype.hasOwnProperty.call(src, key) && !DROP_HEADERS[key.toLowerCase()]) kept[key] = src[key];
        }
      }
    } catch (e) {
      return init;
    }
    copy.headers = kept;
    return copy;
  }

  if (nativeFetch) {
    window.fetch = function (input, init) {
      return isTsetmc(input) ? nativeFetch(input, withoutCacheHeaders(init)) : nativeFetch(input, init);
    };
  }

  /* ── ۴) پیام عیب‌یابی: پنل بالا نیامد ── */
  var errors = [];
  window.addEventListener("error", function (e) {
    errors.push(String((e && e.message) || e).slice(0, 160));
  });
  window.addEventListener("unhandledrejection", function (e) {
    errors.push("promise: " + String(e && e.reason).slice(0, 160));
  });

  function browserFeatures() {
    var out = [];
    function check(name, test) {
      var ok = false;
      try { ok = !!test(); } catch (e) {}
      out.push(name + (ok ? "✓" : "✗"));
    }
    check("layer", function () { return (window.CSS && CSS.supports && CSS.supports("@layer x{}")) || window.CSSLayerBlockRule; });
    check("has", function () { return CSS.supports("selector(:has(*))"); });
    check("color-mix", function () { return CSS.supports("color", "color-mix(in srgb, red 50%, blue)"); });
    check("fetch", function () { return window.fetch; });
    return out.join(" ");
  }

  /* کارت پیام در لایهٔ بالای مرورگر (popover)؛ با استایل درون‌خطی تا حتی اگر CSS برنامه نیامده باشد دیده شود */
  function showNotice(text) {
    if (!document.body) return;
    var box = document.getElementById("tsext-web-notices");
    if (!box) {
      box = document.createElement("div");
      box.id = "tsext-web-notices";
      box.setAttribute("dir", "rtl");
      box.setAttribute("role", "status");
      if (typeof box.showPopover === "function") box.setAttribute("popover", "manual");
      box.style.cssText =
        "position:fixed;inset:auto auto 14px 50%;transform:translateX(-50%);z-index:2147483647;margin:0;padding:0;" +
        "border:0;background:transparent;overflow:visible;width:max-content;max-width:min(94vw,640px);" +
        "display:flex;flex-direction:column;align-items:center;pointer-events:none;direction:rtl;font-family:" + FONT;
      document.body.appendChild(box);
    }
    box.textContent = "";
    var card = document.createElement("div");
    card.className = "tsw warn";
    card.style.cssText =
      "pointer-events:auto;padding:9px 14px;border-radius:10px;font-size:12.5px;line-height:1.8;font-weight:700;" +
      "color:#f3f6fb;background:#111a27;border:1px solid #f59e0b;box-shadow:0 8px 28px rgba(0,0,0,.45);font-family:" + FONT;
    card.textContent = text;
    box.appendChild(card);
    try {
      if (box.hasAttribute("popover") && !box.matches(":popover-open")) box.showPopover();
    } catch (e) {}
  }

  setTimeout(function () {
    if (document.getElementById("tsext-host")) return;
    showNotice(
      "پنل بالا نیامد. " +
        (errors.length ? "خطا: " + errors.slice(0, 3).join(" | ") + " — " : "") +
        "مرورگر: " + browserFeatures() + " — " + (navigator.userAgent || "").slice(0, 110)
    );
  }, 8000);
})();
