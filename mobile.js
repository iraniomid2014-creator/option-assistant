(function () {
  "use strict";
  var L = window.matchMedia
    ? window.matchMedia("(max-width: 820px)")
    : { matches: !1 };
  function y() {
    return document.getElementById("tsext-host");
  }
  function f() {
    return L.matches;
  }
  function S() {
    return document.getElementById("tsext-list");
  }
  function b() {
    return document.getElementById("tsext-compact-mode");
  }
  function x(t) {
    try {
      document.documentElement.classList.toggle("m-panel-open", !!t);
    } catch {}
  }
  function C(t) {
    var e = document.getElementById("tsext-list-body");
    if (e)
      for (var s = e.querySelectorAll(".tsext-bar"), o = 0; o < s.length; o++) {
        var r = s[o],
          n = r.querySelector(".tsext-bar-main") || r;
        t
          ? (r.style.setProperty("margin", "0 0 0 0", "important"),
            r.style.setProperty("margin-bottom", "0", "important"),
            r.style.setProperty("border-radius", "4px", "important"),
            n.style.setProperty("padding", "1px 4px", "important"),
            n.style.setProperty("row-gap", "0", "important"),
            n.style.setProperty("column-gap", "3px", "important"))
          : (r.style.removeProperty("margin"),
            r.style.removeProperty("margin-bottom"),
            r.style.removeProperty("border-radius"),
            n.style.removeProperty("padding"),
            n.style.removeProperty("row-gap"),
            n.style.removeProperty("column-gap"));
      }
    var i = y();
    i && i.classList.toggle("m-dense", !!t);
    try {
      document.documentElement.classList.toggle("m-dense", !!t);
    } catch {}
    try {
      document.body.classList.toggle("m-dense", !!t);
    } catch {}
    var a = document.getElementById("pr-topbar");
    (a &&
      (t
        ? (a.style.setProperty("height", "44px", "important"),
          a.style.setProperty("min-height", "44px", "important"),
          a.style.setProperty("max-height", "44px", "important"),
          a.style.setProperty("padding", "0 6px", "important"),
          a.style.setProperty("margin", "0", "important"))
        : (a.style.setProperty("height", "54px", "important"),
          a.style.setProperty("min-height", "54px", "important"),
          a.style.setProperty("max-height", "54px", "important"),
          a.style.setProperty("padding", "0 8px", "important"),
          a.style.setProperty("margin", "0", "important"))),
      document
        .querySelectorAll(
          "#m-settings-btn, #m-filters-btn, #pr-digits-btn, #tsext-theme-cycle",
        )
        .forEach(function (c) {
          t
            ? (c.style.setProperty("min-height", "38px", "important"),
              c.style.setProperty("height", "38px", "important"),
              c.style.removeProperty("min-width"),
              c.style.setProperty("font-size", "13px", "important"))
            : (c.style.setProperty("min-height", "44px", "important"),
              c.style.setProperty("height", "44px", "important"),
              c.style.setProperty(
                "min-width",
                c.id === "tsext-theme-cycle"
                  ? "64px"
                  : c.id === "pr-digits-btn"
                    ? "52px"
                    : "44px",
                "important",
              ),
              c.style.setProperty("font-size", "14px", "important"));
        }));
    var l =
      document.getElementById("tsext-status") ||
      document.getElementById("pr-status-text");
    l &&
      (t
        ? (l.style.setProperty("font-size", "9px", "important"),
          l.style.setProperty("line-height", "14px", "important"),
          l.style.setProperty("padding", "0 4px", "important"))
        : (l.style.removeProperty("font-size"),
          l.style.removeProperty("line-height"),
          l.style.removeProperty("padding")));
    var u = document.getElementById("tsext-list-hdr");
    u &&
      (t
        ? (u.style.setProperty("padding", "0 4px", "important"),
          u.style.setProperty("min-height", "13px", "important"),
          u.style.setProperty("font-size", "9px", "important"))
        : (u.style.removeProperty("padding"),
          u.style.removeProperty("min-height"),
          u.style.removeProperty("font-size")));
    try {
      document.documentElement.style.setProperty(
        "--pr-top-h",
        (t ? 44 : 54) + "px",
      );
    } catch {}
    try {
      M();
    } catch {}
  }
  function B(t) {
    var e = S();
    e && e.classList.toggle("tsext-compact", !!t);
    var s = y();
    s && s.classList.toggle("m-dense", !!t);
    try {
      document.documentElement.classList.toggle("m-dense", !!t);
    } catch {}
    try {
      document.body.classList.toggle("m-dense", !!t);
    } catch {}
    C(t);
    try {
      M();
    } catch {}
    try {
      d();
    } catch {}
    var o = b();
    if (o) {
      var r = t ? "compact" : "full";
      if (o.value !== r) {
        o.value = r;
        try {
          o.dispatchEvent(new Event("change", { bubbles: !0 }));
        } catch {}
      }
    }
    try {
      localStorage.setItem("tsext_m_compact", t ? "1" : "0");
    } catch {}
  }
  function w() {
    if (f()) return !0;
    var t = S();
    if (t && t.classList.contains("tsext-compact")) return !0;
    var e = b();
    if (e && e.value) return e.value === "compact";
    try {
      return localStorage.getItem("tsext_m_compact") === "1";
    } catch {}
    return !1;
  }
  function T() {
    var t = b();
    if (t) {
      var e = t.closest ? t.closest("label") : null;
      ((e || t).style.setProperty("display", f() ? "none" : "", "important"),
        f() || (e || t).style.removeProperty("display"));
    }
  }
  function H() {
    (T(), B(w()));
  }
  function j() {
    var t = S();
    if (!t || t._mCompactObs) return;
    t._mCompactObs = !0;
    var e = null;
    function s() {
      if (f()) {
        var r = b(),
          n = r ? r.value === "compact" : w();
        t.classList.toggle("tsext-compact", n);
        var i = y();
        (i && i.classList.toggle("m-dense", n), C(n));
      }
    }
    new MutationObserver(function () {
      (clearTimeout(e), (e = setTimeout(s, 50)));
    }).observe(t, {
      attributes: !0,
      attributeFilter: ["class"],
      childList: !0,
      subtree: !0,
    });
    var o = document.getElementById("tsext-list-body");
    o &&
      !o._mCompactObs &&
      ((o._mCompactObs = !0),
      new MutationObserver(function () {
        (clearTimeout(e), (e = setTimeout(s, 50)));
      }).observe(o, { childList: !0, subtree: !0 }));
  }
  function F() {
    var t = b();
    !t ||
      t._mBound ||
      ((t._mBound = !0),
      t.addEventListener("change", function () {
        B(t.value === "compact");
      }));
  }
  function M() {
    if (f()) {
      var t = document.getElementById("pr-wl-input"),
        e = document.getElementById("pr-wl-add-btn"),
        s = document.getElementById("pr-wlbar"),
        o = document.getElementById("pr-wl-title"),
        r = document.querySelector("#pr-watchlist .pr-wl-add"),
        n = document.getElementById("pr-watchlist"),
        i = !!(
          document.querySelector("#tsext-list.tsext-compact") ||
          document.getElementById("tsext-host")?.classList.contains("m-dense")
        ),
        a = i ? 38 : 30,
        l = "13px",
        u = i ? "12.5px" : "12px",
        c = i ? "48px" : "54px",
        I = i ? "8px" : "10px",
        E = i ? "10px" : "12px",
        p = i ? 16 : 22,
        h = i ? "11px" : "12px";
      (n &&
        (n.style.setProperty("padding", i ? "0 3px" : "3px 6px", "important"),
        n.style.setProperty("gap", i ? "1px" : "4px", "important"),
        n.style.setProperty("margin", "0", "important"),
        n.style.setProperty("min-height", "0", "important")),
        r &&
          (r.style.setProperty(
            "padding",
            i ? "1px 3px" : "4px 6px",
            "important",
          ),
          r.style.setProperty("gap", i ? "4px" : "6px", "important"),
          r.style.setProperty("min-height", "0", "important"),
          r.style.setProperty("height", "auto", "important"),
          r.style.setProperty("border-width", "1px", "important")),
        t &&
          (t.style.setProperty("height", a + "px", "important"),
          t.style.setProperty("min-height", a + "px", "important"),
          t.style.setProperty("max-height", a + "px", "important"),
          t.style.setProperty("font-size", l, "important"),
          t.style.setProperty("line-height", a + "px", "important"),
          t.style.setProperty("padding", "0 " + I, "important"),
          t.style.setProperty("border-radius", i ? "6px" : "8px", "important")),
        e &&
          (e.style.setProperty("height", a + "px", "important"),
          e.style.setProperty("min-height", a + "px", "important"),
          e.style.setProperty("max-height", a + "px", "important"),
          e.style.setProperty("min-width", c, "important"),
          e.style.setProperty("font-size", u, "important"),
          e.style.setProperty("padding", "0 " + E, "important"),
          e.style.setProperty("line-height", "1", "important"),
          e.style.setProperty("border-radius", i ? "6px" : "8px", "important")),
        s &&
          (s.style.setProperty("height", p + "px", "important"),
          s.style.setProperty("min-height", p + "px", "important"),
          s.style.setProperty("max-height", p + "px", "important"),
          s.style.setProperty("padding", "0 6px", "important")),
        o &&
          (o.style.setProperty("font-size", h, "important"),
          o.style.setProperty("line-height", p + "px", "important"),
          o.style.setProperty("gap", "4px", "important")),
        document
          .querySelectorAll(
            '#pr-wl-title span, #pr-wlbar .pr-wl-count, #pr-wlbar [class*="count"], #pr-wl-count',
          )
          .forEach(function (m) {
            (m.style.setProperty("font-size", h, "important"),
              m.style.setProperty("line-height", p + "px", "important"));
          }),
        o &&
          o.querySelectorAll("*").forEach(function (m) {
            (m.style.setProperty("font-size", h, "important"),
              m.style.setProperty("line-height", p + "px", "important"));
          }),
        document
          .querySelectorAll("#pr-wlbar .tsext-btn, #pr-wlbar button")
          .forEach(function (m) {
            var k = i ? 18 : 24;
            (m.style.setProperty("width", k + "px", "important"),
              m.style.setProperty("height", k + "px", "important"),
              m.style.setProperty("min-width", k + "px", "important"),
              m.style.setProperty("min-height", k + "px", "important"),
              m.style.setProperty("font-size", h, "important"),
              m.style.setProperty("padding", "0", "important"));
          }));
      var g = document.getElementById("pr-wl-chips");
      (g &&
        (g.style.setProperty("display", "flex", "important"),
        g.style.setProperty("flex-wrap", "nowrap", "important"),
        g.style.setProperty("overflow-x", "auto", "important"),
        g.style.setProperty("overflow-y", "hidden", "important"),
        g.style.setProperty("-webkit-overflow-scrolling", "touch", "important"),
        g.style.setProperty("max-width", "100%", "important"),
        g.style.setProperty("min-width", "0", "important"),
        g.style.setProperty("width", "100%", "important"),
        g.style.setProperty("max-height", "none", "important"),
        g.style.setProperty("gap", "6px", "important")),
        document
          .querySelectorAll("#pr-wl-chips .pr-wl-chip, .pr-wl-chip")
          .forEach(function (m) {
            (m.style.setProperty("flex-shrink", "0", "important"),
              m.style.setProperty("white-space", "nowrap", "important"),
              m.style.setProperty("max-width", "none", "important"));
          }));
    }
  }
  function z() {
    var t = y();
    t &&
      (t.classList.remove("m-settings-open"),
      x(t.classList.contains("tsext-with-ob")),
      d());
  }
  function N() {
    var t = document.getElementById("m-sheet-backdrop");
    if (t && y() && t.parentNode !== y()) {
      y().appendChild(t);
      return;
    }
    if (!t) {
      var e = document.createElement("div");
      ((e.id = "m-sheet-backdrop"),
        e.addEventListener("click", z),
        e.addEventListener(
          "touchmove",
          function (s) {
            s.cancelable && s.preventDefault();
          },
          { passive: !1 },
        ),
        (y() || document.body).appendChild(e));
    }
  }
  function Y(t) {
    if (t.querySelector(":scope > .m-sheet-head")) return;
    var e = document.createElement("div");
    ((e.className = "m-sheet-head"),
      (e.innerHTML =
        '<span class="m-sheet-grip" aria-hidden="true"></span><span class="m-sheet-title"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><span>\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u062D\u0627\u0633\u0628\u0647</span><span class="m-sheet-title-sub"></span></span><button type="button" class="m-sheet-x" aria-label="\u0628\u0633\u062A\u0646 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span>\u0628\u0633\u062A\u0646</span></button>'),
      t.insertBefore(e, t.firstChild),
      e.querySelector(".m-sheet-x").addEventListener("click", function (l) {
        (l.preventDefault(), l.stopPropagation(), z());
      }));
    var s = 0,
      o = 0,
      r = !1,
      n = 0;
    function i() {
      ((n = 0), (t.style.transform = o > 0 ? "translateY(" + o + "px)" : ""));
    }
    (e.addEventListener(
      "touchstart",
      function (l) {
        l.touches.length !== 1 ||
          (l.target.closest && l.target.closest(".m-sheet-x")) ||
          ((r = !0),
          (s = l.touches[0].clientY),
          (o = 0),
          (t.style.transition = "none"));
      },
      { passive: !0 },
    ),
      e.addEventListener(
        "touchmove",
        function (l) {
          r &&
            ((o = Math.max(0, l.touches[0].clientY - s)),
            l.cancelable && l.preventDefault(),
            n || (n = requestAnimationFrame(i)));
        },
        { passive: !1 },
      ));
    function a() {
      r &&
        ((r = !1),
        n && (cancelAnimationFrame(n), (n = 0)),
        (t.style.transition = "transform .18s ease"),
        o > 70
          ? ((t.style.transform = "translateY(100%)"),
            setTimeout(function () {
              ((t.style.transition = ""), (t.style.transform = ""), z());
            }, 150))
          : ((t.style.transform = ""),
            setTimeout(function () {
              t.style.transition = "";
            }, 200)),
        (o = 0));
    }
    (e.addEventListener("touchend", a, { passive: !0 }),
      e.addEventListener("touchcancel", a, { passive: !0 }));
  }
  var q = {
    pospanj:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
    combo:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14"/><path d="M14 4l4 4-4 4"/><path d="M20 16H6"/><path d="M10 12l-4 4 4 4"/></svg>',
    jamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l6-6 4 4 6-8"/><path d="M15 7h5v5"/></svg>',
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9.5 2.5h5"/></svg>',
  };
  function O(t) {
    if (
      (Array.prototype.forEach.call(t.children, function (s) {
        if (
          !(!s.classList || !s.classList.contains("tsext-tab")) &&
          !s.querySelector(".m-ico")
        ) {
          var o = s.getAttribute("data-s") || "",
            r = (s.textContent || "").trim(),
            n = document.createElement("span");
          ((n.className = "m-ico"),
            n.setAttribute("aria-hidden", "true"),
            (n.innerHTML = q[o] || q.pospanj));
          var i = document.createElement("span");
          ((i.className = "m-lbl"),
            (i.textContent = r),
            (s.textContent = ""),
            s.appendChild(n),
            s.appendChild(i));
        }
      }),
      !t._mIcoObs && window.MutationObserver)
    ) {
      t._mIcoObs = !0;
      var e = null;
      new MutationObserver(function () {
        (clearTimeout(e),
          (e = setTimeout(function () {
            f() &&
              (O(t),
              Array.prototype.forEach.call(t.children, function (s) {
                s.setAttribute(
                  "aria-selected",
                  s.classList.contains("active") ? "true" : "false",
                );
              }));
          }, 30)));
      }).observe(t, {
        childList: !0,
        subtree: !0,
        attributes: !0,
        attributeFilter: ["class"],
      });
    }
  }
  function d() {
    if (f()) {
      var t = document.getElementById("tsext-tabs"),
        e = w(),
        s = e ? 44 : 58;
      try {
        document.documentElement.style.setProperty("--m-nav-h", s + "px");
      } catch {}
      t &&
        (O(t),
        [
          "position",
          "left",
          "right",
          "bottom",
          "top",
          "z-index",
          "display",
          "flex-direction",
          "width",
          "height",
          "min-height",
          "max-height",
          "padding",
          "margin",
          "gap",
          "box-sizing",
          "border-radius",
        ].forEach(function (p) {
          t.style.removeProperty(p);
        }),
        t.style.setProperty("z-index", "2147483000", "important"),
        Array.prototype.forEach.call(t.children, function (p) {
          ([
            "flex",
            "min-width",
            "width",
            "min-height",
            "height",
            "margin",
            "padding",
            "display",
            "flex-direction",
            "align-items",
            "justify-content",
            "gap",
            "font-size",
            "line-height",
            "box-shadow",
          ].forEach(function (h) {
            p.style.removeProperty(h);
          }),
            p.hasAttribute("role") || p.setAttribute("role", "tab"),
            p.setAttribute(
              "aria-selected",
              p.classList.contains("active") ? "true" : "false",
            ));
        }));
      var o = y();
      o &&
        o.style.setProperty(
          "padding-bottom",
          "calc(" + s + "px + env(safe-area-inset-bottom, 0px))",
          "important",
        );
      var r = document.getElementById("tsext-status");
      if (r) {
        var n =
          !!(
            document.getElementById("tsext-host") &&
            document.getElementById("tsext-host").classList.contains("m-dense")
          ) || !!document.querySelector("#tsext-list.tsext-compact");
        (r.style.setProperty("position", "fixed", "important"),
          r.style.setProperty("left", "0", "important"),
          r.style.setProperty("right", "0", "important"),
          r.style.setProperty(
            "bottom",
            "calc(" + s + "px + env(safe-area-inset-bottom, 0px))",
            "important",
          ),
          r.style.setProperty("top", "auto", "important"),
          r.style.setProperty("z-index", "2147482990", "important"),
          r.style.setProperty("height", n ? "16px" : "18px", "important"),
          r.style.setProperty("min-height", n ? "16px" : "18px", "important"),
          r.style.setProperty("max-height", n ? "16px" : "18px", "important"),
          r.style.setProperty("display", "flex", "important"),
          r.style.setProperty("align-items", "center", "important"),
          r.style.setProperty("visibility", "visible", "important"),
          r.style.setProperty("opacity", "1", "important"),
          r.style.setProperty("overflow", "hidden", "important"),
          r.style.setProperty("white-space", "nowrap", "important"),
          r.style.setProperty("font-size", n ? "9.5px" : "10.5px", "important"),
          r.style.setProperty("padding", "0 10px", "important"),
          r.style.setProperty("margin", "0", "important"),
          r.style.setProperty("border", "none", "important"),
          r.style.setProperty("border-top", "none", "important"),
          r.style.setProperty("border-radius", "0", "important"),
          r.style.setProperty("box-shadow", "none", "important"),
          r.style.setProperty("background", "transparent", "important"),
          r.style.setProperty("background-image", "none", "important"),
          r.style.setProperty("backdrop-filter", "none", "important"),
          r.style.setProperty("box-sizing", "border-box", "important"),
          r.style.setProperty("pointer-events", "none", "important"));
      }
      var i = document.getElementById("tsext-list-body");
      i && i.style.setProperty("padding-bottom", "4px", "important");
      var a = document.getElementById("tsext-head");
      a &&
        (a.style.setProperty("height", "0", "important"),
        a.style.setProperty("min-height", "0", "important"),
        a.style.setProperty("max-height", "0", "important"),
        a.style.setProperty("overflow", "visible", "important"));
      var l = o && o.classList.contains("m-settings-open");
      (document
        .querySelectorAll("#tsext-head .tsext-strategy-panel")
        .forEach(function (p) {
          ([
            "position",
            "left",
            "right",
            "top",
            "bottom",
            "inset",
            "max-height",
            "height",
            "z-index",
            "overflow-y",
            "background",
            "border-radius",
            "padding",
          ].forEach(function (h) {
            p.style.removeProperty(h);
          }),
            l && p.classList.contains("active")
              ? p.style.setProperty("display", "block", "important")
              : p.style.setProperty("display", "none", "important"),
            Y(p));
        }),
        N());
      try {
        document.documentElement.classList.toggle("m-sheet-open", !!l);
        var u = document.getElementById("m-settings-btn");
        if ((u && u.setAttribute("aria-expanded", l ? "true" : "false"), l)) {
          var c = document.querySelector(
              "#tsext-tabs .tsext-tab.active .m-lbl, #tsext-tabs .tsext-tab.active",
            ),
            I = document.querySelector(
              "#tsext-head .tsext-strategy-panel.active .m-sheet-title-sub",
            );
          I && c && (I.textContent = (c.textContent || "").trim());
        }
      } catch {}
      if (!document.getElementById("tsext-mobile-final")) {
        var E = document.querySelector('link[href*="mobile.css"]');
        E &&
          E.href &&
          fetch(E.href)
            .then(function (p) {
              return p.text();
            })
            .then(function (p) {
              if (!document.getElementById("tsext-mobile-final")) {
                var h = document.createElement("style");
                ((h.id = "tsext-mobile-final"),
                  (h.textContent = p),
                  document.documentElement.appendChild(h));
              }
            })
            .catch(function () {});
      }
    }
  }
  function D() {
    var t = y(),
      e = document.getElementById("pr-top-right");
    if (!t || !e) return !1;
    if (!document.getElementById("m-filters-btn")) {
      var s = document.createElement("button");
      ((s.id = "m-filters-btn"),
        (s.type = "button"),
        (s.title =
          "\u0641\u06CC\u0644\u062A\u0631 \u0648 \u06A9\u0644\u0627\u0633"),
        (s.textContent = "\u2630"),
        s.setAttribute(
          "aria-label",
          "\u0641\u06CC\u0644\u062A\u0631 \u0648 \u06A9\u0644\u0627\u0633",
        ),
        s.addEventListener("click", function () {
          var n = t.classList.toggle("m-filters-open");
          (n && t.classList.remove("m-settings-open"), d());
        }),
        e.insertBefore(s, e.firstChild));
    }
    if (!document.getElementById("m-settings-btn")) {
      var o = document.createElement("button");
      ((o.id = "m-settings-btn"),
        (o.type = "button"),
        (o.title =
          "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u062D\u0627\u0633\u0628\u0647"),
        (o.textContent = "\u2699"),
        o.setAttribute(
          "aria-label",
          "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u062D\u0627\u0633\u0628\u0647",
        ),
        o.addEventListener("click", function () {
          var n = t.classList.toggle("m-settings-open");
          (n && t.classList.remove("m-filters-open"),
            f() && x(n || t.classList.contains("tsext-with-ob")),
            d());
        }),
        e.insertBefore(o, e.firstChild));
    }
    (H(), F(), j());
    var r = document.getElementById("tsext-tabs");
    return (
      r &&
        !r._mBound &&
        ((r._mBound = !0),
        r.addEventListener("click", function () {
          (t.classList.remove("m-settings-open"),
            t.classList.remove("m-filters-open"),
            f() && x(t.classList.contains("tsext-with-ob")),
            d());
        })),
      !!(
        document.getElementById("m-settings-btn") &&
        document.getElementById("m-filters-btn")
      )
    );
  }
  var v = !1,
    P = !1;
  function V() {
    var t = y();
    t &&
      (new MutationObserver(function () {
        if (f()) {
          d();
          var e = t.classList.contains("tsext-with-ob"),
            s = t.classList.contains("m-settings-open");
          if (e && !v) {
            v = !0;
            try {
              history.pushState({ tsextOb: 1 }, "");
            } catch {}
          } else if (!e && v) {
            v = !1;
            try {
              history.state && history.state.tsextOb && history.back();
            } catch {}
          }
          if (s && !P) {
            P = !0;
            try {
              history.pushState({ tsextSettings: 1 }, "");
            } catch {}
          } else if (!s && P) {
            P = !1;
            try {
              history.state && history.state.tsextSettings && history.back();
            } catch {}
          }
          x(e || s);
        }
      }).observe(t, { attributes: !0, attributeFilter: ["class"] }),
      window.addEventListener("popstate", function () {
        if (f()) {
          var e = y();
          if (e) {
            if (P && e.classList.contains("m-settings-open")) {
              ((P = !1),
                e.classList.remove("m-settings-open"),
                x(e.classList.contains("tsext-with-ob")),
                d());
              return;
            }
            if (v && e.classList.contains("tsext-with-ob")) {
              v = !1;
              var s = document.getElementById("tsext-obpanel-close");
              (s && s.click(), x(!1));
            }
          }
        }
      }));
  }
  L.addEventListener &&
    L.addEventListener("change", function () {
      if (L.matches) (d(), B(w()));
      else {
        var t = y();
        (t &&
          (t.classList.remove("m-settings-open"),
          t.classList.remove("m-filters-open")),
          x(!1));
      }
    });
  var A = 0,
    _ = setInterval(function () {
      (A++,
        d(),
        M(),
        D() && y()
          ? (B(w()), A > 20 && (clearInterval(_), V(), d()))
          : A > 120 && clearInterval(_));
    }, 120),
    W = setInterval(function () {
      d();
    }, 200);
  setTimeout(function () {
    (clearInterval(W),
      setInterval(function () {
        d();
      }, 1500));
  }, 8e3);
})();
