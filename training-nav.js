/* Training class-details pages: ARIA tabs.
   Without JavaScript every panel stays visible (the head script adds html.tn-js). */
(function () {
  var root = document.querySelector(".tn-tabs");
  if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(root.querySelectorAll('[role="tabpanel"]'));
  if (!tabs.length || !panels.length) return;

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
    if (tab.scrollIntoView && tab.parentNode && tab.parentNode.scrollWidth > tab.parentNode.clientWidth) {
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

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var hash = href.indexOf("#") >= 0 ? href.slice(href.indexOf("#") + 1) : "";
    try { hash = decodeURIComponent(hash); } catch (err) {}
    if (!hash || !panelForId(hash)) return;
    if (href.indexOf("http") === 0 && href.split("#")[0] !== location.href.split("#")[0]) return;
    /* Let the hash update, then open the matching tab and scroll. */
  });

  window.addEventListener("hashchange", openFromHash);

  if (!openFromHash()) {
    var selected = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    selectTab(selected);
  }
})();
