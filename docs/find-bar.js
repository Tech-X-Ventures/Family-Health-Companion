/* Family Health find bars (29 Dec 2026).
   Live-filter bars for Medicines, Proof history, Appointments,
   Reports and Family members. The app re-renders #main on every
   action, so bars are re-inserted by a MutationObserver and each
   query is kept here so filtering survives re-renders and tab
   switches. Search text is pure English, as in the rest of the
   update; it filters whatever language the cards are showing. */
(function () {
  "use strict";
  if (window.__familyFindBars) return;
  window.__familyFindBars = true;

  var queries = {};
  var lastFocusId = null;
  var scheduled = false;

  var ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>';

  function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function currentView() {
    try { return typeof view !== "undefined" ? view : ""; } catch (e) { return ""; }
  }
  function slice(list) { return Array.prototype.slice.call(list); }

  function makeBar(cfg) {
    var wrap = document.createElement("div");
    wrap.className = "findbar-wrap";
    wrap.setAttribute("data-findbar", cfg.id);
    var bar = document.createElement("div");
    bar.className = "findbar";
    bar.innerHTML = ICON;
    var input = document.createElement("input");
    input.type = "search";
    input.placeholder = cfg.placeholder;
    input.setAttribute("aria-label", cfg.placeholder);
    input.autocomplete = "off";
    input.value = queries[cfg.id] || "";
    var clear = document.createElement("button");
    clear.type = "button";
    clear.className = "findbar-clear";
    clear.textContent = "Clear";
    clear.hidden = !input.value;
    var status = document.createElement("p");
    status.className = "findbar-status";
    status.setAttribute("aria-live", "polite");
    status.hidden = true;
    bar.appendChild(input);
    bar.appendChild(clear);
    wrap.appendChild(bar);
    wrap.appendChild(status);

    input.addEventListener("input", function () {
      queries[cfg.id] = input.value;
      clear.hidden = !input.value;
      applyBar(cfg, wrap);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && input.value) {
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
    clear.addEventListener("click", function () {
      input.value = "";
      queries[cfg.id] = "";
      clear.hidden = true;
      applyBar(cfg, wrap);
      input.focus();
    });
    return wrap;
  }

  function setStatus(wrap, text) {
    var status = wrap.querySelector(".findbar-status");
    if (!status) return;
    if (status.textContent !== text) status.textContent = text;
    status.hidden = !text;
  }

  function applyBar(cfg, wrap) {
    var q = norm(queries[cfg.id]);
    var items = cfg.items();
    var visible = 0;
    items.forEach(function (el) {
      var show = !q || norm(el.textContent).indexOf(q) !== -1;
      el.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (cfg.afterApply) cfg.afterApply(q);
    if (!q || !items.length) setStatus(wrap, "");
    else if (!visible) setStatus(wrap, "No matches for \u201C" + (queries[cfg.id] || "").trim() +
      "\u201D. Clear the search to see everything again.");
    else setStatus(wrap, visible + " of " + items.length + " shown");
  }

  var CONFIGS = [
    {
      id: "medicines",
      placeholder: "Search medicines",
      anchor: function (main) {
        if (currentView() !== "meds") return null;
        var grid = main.querySelector(":scope > .grid");
        return grid ? { before: grid } : null;
      },
      items: function () {
        if (currentView() !== "meds") return [];
        return slice(document.querySelectorAll("#main > .grid > .card.row-card"));
      }
    },
    {
      id: "proof",
      placeholder: "Search proof history",
      anchor: function (main) {
        if (currentView() !== "meds") return null;
        var sec = main.querySelector("section.block");
        if (!sec) return null;
        var note = sec.querySelector(".note-box");
        var h = sec.querySelector("h3");
        return { after: note || h };
      },
      items: function () {
        if (currentView() !== "meds") return [];
        var sec = document.querySelector("#main section.block");
        return sec ? slice(sec.querySelectorAll(".dose-card")) : [];
      },
      afterApply: function (q) {
        /* Hide a date heading when every proof card under it is hidden. */
        var sec = document.querySelector("#main section.block");
        if (!sec) return;
        var children = slice(sec.children);
        children.forEach(function (el, i) {
          if (!el.classList.contains("hist-date")) return;
          var anyVisible = false;
          for (var j = i + 1; j < children.length; j++) {
            if (children[j].classList.contains("hist-date")) break;
            if (children[j].classList.contains("dose-card") &&
                children[j].style.display !== "none") { anyVisible = true; break; }
          }
          el.style.display = (!q || anyVisible) ? "" : "none";
        });
      }
    },
    {
      id: "appointments",
      placeholder: "Search appointments",
      anchor: function (main) {
        if (currentView() !== "appts") return null;
        var sec = main.querySelector("section.block");
        return sec ? { before: sec } : null;
      },
      items: function () {
        if (currentView() !== "appts") return [];
        return slice(document.querySelectorAll("#main section.block .card.row-card"));
      },
      afterApply: function (q) {
        /* Hide the Upcoming/Past heading when its whole list is filtered out. */
        slice(document.querySelectorAll("#main section.block")).forEach(function (sec) {
          var cards = slice(sec.querySelectorAll(".card.row-card"));
          var anyVisible = cards.some(function (c) { return c.style.display !== "none"; });
          sec.style.display = (!q || anyVisible) ? "" : "none";
        });
      }
    },
    {
      id: "reports",
      placeholder: "Search reports",
      anchor: function (main) {
        if (currentView() !== "reports") return null;
        var grid = main.querySelector(":scope > .grid");
        return grid ? { before: grid } : null;
      },
      items: function () {
        if (currentView() !== "reports") return [];
        return slice(document.querySelectorAll("#main > .grid > .card.row-card"));
      }
    },
    {
      id: "members",
      placeholder: "Search family members",
      anchor: function (main) {
        if (currentView() !== "family") return null;
        var grid = main.querySelector(":scope > .grid.c2");
        return grid ? { before: grid } : null;
      },
      items: function () {
        if (currentView() !== "family") return [];
        return slice(document.querySelectorAll("#main > .grid.c2 > .card"));
      }
    }
  ];

  function ensure() {
    scheduled = false;
    var main = document.getElementById("main");
    if (!main) return;
    CONFIGS.forEach(function (cfg) {
      var existing = main.querySelector('[data-findbar="' + cfg.id + '"]');
      var anchor = cfg.anchor(main);
      if (!anchor || !cfg.items().length) {
        if (existing) existing.remove();
        return;
      }
      var wrap = existing;
      if (!wrap) {
        wrap = makeBar(cfg);
        if (anchor.before) anchor.before.parentNode.insertBefore(wrap, anchor.before);
        else anchor.after.parentNode.insertBefore(wrap, anchor.after.nextSibling);
      }
      applyBar(cfg, wrap);
    });
    if (lastFocusId && document.activeElement === document.body) {
      var input = main.querySelector('[data-findbar="' + lastFocusId + '"] input');
      if (input && queries[lastFocusId]) {
        input.focus();
        try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {}
      }
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    if (window.requestAnimationFrame) requestAnimationFrame(ensure);
    else setTimeout(ensure, 30);
  }

  document.addEventListener("focusin", function (e) {
    var wrap = e.target && e.target.closest ? e.target.closest("[data-findbar]") : null;
    lastFocusId = wrap ? wrap.getAttribute("data-findbar") : null;
  });

  function start() {
    var main = document.getElementById("main");
    if (!main) { setTimeout(start, 200); return; }
    new MutationObserver(function (muts) {
      var relevant = muts.some(function (m) {
        return !(m.target.closest && m.target.closest("[data-findbar]"));
      });
      if (relevant) schedule();
    }).observe(main, { childList: true, subtree: true });
    ensure();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else start();
})();
