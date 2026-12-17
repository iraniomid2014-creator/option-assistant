/* ============================================================================
   web-extras — دو بهبود اختیاری نسخهٔ وب:
   ۱) رلهٔ same-origin برای tsetmc: اگر سرور شما location /tsetmc-api/ را داشته باشد
      (nginx-example.conf)، همهٔ درخواست‌های tsetmc از دامنهٔ خود سایت می‌روند و
      هیچ‌کس به افزونهٔ «پل» نیاز ندارد. وگرنه رفتار قبل (مستقیم + پیشنهاد پل).
   ۲) ثبت سرویس‌ورکر PWA — فقط روی HTTPS (روی HTTP خاموش است).
   ============================================================================ */
(function () {
  "use strict";
  if (window.__tsextExtras) return;
  window.__tsextExtras = true;

  var PROXY = "/tsetmc-api/";
  var state = { mode: "probing" };
  window.__tsextProxy = state;
  var orig = typeof window.fetch === "function" ? window.fetch.bind(window) : null;
  if (!orig) return;

  function rewrite(input) {
    try {
      var t = typeof input === "string" ? input : input && input.url;
      if (typeof t !== "string") return null;
      var x = new URL(t, location.href);
      if (!/(^|\.)tsetmc\.com$/i.test(x.hostname)) return null;
      return PROXY + x.pathname.replace(/^\//, "") + x.search;
    } catch (e) { return null; }
  }

  function probe() {
    var done = false;
    var ctrl = null;
    try { ctrl = new AbortController(); } catch (e) {}
    var to = setTimeout(function () { try { ctrl && ctrl.abort(); } catch (e) {} }, 4000);
    orig(PROXY + "StaticData/GetTime?t=" + Date.now(), { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        clearTimeout(to); done = true;
        if (r && r.ok) { state.mode = "on"; wrap(); } else { state.mode = "off"; }
      })
      .catch(function () { clearTimeout(to); done = true; state.mode = "off"; });
    setTimeout(function () { if (!done) { state.mode = "off"; } }, 5000);
  }

  function wrap() {
    window.fetch = function (input, init) {
      var pu = rewrite(input);
      if (!pu) return orig(input, init);
      var inp = input;
      try {
        if (typeof input === "object" && input && typeof Request === "function") {
          inp = new Request(pu, { method: input.method, headers: input.headers, body: input.body, credentials: "omit", mode: "same-origin" });
        } else inp = pu;
      } catch (e) { inp = pu; }
      return orig(inp, init).catch(function (err) {
        /* رله قطع شد → برگشت به مستقیم و خارج‌شدن از حالت رله */
        state.mode = "failed";
        window.fetch = orig;
        return orig(input, init);
      });
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", probe, { once: true });
  else probe();

  /* ── سرویس‌ورکر PWA (فقط زمینهٔ امن: HTTPS یا localhost) ── */
  try {
    if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
      var reg = function () {
        var b = (document.documentElement.getAttribute("data-tsext-build") || "1");
        navigator.serviceWorker.register("sw.js?v=" + b).catch(function () {});
      };
      if (document.readyState === "complete") reg();
      else window.addEventListener("load", reg, { once: true });
    }
  } catch (e) {}
})();
