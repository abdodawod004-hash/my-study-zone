/* ==========================================================================
   PDF annotations: vector strokes on a canvas layer above the page.
   Strokes are stored per file and page in IndexedDB as normalised points
   (0..1 of the page box), so they survive reloads, zoom and rotation.
   ========================================================================== */
(function () {
  "use strict";
  var Z = window.SZ, V = window.SZView;
  var $ = Z.$, $$ = Z.$$, esc = Z.esc, L = Z.L;

  var TOOLS = ["pen", "hl", "ruler", "erase", "laser"];
  var LASER_MS = 1000;
  var COLORS = ["#e23b3b", "#1f5fbf", "#1e8a4c", "#d9791a", "#7442b8", "#16201d"];
  var WIDTHS = [2, 4, 8];

  var A = {
    fileId: null,
    page: 0,
    strokes: [],
    redo: [],
    tool: "pen",
    color: COLORS[0],
    width: 4,
    stroke: null,
    laser: [],
    laserOn: false,
    laserRaf: 0,
    pointers: new Map(),
    pinch: null,
    saveTimer: null,
    loaded: false
  };

  /* ------------------------------------------------------------- storage */

  function db() { return Z.annDB(); }

  function annLoad(fileId, page) {
    A.fileId = fileId;
    A.page = page;
    A.strokes = [];
    A.redo = [];
    A.loaded = false;
    return db().then(function (d) {
      return new Promise(function (resolve) {
        var tx = d.transaction("ann", "readonly");
        var req = tx.objectStore("ann").get(fileId + ":" + page);
        req.onsuccess = function () {
          var rec = req.result;
          A.strokes = (rec && Array.isArray(rec.strokes)) ? rec.strokes : [];
          A.loaded = true;
          resolve(A.strokes);
        };
        req.onerror = function () { A.loaded = true; resolve([]); };
      });
    }).catch(function () { A.loaded = true; });
  }

  function annSave() {
    if (!A.fileId || !A.loaded) return;
    var key = A.fileId + ":" + A.page;
    var payload = { fileId: A.fileId, page: A.page, strokes: A.strokes, updatedAt: Date.now() };
    if (A.saveTimer) clearTimeout(A.saveTimer);
    A.saveTimer = setTimeout(function () {
      db().then(function (d) {
        var tx = d.transaction("ann", "readwrite");
        if (payload.strokes.length) tx.objectStore("ann").put(payload, key);
        else tx.objectStore("ann").delete(key);
      }).catch(function () {});
    }, 250);
  }

  /* ------------------------------------------------------------- painting */

  function overlay() { return document.getElementById("annc"); }
  function pageCanvas() { return document.getElementById("pdfc"); }

  function annResize() {
    var cv = overlay(), base = pageCanvas();
    if (!cv || !base) return;
    var w = parseFloat(base.style.width) || base.width;
    var h = parseFloat(base.style.height) || base.height;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.style.width = w + "px";
    cv.style.height = h + "px";
    cv.width = Math.max(1, Math.round(w * dpr));
    cv.height = Math.max(1, Math.round(h * dpr));
    annDraw();
  }

  function strokePath(ctx, s, w, h) {
    var pts = s.pts || [];
    if (!pts.length) return;
    ctx.beginPath();
    if (s.tool === "ruler" && pts.length > 1) {
      ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
      ctx.lineTo(pts[pts.length - 1][0] * w, pts[pts.length - 1][1] * h);
      return;
    }
    ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
    for (var i = 1; i < pts.length; i++) {
      var mid = [(pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2];
      ctx.quadraticCurveTo(pts[i - 1][0] * w, pts[i - 1][1] * h, mid[0] * w, mid[1] * h);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last[0] * w, last[1] * h);
  }

  function annDraw(live) {
    var cv = overlay();
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var dpr = cv.width / (parseFloat(cv.style.width) || cv.width);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = cv.width / dpr, h = cv.height / dpr;
    var list = A.strokes.concat(live && A.stroke ? [A.stroke] : []);

    list.forEach(function (s) {
      ctx.save();
      if (s.tool === "hl") {
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = Math.max(12, s.w * 4);
        ctx.lineCap = "butt";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.lineWidth = s.w;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
      ctx.strokeStyle = s.color || "#e23b3b";
      strokePath(ctx, s, w, h);
      ctx.stroke();
      ctx.restore();
    });
  }

  /* --------------------------------------------------------------- laser */

  /* a laser mark is drawn on the overlay and thrown away: it never enters
     A.strokes, never touches the undo stack and is never saved */
  function laserPaint() {
    annDraw(true);
    var cv = overlay();
    if (!cv || !A.laser.length) return;
    var ctx = cv.getContext("2d");
    var dpr = cv.width / (parseFloat(cv.style.width) || cv.width);
    var w = cv.width / dpr, h = cv.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var now = Date.now();
    for (var i = 0; i < A.laser.length; i++) {
      var p = A.laser[i];
      var k = 1 - (now - p.t) / LASER_MS;
      if (k <= 0) continue;
      ctx.globalAlpha = 0.15 + 0.55 * k;
      ctx.fillStyle = "#e23b3b";
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, 5 + 9 * k, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function laserFrame() {
    var now = Date.now();
    A.laser = A.laser.filter(function (p) { return now - p.t < LASER_MS; });
    laserPaint();
    if (A.laserOn || A.laser.length) {
      A.laserRaf = requestAnimationFrame(laserFrame);
    } else {
      A.laserRaf = 0;
      annDraw();
    }
  }

  function laserAdd(pt) {
    var last = A.laser[A.laser.length - 1];
    if (last) {
      var d = Math.abs(pt[0] - last.x) + Math.abs(pt[1] - last.y);
      if (d < 0.0015) return;
    }
    A.laser.push({ x: pt[0], y: pt[1], t: Date.now() });
    if (!A.laserRaf) A.laserRaf = requestAnimationFrame(laserFrame);
  }

  function laserStop() {
    A.laserOn = false;
    if (!A.laserRaf) A.laserRaf = requestAnimationFrame(laserFrame);
  }

  /* ------------------------------------------------------------ geometry */

  function norm(e) {
    var cv = overlay();
    var r = cv.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    ];
  }

  function distToSegment(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1];
    var wx = p[0] - a[0], wy = p[1] - a[1];
    var len = vx * vx + vy * vy;
    var t = len ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len)) : 0;
    var dx = p[0] - (a[0] + t * vx), dy = p[1] - (a[1] + t * vy);
    return Math.sqrt(dx * dx + dy * dy);
  }

  function eraseAt(pt) {
    var tol = 0.03;
    for (var i = A.strokes.length - 1; i >= 0; i--) {
      var s = A.strokes[i], pts = s.pts || [];
      for (var j = 1; j < pts.length; j++) {
        if (distToSegment(pt, pts[j - 1], pts[j]) < tol) {
          A.redo = [];
          A.strokes.splice(i, 1);
          annSave();
          annDraw();
          return;
        }
      }
      if (pts.length === 1 && distToSegment(pt, pts[0], pts[0]) < tol) {
        A.redo = [];
        A.strokes.splice(i, 1);
        annSave();
        annDraw();
        return;
      }
    }
  }

  /* -------------------------------------------------------------- pointer */

  function beginStroke(pt) {
    A.stroke = {
      tool: A.tool === "ruler" ? "ruler" : A.tool === "hl" ? "hl" : "pen",
      color: A.tool === "hl" ? (A.color === "#16201d" ? "#f0c419" : A.color) : A.color,
      w: A.width,
      pts: [pt]
    };
    A.redo = [];
  }

  function endStroke() {
    if (!A.stroke) return;
    if (A.stroke.pts.length > 1 || A.stroke.tool === "ruler") {
      A.strokes.push(A.stroke);
      annSave();
    }
    A.stroke = null;
    annDraw();
  }

  function annMount() {
    var cv = overlay();
    if (!cv || cv.getAttribute("data-wired")) return;
    cv.setAttribute("data-wired", "1");

    cv.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      A.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (A.pointers.size === 1) {
        cv.setPointerCapture(e.pointerId);
        if (A.tool === "erase") { eraseAt(norm(e)); return; }
        if (A.tool === "laser") { A.laserOn = true; laserAdd(norm(e)); return; }
        beginStroke(norm(e));
        annDraw(true);
      } else if (A.pointers.size === 2) {
        if (A.tool === "laser") { A.laserOn = false; A.laser = []; }
        /* a second finger means pan or pinch, never ink */
        A.stroke = null;
        A.pinch = pinchState();
        annDraw();
      }
      e.preventDefault();
    });

    cv.addEventListener("pointermove", function (e) {
      if (!A.pointers.has(e.pointerId)) return;
      A.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (A.pointers.size >= 2) {
        if (A.pinch) applyPinch();
        e.preventDefault();
        return;
      }
      if (A.tool === "erase") { eraseAt(norm(e)); e.preventDefault(); return; }
      if (A.tool === "laser") { if (A.laserOn) laserAdd(norm(e)); e.preventDefault(); return; }
      if (!A.stroke) return;
      var pt = norm(e);
      var last = A.stroke.pts[A.stroke.pts.length - 1];
      if (Math.abs(pt[0] - last[0]) + Math.abs(pt[1] - last[1]) < 0.002) return;
      if (A.stroke.tool === "ruler") A.stroke.pts = [A.stroke.pts[0], pt];
      else A.stroke.pts.push(pt);
      annDraw(true);
      e.preventDefault();
    });

    function up(e) {
      A.pointers.delete(e.pointerId);
      if (A.pointers.size < 2) A.pinch = null;
      if (A.pointers.size === 0) {
        if (A.tool === "laser") laserStop();
        else endStroke();
      }
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", function (e) {
      A.pointers.delete(e.pointerId);
      A.pinch = null;
      if (A.pointers.size === 0 && A.stroke) { A.stroke = null; annDraw(); }
      if (A.pointers.size === 0 && A.tool === "laser") laserStop();
    });
  }

  function pinchState() {
    var pts = Array.from(A.pointers.values());
    if (pts.length < 2) return null;
    var wrap = document.getElementById("pdfw");
    return {
      d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      cx: (pts[0].x + pts[1].x) / 2,
      cy: (pts[0].y + pts[1].y) / 2,
      sl: wrap ? wrap.scrollLeft : 0,
      st: wrap ? wrap.scrollTop : 0,
      zoom: V.PD ? V.PD.z : 1
    };
  }

  function applyPinch() {
    var pts = Array.from(A.pointers.values());
    if (pts.length < 2 || !A.pinch) return;
    var wrap = document.getElementById("pdfw");
    if (!wrap) return;
    var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    var cx = (pts[0].x + pts[1].x) / 2;
    var cy = (pts[0].y + pts[1].y) / 2;

    /* one finger moving = pan, both fingers spreading = zoom */
    wrap.scrollLeft = A.pinch.sl - (cx - A.pinch.cx);
    wrap.scrollTop = A.pinch.st - (cy - A.pinch.cy);

    if (A.pinch.d > 0 && V.PD && V.PD.doc) {
      var ratio = d / A.pinch.d;
      var z = Math.max(0.5, Math.min(4, A.pinch.zoom * ratio));
      if (Math.abs(z - V.PD.z) > 0.02) {
        V.PD.z = z;
        V.draw();
        annResize();
      }
    }
  }

  /* -------------------------------------------------------------- toolbar */

  function toolbarHTML() {
    var l = L();
    var tools = TOOLS.map(function (t) {
      var on = A.tool === t;
      return '<button class="atool' + (on ? " on" : "") + '" data-a="annTool" data-v="' + t +
        '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(l["ann_" + t]) + "</button>";
    }).join("");

    var colors = COLORS.map(function (c) {
      return '<button class="asw' + (A.color === c ? " on" : "") + '" data-a="annColor" data-v="' + c +
        '" style="--sw:' + c + '" aria-label="' + esc(c) + '"></button>';
    }).join("");

    var widths = WIDTHS.map(function (w) {
      return '<button class="aw' + (A.width === w ? " on" : "") + '" data-a="annWidth" data-v="' + w +
        '" aria-label="' + w + '"><i style="height:' + w + 'px"></i></button>';
    }).join("");

    /* colour and width only mean something for ink; the eraser, ruler and
       laser get a single row and no empty strip where the swatches were */
    var ink = A.tool === "pen" || A.tool === "hl";
    /* undo/redo sit next to the tools so they are never off-screen */
    return '<div class="annbar">' +
      '<div class="annrow">' + tools + '<span class="aspacer"></span>' +
      '<button class="atool aicon" data-a="annUndo" aria-label="' + esc(l.annUndo) + '" ' +
        (A.strokes.length ? "" : "disabled") + '>↶</button>' +
      '<button class="atool aicon" data-a="annRedo" aria-label="' + esc(l.annRedo) + '" ' +
        (A.redo.length ? "" : "disabled") + '>↷</button>' +
      "</div>" +
      (ink ? '<div class="annrow annink">' + colors + '<span class="aspacer"></span>' + widths + "</div>" : "") +
      "</div>";
  }

  function refreshToolbar() {
    var host = document.getElementById("annbarHost");
    if (host) host.innerHTML = toolbarHTML();
  }

  /* --------------------------------------------------------------- public */

  window.SZAnn = {
    mount: function (fileId, page) {
      return annLoad(fileId, page).then(function () {
        annResize();
        annMount();
        refreshToolbar();
      });
    },
    resize: annResize,
    toolbar: toolbarHTML,
    refresh: refreshToolbar,
    active: function () { return A.loaded; },
    undo: function () {
      if (!A.strokes.length) return;
      A.redo.push(A.strokes.pop());
      annSave();
      annDraw();
      refreshToolbar();
    },
    redo: function () {
      if (!A.redo.length) return;
      A.strokes.push(A.redo.pop());
      annSave();
      annDraw();
      refreshToolbar();
    },
    setTool: function (t) { A.tool = t; refreshToolbar(); },
    setColor: function (c) { A.color = c; if (A.tool === "erase") A.tool = "pen"; refreshToolbar(); },
    setWidth: function (w) { A.width = Number(w) || 4; refreshToolbar(); },
    exitFullscreen: function () {
      document.body.classList.remove("reading");
      annResize();
    },
    isFullscreen: function () { return document.body.classList.contains("reading"); },
    debug: function () {
      return {
        strokes: A.strokes.map(function (s) { return { tool: s.tool, w: s.w, color: s.color, n: s.pts.length, first: s.pts[0], last: s.pts[s.pts.length - 1] }; }),
        redo: A.redo.length,
        tool: A.tool,
        laser: A.laser.length,
        laserOn: A.laserOn,
        page: A.page,
        fileId: A.fileId,
        loaded: A.loaded
      };
    }
  };
})();
