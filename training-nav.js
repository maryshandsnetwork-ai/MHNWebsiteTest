/* Training and class-details pages: collapsible sections, jump bar, expand all.
   Without JavaScript every section stays open (the head script adds html.tn-js). */
(function () {
  var accs = [].slice.call(document.querySelectorAll('.tn-acc'));
  var chips = [].slice.call(document.querySelectorAll('.tn-jump-list a'));
  var allBtn = document.querySelector('.tn-all');

  function accFor(el, id) {
    if (!el) return null;
    var a = el.classList && el.classList.contains('tn-acc') ? el : el.closest('.tn-acc');
    if (!a && id) a = el.querySelector('[data-anchor="' + id + '"]');
    return a;
  }
  function setOpen(acc, open) {
    acc.classList.toggle('is-open', open);
    var b = acc.querySelector('.tn-acc-btn');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function syncAll() {
    if (!allBtn) return;
    var every = accs.every(function (a) { return a.classList.contains('is-open'); });
    allBtn.textContent = every ? allBtn.getAttribute('data-collapse') : allBtn.getAttribute('data-expand');
    allBtn.setAttribute('data-state', every ? 'open' : 'closed');
  }

  document.querySelectorAll('.tn-acc-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var acc = accFor(b);
      setOpen(acc, !acc.classList.contains('is-open'));
      syncAll();
    });
  });

  if (allBtn) {
    allBtn.addEventListener('click', function () {
      var open = allBtn.getAttribute('data-state') !== 'open';
      accs.forEach(function (a) { setOpen(a, open); });
      syncAll();
    });
  }

  function openForHash() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var t = document.getElementById(id);
    var acc = accFor(t, id);
    if (acc && !acc.classList.contains('is-open')) {
      setOpen(acc, true);
      syncAll();
      if (t.scrollIntoView) t.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openForHash);
  chips.forEach(function (a) {
    a.addEventListener('click', function () {
      var cid = (a.getAttribute('href') || '').slice(1);
      var t = document.getElementById(cid);
      var acc = accFor(t, cid);
      if (acc && !acc.classList.contains('is-open')) { setOpen(acc, true); syncAll(); }
    });
  });

  /* Highlight the chip for the section currently in view */
  var targets = chips.map(function (a) { return document.getElementById((a.getAttribute('href') || '').slice(1)); });
  var ticking = false;
  function spy() {
    ticking = false;
    var line = (document.querySelector('.tn-jump') ? document.querySelector('.tn-jump').getBoundingClientRect().bottom : 120) + 24;
    var cur = -1;
    targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) cur = i; });
    chips.forEach(function (a, i) {
      if (i === cur) {
        if (a.getAttribute('aria-current') !== 'true') {
          a.setAttribute('aria-current', 'true');
          var list = a.parentNode.parentNode;
          if (list.scrollWidth > list.clientWidth) list.scrollLeft = a.offsetLeft - (list.clientWidth - a.offsetWidth) / 2;
        }
      } else if (a.hasAttribute('aria-current')) { a.removeAttribute('aria-current'); }
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });

  syncAll();
  openForHash();
  spy();
})();
