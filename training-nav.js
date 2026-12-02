/* Training class-details pages: ARIA folder tabs, Prev/Next, overflow hint.
   Without JavaScript every panel stays visible (the head script adds html.tn-js). */
(function () {
  var root = document.querySelector(".tn-tabs");
  if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]'));
  if (!tabs.length || !panels.length) return;

  var list = root.querySelector(".tn-tablist");
  var wrap = root.querySelector(".tn-tablist-wrap");
  var scroll = root.querySelector(".tn-tablist-scroll");
  if (list && !wrap) {
    wrap = document.createElement("div");
    wrap.className = "tn-tablist-wrap";
    scroll = document.createElement("div");
    scroll.className = "tn-tablist-scroll";
    list.parentNode.insertBefore(wrap, list);
    wrap.appendChild(scroll);
    scroll.appendChild(list);
  }

  var prevWord = root.getAttribute("data-prev") || "Previous";
  var nextWord = root.getAttribute("data-next") || "Next";
  var moreLeft = root.getAttribute("data-more-left") || "More tabs";
  var moreRight = root.getAttribute("data-more-right") || "More tabs";

  function makeShift(cls, label, dir) {
    var b = wrap.querySelector("." + cls);
    if (!b) {
      b = document.createElement("button");
      b.type = "button";
      b.className = "tn-tab-shift " + cls;
      wrap.appendChild(b);
    }
    b.setAttribute("aria-label", label);
    b.addEventListener("click", function () {
      if (!scroll) return;
      scroll.scrollBy({ left: dir * Math.max(160, scroll.clientWidth * 0.6), behavior: "smooth" });
    });
    return b;
  }
  if (wrap && scroll) {
    makeShift("tn-tab-shift--prev", moreLeft, -1);
    makeShift("tn-tab-shift--next", moreRight, 1);
  }

  function syncOverflow() {
    if (!wrap || !scroll) return;
    var max = scroll.scrollWidth - scroll.clientWidth;
    var overflowing = max > 2;
    wrap.classList.toggle("is-overflowing", overflowing);
    wrap.classList.toggle("has-start", overflowing && scroll.scrollLeft > 2);
    wrap.classList.toggle("has-end", overflowing && scroll.scrollLeft < max - 2);
  }
  if (scroll) {
    scroll.addEventListener("scroll", syncOverflow, { passive: true });
    window.addEventListener("resize", syncOverflow);
  }

  var alias = Object.create(null);
  panels.forEach(function (p) {
    alias[p.id] = p;
    (p.getAttribute("data-aliases") || "").split(/\s+/).forEach(function (a) {
      if (a) alias[a] = p;
    });
  });

  function panelForId(id) {
    if (!id) return null;
    if (alias[id]) return alias[id];
    var el = document.getElementById(id);
    return el ? el.closest('[role="tabpanel"]') : null;
  }

  function selectTab(tab, opts) {
    opts = opts || {};
    var panel = document.getElementById(tab.getAttribute("aria-controls"));
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute("aria-controls"));
      if (!p) return;
      if (on) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
    if (tab.scrollIntoView && scroll && scroll.scrollWidth > scroll.clientWidth) {
      tab.scrollIntoView({ inline: "center", block: "nearest" });
    }
    if (opts.focus) tab.focus();
    if (opts.hash && history.replaceState) {
      var h = tab.getAttribute("data-hash");
      if (h) history.replaceState(null, "", "#" + h);
    }
    function go(el) {
      if (el && el.scrollIntoView) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { el.scrollIntoView(); });
        });
      }
    }
    if (opts.scrollEl) go(opts.scrollEl);
    else if (opts.scrollPanel) go(panel);
    syncOverflow();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      selectTab(t, { hash: true, scrollPanel: true });
    });
    t.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      selectTab(next, { focus: true, hash: true, scrollPanel: true });
    });
  });

  panels.forEach(function (p, i) {
    var nav = p.querySelector(".tn-flip");
    if (!nav) {
      nav = document.createElement("div");
      nav.className = "tn-flip";
      p.appendChild(nav);
    }
    nav.innerHTML = "";
    if (i > 0) {
      var prev = document.createElement("button");
      prev.type = "button";
      prev.className = "tn-flip-btn tn-flip-prev";
      prev.textContent = prevWord + ": " + tabs[i - 1].textContent.trim();
      prev.addEventListener("click", function () {
        selectTab(tabs[i - 1], { hash: true, scrollPanel: true });
      });
      nav.appendChild(prev);
    }
    if (i < tabs.length - 1) {
      var nxt = document.createElement("button");
      nxt.type = "button";
      nxt.className = "tn-flip-btn tn-flip-next";
      nxt.textContent = nextWord + ": " + tabs[i + 1].textContent.trim();
      nxt.addEventListener("click", function () {
        selectTab(tabs[i + 1], { hash: true, scrollPanel: true });
      });
      nav.appendChild(nxt);
    }
  });

  function openFromHash() {
    var id = decodeURIComponent((location.hash || "").slice(1));
    if (!id) return false;
    var panel = panelForId(id);
    if (!panel) return false;
    var tab = document.getElementById(panel.getAttribute("aria-labelledby"));
    if (!tab) return false;
    var target = document.getElementById(id) || panel;
    selectTab(tab, { scrollEl: target });
    return true;
  }

  window.addEventListener("hashchange", openFromHash);

  if (!openFromHash()) {
    var selected = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    selectTab(selected);
  }
  syncOverflow();
})();
