// Subscription badge for Optionyar: shows the days left on the user's
// monthly subscription, with a small traffic-light dot next to it.
// It must be a separate file (not an inline script): the app's own
// index.html sets Content-Security-Policy script-src 'self', which refuses
// inline scripts, so an injected inline badge never runs.
//
// Placement matters: the app renders inside #tsext-host, a fixed,
// full-viewport div with z-index 2147483647 and an opaque background.
// Anything appended to document.body paints UNDER it and is invisible,
// so the pill must live INSIDE #tsext-host (falling back to body if the
// host does not exist yet).
//
// Design (user's words): bottom-left corner, just "اشتراک X روز", with a
// small green dot like a lamp beside it while the subscription still has
// time; yellow at 7 days or less; red when it is finished, reading
// "اشتراک ۰ روز". No background, medium size (13px text, 9px dot): easy
// to see, never in the way, never blocks taps (pointer-events:none).
//
// Revocation guard: the app runs from memory and fetches its data straight
// from TSETMC, so a logged-out / revoked / lapsed session keeps working in
// an already-open app until it is closed and reopened. The badge therefore
// re-validates the session against /api/me every minute (and whenever the
// tab becomes visible again) and sends the browser back to the login page
// the moment the server says the session is dead — that also refreshes
// the days left after a /renew. A network error is NOT treated as dead
// (the server restarts during deploys); only an answer from the server
// counts. The login page then shows the reason (kicked / lapsed).
(function () {
  var YELLOW_FROM_DAYS = 7;
  var RECHECK_MS = 60 * 1000;
  var lastData = null; // { daysLeft, lifetime } from the last /api/me answer
  function dotColor(daysLeft) {
    if (daysLeft <= 0) return "#e5484d"; // red: finished
    if (daysLeft <= YELLOW_FROM_DAYS) return "#f5a623"; // yellow: 7 days or less
    return "#2fbf71"; // green: time left
  }
  function pillText(d) {
    if (d && d.lifetime) return "اشتراک نامحدود";
    return "اشتراک " + Math.max(0, d ? d.daysLeft : 0).toLocaleString("fa-IR") + " روز";
  }
  function pillColor(d) {
    if (d && d.lifetime) return "#2fbf71"; // lifetime: always green
    return dotColor(d ? d.daysLeft : 0);
  }
  function host() {
    return document.getElementById("tsext-host") || document.body;
  }
  function makePill(d) {
    var b = document.createElement("div");
    b.id = "oy-sub-badge";
    var dot = document.createElement("span");
    var color = pillColor(d);
    dot.style.cssText = "display:inline-block;width:9px;height:9px;border-radius:50%;" +
      "background:" + color + ";box-shadow:0 0 5px " + color + ";" +
      "margin-inline-start:6px;vertical-align:middle";
    var text = document.createElement("span");
    text.textContent = pillText(d);
    b.appendChild(text);
    b.appendChild(dot);
    b.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:999999;" +
      "background:none;color:rgba(30,35,45,.82);" +
      "font:13px/1.5 Tahoma,sans-serif;pointer-events:none;" +
      "text-shadow:0 1px 2px rgba(255,255,255,.7)";
    return b;
  }
  // Anchor the pill to the app's own status bar (#tsext-status), not to
  // the viewport bottom: on desktop the status bar IS the bottom strip,
  // so the pill sits on it (as before); on a phone the bottom strip is
  // the tab navigation bar (opaque, ~36px of buttons) and a viewport-bottom
  // pill hides underneath it — the status bar sits just above the tabs,
  // so centering on it keeps the pill visible on both layouts.
  function positionPill(b) {
    var st = document.getElementById("tsext-status");
    if (st) {
      var r = st.getBoundingClientRect();
      if (r.height > 0 && r.width > 0) {
        var h = b.offsetHeight || 20;
        b.style.top = Math.max(0, Math.round(r.top + (r.height - h) / 2)) + "px";
        b.style.bottom = "auto";
        return;
      }
    }
    b.style.top = "auto";
    b.style.bottom = "10px";
  }
  function updatePill(d) {
    lastData = d;
    var h = host();
    if (!h) return;
    var b = document.getElementById("oy-sub-badge");
    if (!b) {
      b = makePill(d);
      h.appendChild(b);
    } else if (b.parentElement !== h) {
      h.appendChild(b); // move into the host when it appears
    }
    var spans = b.querySelectorAll("span");
    if (spans[0]) spans[0].textContent = pillText(d);
    var color = pillColor(d);
    if (spans[1]) {
      spans[1].style.background = color;
      spans[1].style.boxShadow = "0 0 5px " + color;
    }
    positionPill(b);
  }
  function checkSession() {
    try {
      fetch("/api/me", { credentials: "same-origin" })
        .then(function (r) {
          if (!r.ok) return "dead"; // 401: subscription lapsed
          // A dead session gets the 200 login page, not JSON.
          return r.json().then(function (d) {
            return (d && (d.lifetime === true || typeof d.daysLeft === "number")) ? d : "dead";
          }, function () { return "dead"; });
        })
        .then(function (result) {
          if (result === "dead") { window.location.href = "/"; return; }
          updatePill(result);
        })
        .catch(function () { /* network error: keep the app, retry next poll */ });
    } catch (e) {}
  }
  checkSession();
  setInterval(checkSession, RECHECK_MS);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) checkSession();
  });
  window.addEventListener("resize", function () {
    var b = document.getElementById("oy-sub-badge");
    if (b) positionPill(b);
  });
  if (window.MutationObserver && document.body) {
    new MutationObserver(function () {
      var b = document.getElementById("oy-sub-badge");
      if (lastData !== null && (!b || b.parentElement !== host())) updatePill(lastData);
      else if (b) positionPill(b); // the app's own re-render can move the status bar
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
