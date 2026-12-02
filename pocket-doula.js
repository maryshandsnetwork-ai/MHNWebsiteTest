function initPageContent(){
  if (window.__pdReady) return;
  window.__pdReady = true;
  var TOTAL = 50;
  var index = 1;
  var flipped = false;
  var opener = null;
  var ignoreClick = false;
  var grid = document.getElementById("pdGrid");
  var viewer = document.getElementById("pdViewer");
  var count = document.getElementById("pdvCount");
  var flipBtn = document.getElementById("pdvFlip");
  var front = document.getElementById("pdvFront");
  var back = document.getElementById("pdvBack");
  var modeGrid = document.getElementById("pdModeGrid");
  var modeViewer = document.getElementById("pdModeViewer");
  var closeBtn = document.getElementById("pdvClose");
  var prevBtn = document.getElementById("pdvPrev");
  var nextBtn = document.getElementById("pdvNext");
  if (!grid || !viewer || !flipBtn) return;

  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function frontSrc(n){ return "./assets/photos/deck/card-" + pad(n) + "-front.jpg"; }
  function backSrc(n){ return "./assets/photos/deck/card-" + pad(n) + "-back.jpg"; }

  function paint(){
    front.src = frontSrc(index);
    back.src = backSrc(index);
    front.alt = "";
    back.alt = "";
    count.textContent = index + " of " + TOTAL;
    viewer.classList.toggle("is-flipped", flipped);
    flipBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
    flipBtn.setAttribute("aria-label", "Flip card " + index + ", showing the " + (flipped ? "back" : "front"));
  }

  function setMode(which){
    modeGrid.setAttribute("aria-pressed", which === "grid" ? "true" : "false");
    modeViewer.setAttribute("aria-pressed", which === "viewer" ? "true" : "false");
  }

  function openViewer(n, from){
    opener = from || document.activeElement;
    index = n;
    flipped = false;
    viewer.hidden = false;
    document.body.style.overflow = "hidden";
    setMode("viewer");
    paint();
    closeBtn.focus();
  }

  function closeViewer(){
    viewer.hidden = true;
    document.body.style.overflow = "";
    setMode("grid");
    if (opener && opener.focus) opener.focus();
  }

  function go(delta){
    index += delta;
    if (index < 1) index = TOTAL;
    if (index > TOTAL) index = 1;
    flipped = false;
    paint();
  }

  for (var n = 1; n <= TOTAL; n++){
    (function(num){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pd-grid-card";
      btn.setAttribute("aria-label", "Open card " + num);
      var img = document.createElement("img");
      img.src = frontSrc(num);
      img.alt = "";
      btn.appendChild(img);
      btn.addEventListener("click", function(){ openViewer(num, btn); });
      grid.appendChild(btn);
    })(n);
  }

  modeGrid.addEventListener("click", function(){
    if (!viewer.hidden) closeViewer();
    else setMode("grid");
  });
  modeViewer.addEventListener("click", function(){ openViewer(1, modeViewer); });
  closeBtn.addEventListener("click", closeViewer);
  prevBtn.addEventListener("click", function(){ go(-1); });
  nextBtn.addEventListener("click", function(){ go(1); });
  flipBtn.addEventListener("click", function(){
    if (ignoreClick){ ignoreClick = false; return; }
    flipped = !flipped;
    paint();
  });

  var startX = 0, startY = 0, moved = false;
  flipBtn.addEventListener("touchstart", function(e){
    var t = e.touches[0];
    startX = t.clientX; startY = t.clientY; moved = false;
  }, {passive:true});
  flipBtn.addEventListener("touchend", function(e){
    var t = e.changedTouches[0];
    var dx = t.clientX - startX, dy = t.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
      moved = true;
      ignoreClick = true;
      go(dx < 0 ? 1 : -1);
    }
  });

  document.addEventListener("keydown", function(e){
    if (viewer.hidden) return;
    var buttons = viewer.querySelectorAll("button");
    var first = buttons[0], last = buttons[buttons.length - 1];
    if (e.key === "Escape"){ e.preventDefault(); closeViewer(); return; }
    if (e.key === "ArrowLeft"){ e.preventDefault(); go(-1); return; }
    if (e.key === "ArrowRight"){ e.preventDefault(); go(1); return; }
    if (e.key === "Tab" && buttons.length){
      if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });
}
