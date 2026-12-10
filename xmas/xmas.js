/*!
 * miniagro.ua — New Year decor: fir branches with glass balls in the header corners.
 * Plain JS, no dependencies (the site loads two jQuery versions; we don't rely on either).
 * Decor only: it never changes the site's layout and never takes clicks (pointer-events: none).
 * Where a branch passes over header text, icons or fields, that part is made translucent
 * (a mask built from the real positions of those elements), so everything stays readable.
 *
 * URL switches for testing:
 *   ?xmas=off       disable decor
 *   ?xmas=force     show decor outside the season dates
 */
(function () {
  "use strict";

  var CONFIG = {
    // shown from 1 Dec to 14 Jan (inclusive), month is 1-based
    season: { from: [12, 1], to: [1, 14] },
    // opacity of the decor where it overlaps header content (0..1)
    overlapOpacity: 0.28,
    // overall size of branches and balls (1 = layout values below)
    size: 1.1,
  };

  // Folder of this script, so images resolve both on the test page and in the OpenCart theme.
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*(\?.*)?$/, "") : "xmas/";
  var params = new URLSearchParams(location.search);

  function inSeason(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    var f = CONFIG.season.from, t = CONFIG.season.to;
    var afterStart = m > f[0] || (m === f[0] && day >= f[1]);
    var beforeEnd = m < t[0] || (m === t[0] && day <= t[1]);
    return f[0] > t[0] ? afterStart || beforeEnd : afterStart && beforeEnd;
  }

  if (params.get("xmas") === "off") return;
  if (params.get("xmas") !== "force" && !inSeason(new Date())) return;

  /* ---------- branch art ---------- */

  var BRANCH = {
    src: "img/fir-branch.svg",
    ratio: 337.209 / 490.894, // height / width of the SVG
    // Main stem of the branch, in image fractions (u = x / width, v = y / height).
    // Measured from the artwork; used to hang the balls exactly on the branch.
    stem: [
      [1, 0.07], [0.95, 0.155], [0.9, 0.245], [0.85, 0.325], [0.8, 0.37], [0.75, 0.42],
      [0.7, 0.46], [0.65, 0.5], [0.6, 0.525], [0.55, 0.55], [0.5, 0.565], [0.45, 0.58],
      [0.4, 0.59], [0.35, 0.595], [0.3, 0.6], [0.25, 0.595], [0.2, 0.59], [0.15, 0.58],
      [0.1, 0.565], [0.05, 0.545],
    ],
  };

  /*
   * Layout per screen width. All numbers are px in "corner space":
   *   x = distance from the screen edge of that corner (the left corner is mirrored),
   *   y = distance from the top of the header.
   * branch: w = width, right/top = where the image's top-right corner sits, rot = tilt (deg).
   * balls:  x = where the thread hangs from the stem, cy = height of the ball's centre
 *          (the thread length is calculated from the stem), r = radius.
   */
  var LAYOUTS = [
    {
      min: 1200,
      right: {
        branch: { w: 400, right: -14, top: -78, rot: 14 },
        // balls hang into the free strip above the search field and cart
        balls: [
          { x: 95, cy: 72, r: 11, color: "gold", dur: 4.1, delay: -1.3 },
          { x: 150, cy: 86, r: 14, color: "red", dur: 4.8 },
          { x: 208, cy: 70, r: 11, color: "gold", dur: 5.2, delay: -2.1 },
          { x: 262, cy: 84, r: 13, color: "red", dur: 4.5, delay: -0.6 },
        ],
      },
      left: {
        branch: { w: 400, right: -14, top: -78, rot: 14 },
        // balls hang over the top of the logo and the free strip above the menu
        balls: [
          { x: 95, cy: 72, r: 11, color: "gold", dur: 4.4, delay: -0.9 },
          { x: 150, cy: 76, r: 14, color: "red", dur: 5, delay: -2.3 },
          { x: 208, cy: 76, r: 11, color: "gold", dur: 4.2, delay: -1.6 },
          { x: 262, cy: 88, r: 13, color: "red", dur: 4.7, delay: -0.2 },
        ],
      },
    },
    {
      min: 768,
      right: {
        branch: { w: 330, right: -12, top: -68, rot: 14 },
        balls: [
          { x: 24, cy: 80, r: 12, color: "red", dur: 4.6 },
          { x: 80, cy: 70, r: 10, color: "gold", dur: 5.1, delay: -1.5 },
          { x: 140, cy: 84, r: 11, color: "red", dur: 4.4, delay: -2.2 },
        ],
      },
      left: {
        branch: { w: 330, right: -12, top: -68, rot: 14 },
        balls: [
          { x: 95, cy: 72, r: 11, color: "gold", dur: 4.4, delay: -0.9 },
          { x: 150, cy: 76, r: 13, color: "red", dur: 5, delay: -2.3 },
          { x: 208, cy: 76, r: 10, color: "gold", dur: 4.2, delay: -1.6 },
        ],
      },
    },
    {
      min: 0,
      right: {
        branch: { w: 230, right: -10, top: -46, rot: 14 },
        // under the address, above the second phone number
        balls: [{ x: 15, cy: 74, r: 7, color: "red", dur: 4.6 }],
      },
      left: {
        branch: { w: 230, right: -10, top: -46, rot: 14 },
        // between the city select and the phone row
        balls: [
          { x: 10, cy: 66, r: 7, color: "red", dur: 4.6, delay: -0.9 },
          { x: 100, cy: 67, r: 6, color: "gold", dur: 5.1, delay: -1.2 },
        ],
      },
    },
  ];

  /* ---------- geometry ---------- */

  // Position of an image point (u, v) in corner space for a given branch placement.
  function toCorner(b, u, v) {
    var h = b.w * BRANCH.ratio;
    var a = (b.rot * Math.PI) / 180;
    var sx = -(1 - u) * b.w, sy = v * h; // relative to the image's top-right corner
    var rx = sx * Math.cos(a) - sy * Math.sin(a);
    var ry = sx * Math.sin(a) + sy * Math.cos(a);
    return { x: b.right - rx, y: b.top + ry };
  }

  // y of the stem at distance x from the edge (null if the stem doesn't reach x).
  function stemY(b, x) {
    var pts = BRANCH.stem.map(function (p) { return toCorner(b, p[0], p[1]); });
    for (var i = 0; i < pts.length - 1; i++) {
      var p = pts[i], q = pts[i + 1];
      if ((x - p.x) * (x - q.x) <= 0 && p.x !== q.x) {
        return p.y + ((x - p.x) / (q.x - p.x)) * (q.y - p.y);
      }
    }
    return null;
  }

  /* ---------- glass balls ---------- */

  var PALETTES = {
    red: ["#ff8a8a", "#d7263d", "#6e0a19"],
    gold: ["#fff3c4", "#e0a82e", "#7d500e"],
  };
  var uid = 0;

  // A glass ball on a thread is drawn as two boxes of the same size that swing together:
  // the thread goes into the masked layer (fades over text), the ball into the top layer.
  function ballParts(o, top) {
    var p = PALETTES[o.color] || PALETTES.red;
    var id = "xmasg" + ++uid;
    var w = o.r * 2 + 2, h = o.len + o.r * 2 + 6;
    var cx = w / 2, cy = o.len + 5 + o.r;
    var head = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" focusable="false">';
    var thread = head +
      '<line x1="' + cx + '" y1="0" x2="' + cx + '" y2="' + (o.len + 1) + '" stroke="#9c7b45" stroke-width="1.2"/></svg>';
    var ball = head +
      '<defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="75%">' +
      '<stop offset="0" stop-color="' + p[0] + '"/><stop offset=".45" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[2] + '"/>' +
      "</radialGradient></defs>" +
      '<rect x="' + (cx - o.r * 0.3) + '" y="' + o.len + '" width="' + o.r * 0.6 + '" height="' + (o.r * 0.32 + 3) + '" rx="1.2" fill="#c9a24a"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + o.r + '" fill="url(#' + id + ')"/>' +
      '<ellipse cx="' + (cx - o.r * 0.35) + '" cy="' + (cy - o.r * 0.4) + '" rx="' + o.r * 0.22 + '" ry="' + o.r * 0.14 +
      '" fill="#fff" opacity=".75" transform="rotate(-35 ' + (cx - o.r * 0.35) + " " + (cy - o.r * 0.4) + ')"/>' +
      "</svg>";
    function box(cls, html) {
      var el = document.createElement("span");
      el.className = cls;
      el.style.right = o.x - w / 2 + "px";
      el.style.top = top + "px";
      el.style.setProperty("--swing-dur", (o.dur || 4.5) + "s");
      el.style.setProperty("--swing-delay", (o.delay || 0) + "s");
      el.innerHTML = html;
      return el;
    }
    return { thread: box("xmas-swing xmas-thread", thread), ball: box("xmas-swing xmas-ball", ball) };
  }

  /* ---------- corners ---------- */

  function layer(side, extra) {
    var el = document.createElement("div");
    el.className = "xmas-corner xmas-corner--" + side + (extra ? " " + extra : "");
    el.setAttribute("aria-hidden", "true");
    // outer box: position (+ mask); inner box: mirrored for the left corner
    var inner = document.createElement("div");
    inner.className = "xmas-corner__in";
    el.appendChild(inner);
    return el;
  }

  // Two layers per corner: the branch with threads (masked over text) and the balls (always bright).
  function buildCorner(side, conf) {
    var deco = layer(side), top = layer(side, "xmas-corner--balls");
    var S = CONFIG.size;
    var b = { w: conf.branch.w * S, right: conf.branch.right * S, top: conf.branch.top * S, rot: conf.branch.rot };
    var img = document.createElement("img");
    img.className = "xmas-branch";
    img.src = BASE + BRANCH.src;
    img.alt = "";
    img.decoding = "async";
    img.style.width = b.w + "px";
    img.style.right = b.right + "px";
    img.style.top = b.top + "px";
    img.style.transform = "rotate(" + b.rot + "deg)";
    deco.firstChild.appendChild(img);

    var balls = [];
    for (var i = 0; i < conf.balls.length; i++) {
      var o = conf.balls[i];
      var y = stemY(b, o.x);
      if (y === null) continue;
      var e = { side: side, deco: deco, layer: top, top: Math.round(y - 3), cy0: o.cy, cy: null,
        o: { x: o.x, r: Math.round(o.r * S), color: o.color, dur: o.dur, delay: o.delay } };
      placeBall(e, o.cy);
      balls.push(e);
    }
    return { deco: deco, balls: top, entries: balls };
  }

  // (Re)draw a ball so that its centre is at height cy (corner space).
  function placeBall(e, cy) {
    if (e.cy === cy) return;
    if (e.thread) { e.thread.remove(); e.ball.remove(); }
    var o = e.o;
    var parts = ballParts({ x: o.x, r: o.r, color: o.color, dur: o.dur, delay: o.delay,
      len: Math.max(8, Math.round(cy - e.top - 5 - o.r)) }, e.top);
    e.deco.firstChild.appendChild(parts.thread);
    e.layer.firstChild.appendChild(parts.ball);
    e.thread = parts.thread; e.ball = parts.ball; e.cy = cy;
  }

  // Balls may hang over the logo, but never over text, icons or fields:
  // if one would touch them (swing included), its thread gets longer so the ball hangs
  // below the obstacle; if there is no room left, the ball is hidden.
  function avoidContent(entries, rects) {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i], o = e.o;
      var cr = e.layer.getBoundingClientRect();
      var s = cr.width / e.layer.offsetWidth || 1;
      var X = e.side === "right" ? cr.right - o.x * s : cr.left + o.x * s;
      var maxCy = e.layer.offsetHeight - o.r - 4;
      var cy = e.cy0, hidden = false;
      for (var k = 0; k < 8; k++) {
        var sway = (cy - e.top) * 0.09 + 2; // ±5° swing
        var L = X - (o.r + sway) * s, R = X + (o.r + sway) * s;
        var T = cr.top + (cy - o.r - 2) * s, B = cr.top + (cy + o.r + 2) * s;
        var hit = null;
        for (var j = 0; j < rects.length; j++) {
          var r = rects[j];
          if (r.logo) continue;
          if (r.left < R && r.right > L && r.top < B && r.bottom > T) { if (!hit || r.bottom > hit.bottom) hit = r; }
        }
        if (!hit) break;
        cy = Math.ceil((hit.bottom - cr.top) / s + o.r + 4);
        if (cy > maxCy) { hidden = true; break; }
      }
      placeBall(e, hidden ? e.cy0 : cy);
      e.thread.style.display = e.ball.style.display = hidden ? "none" : "";
    }
  }

  /* ---------- translucency where decor overlaps header content ---------- */

  function contentRects(header) {
    var rects = [];
    var walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT, null);
    var range = document.createRange();
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim() || n.parentElement.closest(".xmas-corner,script,style")) continue;
      range.selectNodeContents(n);
      var rs = range.getClientRects();
      var inLogo = !!n.parentElement.closest(".hl");
      for (var i = 0; i < rs.length; i++) if (rs[i].width && rs[i].height) rects.push(box(rs[i], inLogo));
    }
    var els = header.querySelectorAll("img,select,input,button,textarea,svg,i,a,.bi");
    // (box() keeps a "logo" flag: balls may hang over the logo, not over anything else)
    for (var j = 0; j < els.length; j++) {
      var e = els[j];
      if (e.closest(".xmas-corner")) continue;
      var tag = e.tagName;
      var boxy = tag === "IMG" || tag === "SELECT" || tag === "INPUT" || tag === "BUTTON" || tag === "TEXTAREA" || tag === "svg" || tag === "I" ||
        getComputedStyle(e).backgroundImage !== "none";
      if (!boxy) continue;
      var r = e.getBoundingClientRect();
      if (r.width && r.height && r.width < 600 && r.height < 200) rects.push(box(r, !!e.closest(".hl")));
    }
    return rects;
  }

  function box(r, logo) {
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height, logo: logo };
  }

  function updateMask(corner, rects) {
    var cr = corner.getBoundingClientRect();
    var s = cr.width / corner.offsetWidth || 1; // in case the corner is scaled
    var W = corner.offsetWidth, H = corner.offsetHeight;
    var pad = 4;
    var holes = "", spots = "";
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r.right < cr.left || r.left > cr.right || r.bottom < cr.top || r.top > cr.bottom) continue;
      var x = Math.round((r.left - cr.left) / s - pad), y = Math.round((r.top - cr.top) / s - pad);
      var w = Math.round(r.width / s + pad * 2), h = Math.round(r.height / s + pad * 2);
      holes += "M" + x + " " + y + "h" + w + "v" + h + "h" + -w + "z";
      spots += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
    }
    if (!holes) {
      corner.style.webkitMaskImage = corner.style.maskImage = "";
      return;
    }
    // Alpha mask: opaque everywhere except the content boxes, which get overlapOpacity.
    // Group opacity is applied to the union of the boxes, so overlapping boxes don't add up.
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '">' +
      '<filter id="f" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<mask id="m"><rect x="-20" y="-20" width="' + (W + 40) + '" height="' + (H + 40) + '" fill="#fff"/>' +
      '<g fill="#000">' + spots + "</g></mask>" +
      '<g filter="url(#f)">' +
      '<rect x="-20" y="-20" width="' + (W + 40) + '" height="' + (H + 40) + '" fill="#000" mask="url(#m)"/>' +
      '<g fill="#000" opacity="' + CONFIG.overlapOpacity + '">' + spots + "</g>" +
      "</g></svg>";
    var url = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    corner.style.webkitMaskImage = corner.style.maskImage = url;
    corner.style.webkitMaskSize = corner.style.maskSize = W + "px " + H + "px";
    corner.style.webkitMaskRepeat = corner.style.maskRepeat = "no-repeat";
  }

  /* ---------- mounting ---------- */

  var current = null; // { layout, all, masked, entries, host }

  // Desktop: the whole <header> is fixed. Phones: only the contacts bar (.ht) is fixed.
  function host() {
    var ht = document.querySelector("header .ht");
    if (ht && getComputedStyle(ht).position !== "static") return ht;
    return document.querySelector("header");
  }

  function layoutFor(width) {
    for (var i = 0; i < LAYOUTS.length; i++) if (width >= LAYOUTS[i].min) return LAYOUTS[i];
    return LAYOUTS[LAYOUTS.length - 1];
  }

  function refreshMasks() {
    if (!current) return;
    var rects = contentRects(document.querySelector("header"));
    avoidContent(current.entries, rects);
    for (var i = 0; i < current.masked.length; i++) updateMask(current.masked[i], rects);
  }

  function render() {
    var h = host();
    if (!h) return;
    var lay = layoutFor(window.innerWidth);
    if (!current || current.layout !== lay || current.host !== h) {
      if (current) current.all.forEach(function (c) { c.remove(); });
      var L = buildCorner("left", lay.left), R = buildCorner("right", lay.right);
      var all = [L.deco, R.deco, L.balls, R.balls];
      // inserted first, so the site's own dropdowns paint above the decor
      for (var i = all.length - 1; i >= 0; i--) h.insertBefore(all[i], h.firstChild);
      current = { layout: lay, all: all, masked: [L.deco, R.deco], entries: L.entries.concat(R.entries), host: h };
    }
    refreshMasks();
  }

  function init() {
    if (current || !document.querySelector("header")) return;
    document.documentElement.classList.add("xmas-on");
    render();
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(render, 150);
    });
    // text can still move after start: web fonts, call-tracking phone numbers, lazy images
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshMasks);
    window.addEventListener("load", refreshMasks);
    setTimeout(refreshMasks, 1500);
    setTimeout(refreshMasks, 4000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
