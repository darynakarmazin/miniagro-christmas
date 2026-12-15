/*!
 * miniagro.ua — New Year decor: fir branches with glass balls in the header corners,
 * a twinkling garland along the green menu bar, light snowfall, a festive ribbon on the
 * home-page banner and a Christmas tree under the social icons in the footer.
 * Plain JS, no dependencies (the site loads two jQuery versions; we don't rely on either).
 * Decor only: it never changes the site's layout and never takes clicks (pointer-events: none).
 * Where a branch passes over header text, icons or fields, that part is made translucent
 * (a mask built from the real positions of those elements), so everything stays readable.
 *
 * ?xmas=off in the address shows the page without the decor (for comparison).
 */
(function () {
  "use strict";

  var CONFIG = {
    // opacity of the decor where it overlaps header content (0..1)
    overlapOpacity: 0.12,
    // overall size of branches and balls (1 = layout values below)
    size: 1.1,
    // text of the ribbon on the banner (the year is added automatically)
    badgeTitle: "З Новим роком",
    badgeText: "та Різдвом Христовим!",
    // the same on the Russian version of the site (<html lang="ru">)
    badgeTitleRu: "С Новым годом",
    badgeTextRu: "и Рождеством Христовым!",
  };
  if (/^ru/i.test(document.documentElement.lang)) {
    CONFIG.badgeTitle = CONFIG.badgeTitleRu;
    CONFIG.badgeText = CONFIG.badgeTextRu;
  }

  // Folder of this script, so images resolve both on the test page and in the OpenCart theme.
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*(\?.*)?$/, "") : "xmas/";

  if (new URLSearchParams(location.search).get("xmas") === "off") return;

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
        branch: { w: 230, right: -95, top: -46, rot: 14 },
        // under the address, above the second phone number
        balls: [{ x: 15, cy: 74, r: 7, color: "red", dur: 4.6 }],
      },
      left: {
        branch: { w: 230, right: -95, top: -46, rot: 14 },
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
    rects.arrows = []; // only for the masks: the balls keep to the text itself
    var walker = document.createTreeWalker(header, NodeFilter.SHOW_TEXT, null);
    var range = document.createRange();
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue.trim() || n.parentElement.closest(".xmas-corner,.xmas-garland,.xmas-badge,script,style")) continue;
      range.selectNodeContents(n);
      var rs = range.getClientRects();
      var inLogo = !!n.parentElement.closest(".hl");
      for (var i = 0; i < rs.length; i++) if (rs[i].width && rs[i].height) rects.push(box(rs[i], inLogo));
      // a drop-down arrow drawn with ::after/::before (e.g. next to "Укр") sits in the element's padding
      var p = n.parentElement;
      if (getComputedStyle(p, "::after").content !== "none" || getComputedStyle(p, "::before").content !== "none") {
        var pr = p.getBoundingClientRect();
        if (pr.width < 600 && pr.height < 200) rects.arrows.push(box(pr, inLogo));
      }
    }
    var els = header.querySelectorAll("img,select,input,button,textarea,svg,i,a,.bi");
    // (box() keeps a "logo" flag: balls may hang over the logo, not over anything else)
    for (var j = 0; j < els.length; j++) {
      var e = els[j];
      if (e.closest(".xmas-corner,.xmas-garland,.xmas-badge")) continue;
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
    var pad = 8;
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

  /* ---------- garland along the green menu bar ---------- */

  /*
   * The wire hangs in swags along the bottom edge of the green bar; warm mini bulbs hang from it.
   * Only opacity is animated (runs on the GPU), the wire is one static SVG.
   * span = distance between wire anchor points, sag = how low the wire dips, perSpan = bulbs per swag.
   */
  var GARLAND = {
    span: 76, sag: 6, perSpan: 2, wire: "#4a4236", wireW: 1.1, color: "#ffd25e",
    dim: 0.78, // brightness of the glass when a bulb dips
    glow: 30, dur: [1, 2.4],
  };

  // small seeded random, so the garland looks the same on every visit
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Darken a #rrggbb colour by factor k (0..1) — used for the "switched off" glass.
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // A warm mini bulb. dim = brightness (0..1) of the "off" glass: darker, no white hot-spot.
  function bulbSVG(color, id, dim) {
    if (dim) {
      var svg = bulbSVG(shade(color, dim), id, false);
      return svg.replace(/stop-color="#(fff[0-9a-f]*|ffffff|fff)"/gi, 'stop-color="' + shade(color, Math.min(1, dim + 0.15)) + '"')
        .replace(/fill="#fff"( opacity="[^"]*")?/g, 'fill="#fff" opacity=".25"');
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="10" height="15" viewBox="0 0 10 15">' +
      '<defs><radialGradient id="' + id + '" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fffdf2"/>' +
      '<stop offset=".5" stop-color="' + color + '"/><stop offset="1" stop-color="#e09a1c"/></radialGradient></defs>' +
      '<rect x="3.4" y="0" width="3.2" height="4" rx=".8" fill="#3b352c"/>' +
      '<circle cx="5" cy="9.6" r="4.6" fill="url(#' + id + ')"/><ellipse cx="3.6" cy="8.2" rx="1.1" ry="1.5" fill="#fff" opacity=".8"/></svg>';
  }

  // One bulb element: steady glow behind, darker glass, and the bright glass that twinkles over it.
  function bulb(x, y, tilt, rand) {
    var c = GARLAND, b = document.createElement("span");
    b.className = "xmas-bulb";
    b.style.left = x.toFixed(1) + "px";
    b.style.top = y.toFixed(1) + "px";
    b.dataset.tilt = tilt.toFixed(1);
    b.style.setProperty("--tilt", b.dataset.tilt + "deg");
    b.style.setProperty("--glow", c.color);
    b.style.setProperty("--glow-size", c.glow + "px");
    b.style.setProperty("--tw-dur", (c.dur[0] + rand() * (c.dur[1] - c.dur[0])).toFixed(2) + "s");
    b.style.setProperty("--tw-delay", (-rand() * c.dur[1]).toFixed(2) + "s");
    b.innerHTML = '<span class="xmas-bulb__glow"></span>' + bulbSVG(c.color, "xmasd" + ++uid, c.dim) +
      bulbSVG(c.color, "xmasb" + ++uid, false).replace("<svg ", '<svg class="xmas-bulb__on" ');
    return b;
  }

  var garland = null; // { el, width, host }

  function greenBar() {
    var menu = document.querySelector("header #menu.hb");
    if (menu && menu.offsetHeight > 0) return menu;
    var mb = document.getElementById("mb_btn");
    if (mb && mb.offsetHeight > 0) return mb;
    return null;
  }

  function buildGarland(width) {
    var conf = GARLAND;
    var el = document.createElement("div");
    el.className = "xmas-garland";
    el.setAttribute("aria-hidden", "true");
    var rand = rng(20261224);
    var n = Math.max(2, Math.round(width / conf.span)), seg = width / n, depth = conf.sag * 2;
    var path = "M0 0";
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var x0 = i * seg;
      path += " Q" + (x0 + seg / 2).toFixed(1) + " " + depth + " " + (x0 + seg).toFixed(1) + " 0";
      for (var k = 0; k < conf.perSpan; k++) {
        var t = (k + 0.5) / conf.perSpan + (rand() - 0.5) * 0.08;
        var tilt = (Math.atan((2 * depth * (1 - 2 * t)) / seg) * 180) / Math.PI;
        frag.appendChild(bulb(x0 + seg * t, 2 * t * (1 - t) * depth - 1, tilt * 0.6 + (rand() - 0.5) * 14, rand));
      }
    }
    var svg =
      '<svg class="xmas-garland__wire" xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + (conf.sag * 4 + 4) +
      '" viewBox="0 ' + -(conf.sag * 2 + 2) + " " + width + " " + (conf.sag * 4 + 4) + '" style="top:' + -(conf.sag * 2 + 2) + 'px" aria-hidden="true" focusable="false">' +
      '<path d="' + path + '" fill="none" stroke="' + conf.wire + '" stroke-width="' + conf.wireW + '" stroke-linecap="round"/></svg>';
    el.innerHTML = svg;
    el.appendChild(frag);
    return el;
  }

  // Toggle a class on el while watch is off-screen: CSS pauses the animations under it.
  function pauseOffscreen(watch, el, cls) {
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (en) {
      el.classList.toggle(cls, !en[0].isIntersecting);
    }).observe(watch);
  }

  function renderGarland() {
    var bar = greenBar();
    if (!bar) { if (garland) { garland.el.remove(); garland = null; } return; }
    // desktop: the bar is static inside the fixed <header>; phones: #mb_btn is positioned itself
    var host = getComputedStyle(bar).position === "static" ? document.querySelector("header") : bar;
    var width = Math.round(bar.getBoundingClientRect().width);
    if (!garland || garland.width !== width || garland.host !== host) {
      if (garland) garland.el.remove();
      var el = buildGarland(width);
      host.insertBefore(el, host.firstChild);
      garland = { el: el, width: width, host: host };
      // pause the twinkle while the bar is off-screen (phones: the bar scrolls away)
      pauseOffscreen(bar, el, "xmas-paused");
    }
    var hr = host.getBoundingClientRect(), br = bar.getBoundingClientRect();
    garland.el.style.left = Math.round(br.left - hr.left) + "px";
    garland.el.style.top = Math.round(br.bottom - hr.top) + "px";
    // phones and tablets: lift it over the banner that starts right under the bar there
    garland.el.classList.toggle("xmas-garland--over", bar.id === "mb_btn");
    keepMenuTextClear(garland.el);
    watchMobileMenu();
  }

  // Phones/tablets: the "МЕНЮ" list opens right under the bar - hide the garland meanwhile.
  var menuWatched = false;
  function watchMobileMenu() {
    var menu = document.querySelector("header #menu");
    if (menuWatched || !menu || !("MutationObserver" in window)) return;
    menuWatched = true;
    function sync() {
      if (!garland) return;
      var mb = document.getElementById("mb_btn");
      var open = !!mb && mb.offsetHeight > 0 && menu.offsetHeight > 0;
      garland.el.classList.toggle("xmas-garland--hidden", open);
    }
    new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ["style", "class"] });
    document.addEventListener("click", function () { setTimeout(sync, 50); setTimeout(sync, 600); });
  }

  // A bulb must not cover menu text: turn it upwards, or hide it if that doesn't help.
  function keepMenuTextClear(el) {
    var rects = contentRects(document.querySelector("header")).concat(
      contentRects(document.getElementById("mb_btn") || document.createElement("i")));
    function hits(b) {
      var r = b.querySelector("svg").getBoundingClientRect();
      for (var i = 0; i < rects.length; i++) {
        var c = rects[i];
        if (c.left < r.right + 1 && c.right > r.left - 1 && c.top < r.bottom + 1 && c.bottom > r.top - 1) return true;
      }
      return false;
    }
    var bulbs = el.querySelectorAll(".xmas-bulb");
    for (var i = 0; i < bulbs.length; i++) {
      var b = bulbs[i];
      b.style.display = "";
      b.style.setProperty("--tilt", b.dataset.tilt + "deg");
      if (!hits(b)) continue;
      b.style.setProperty("--tilt", 180 + +b.dataset.tilt + "deg");
      if (hits(b)) b.style.display = "none";
    }
  }

  /* ---------- snowfall over the page ---------- */

  /*
   * One fixed <canvas> over the whole window, under the site header. Three depth layers (far / mid / near),
   * soft flakes plus a few real six-armed crystals that slowly turn, gentle gusts of wind.
   * Sprites are drawn once and then only copied, so a frame is cheap. Phones get fewer
   * flakes and 30 fps. Stops while the tab is hidden. Clicks pass through (pointer-events: none).
   */
  var SNOW = {
    density: 1 / 7000, // flakes per px² of window (phones: ×0.85)
    layers: [
      // share of flakes, size range px, fall speed px/s, opacity, sway px
      { share: 0.48, size: [4, 6], speed: [18, 30], alpha: [0.7, 0.9], sway: [6, 14] },
      { share: 0.4, size: [7, 11], speed: [34, 56], alpha: [0.92, 1], sway: [10, 24] },
      { share: 0.12, size: [16, 28], speed: [62, 95], alpha: [0.4, 0.6], sway: [18, 36], soft: true },
    ],
    crystalShare: 0.18, // part of mid/near flakes drawn as six-armed crystals
  };

  function makeSprite(size, kind) {
    var c = document.createElement("canvas");
    var s = Math.ceil(size);
    c.width = c.height = s;
    var g = c.getContext("2d"), r = s / 2;
    if (kind === "crystal") {
      g.translate(r, r);
      g.strokeStyle = "rgba(255,255,255,0.95)";
      g.lineCap = "round";
      // icy-blue glow so white crystals read on white page areas too
      g.shadowColor = "rgba(70,110,160,0.75)";
      g.shadowBlur = Math.max(2, s * 0.08);
      g.lineWidth = Math.max(1, s * 0.055);
      for (var i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -r * 0.86);
        // two pairs of side branches
        g.moveTo(0, -r * 0.38); g.lineTo(-r * 0.2, -r * 0.55);
        g.moveTo(0, -r * 0.38); g.lineTo(r * 0.2, -r * 0.55);
        g.moveTo(0, -r * 0.6); g.lineTo(-r * 0.13, -r * 0.72);
        g.moveTo(0, -r * 0.6); g.lineTo(r * 0.13, -r * 0.72);
        g.stroke();
        g.restore();
      }
      g.beginPath();
      g.fillStyle = "#fff";
      g.arc(0, 0, s * 0.06, 0, Math.PI * 2);
      g.fill();
      return c;
    }
    if (kind === "flake") {
      // soft shadow slightly below (reads on a bright sky), then a bright core with a soft edge
      var sh = g.createRadialGradient(r, r * 1.08, 0, r, r * 1.08, r);
      sh.addColorStop(0, "rgba(60,95,140,0.5)");
      sh.addColorStop(0.7, "rgba(60,95,140,0.3)");
      sh.addColorStop(1, "rgba(60,95,140,0)");
      g.fillStyle = sh;
      g.fillRect(0, 0, s, s);
      var core = g.createRadialGradient(r * 0.92, r * 0.9, 0, r, r, r * 0.9);
      // filled, faintly icy body (no white "hole" that vanishes on white page areas)
      core.addColorStop(0, "rgba(255,255,255,1)");
      core.addColorStop(0.3, "rgba(240,246,253,1)");
      core.addColorStop(0.7, "rgba(214,228,246,0.97)");
      core.addColorStop(1, "rgba(196,214,240,0)");
      g.fillStyle = core;
      g.fillRect(0, 0, s, s);
      return c;
    }
    var grad = g.createRadialGradient(r, r, 0, r, r, r);
    if (kind === "bokeh") {
      grad.addColorStop(0, "rgba(236,243,252,0.85)");
      grad.addColorStop(0.45, "rgba(214,228,246,0.6)");
      grad.addColorStop(0.75, "rgba(180,202,232,0.25)");
      grad.addColorStop(1, "rgba(180,202,232,0)");
    } else {
      // crisp white core, soft edge, faint cool halo so flakes read on a bright sky
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.42, "rgba(255,255,255,0.97)");
      grad.addColorStop(0.62, "rgba(232,240,250,0.7)");
      grad.addColorStop(0.8, "rgba(70,100,140,0.22)");
      grad.addColorStop(1, "rgba(70,100,140,0)");
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return c;
  }

  function startSnow() {
    if (!document.body || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;

    var phone = window.matchMedia && matchMedia("(max-width: 767px)").matches;
    var dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    var canvas = document.createElement("canvas");
    canvas.className = "xmas-snow";
    canvas.setAttribute("aria-hidden", "true");
    // fixed to the window: works whatever scrolls the page (the site renders in quirks mode,
    // where <body> is the scroller, not the window)
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var rand = rng(1225);
    var W = 0, H = 0, flakes = [], sprites = {};

    function sprite(kind, size) {
      // sprites are rendered at 2x the device pixels of the largest use, cached per kind/size step
      var key = kind + Math.round(size);
      if (!sprites[key]) sprites[key] = makeSprite(Math.round(size) * dpr * 2, kind);
      return sprites[key];
    }

    function newFlake(layer, anywhere) {
      var L = SNOW.layers[layer];
      var size = L.size[0] + rand() * (L.size[1] - L.size[0]);
      var crystal = layer > 0 && rand() < SNOW.crystalShare;
      if (crystal) size *= 2.2; // crystals need room for their arms
      var kind = L.soft && !crystal ? "bokeh" : crystal ? "crystal" : "flake";
      return {
        layer: layer, size: size, img: sprite(kind, size),
        x: rand() * W, y: anywhere ? rand() * H : -size - rand() * 40,
        vy: L.speed[0] + rand() * (L.speed[1] - L.speed[0]),
        a: L.alpha[0] + rand() * (L.alpha[1] - L.alpha[0]),
        sway: L.sway[0] + rand() * (L.sway[1] - L.sway[0]),
        freq: 0.25 + rand() * 0.55, phase: rand() * Math.PI * 2,
        rot: rand() * Math.PI, spin: crystal ? (rand() - 0.5) * 0.6 : 0,
        crystal: crystal,
      };
    }

    function layout() {
      var w = window.innerWidth, h = window.innerHeight;
      if (w === W && h === H) return;
      W = w; H = h;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      var count = Math.round(W * H * SNOW.density * (phone ? 0.85 : 1));
      flakes = [];
      for (var l = 0; l < SNOW.layers.length; l++) {
        var n = Math.round(count * SNOW.layers[l].share);
        for (var i = 0; i < n; i++) flakes.push(newFlake(l, true));
      }
      // far layer first, near layer last (drawn on top)
      flakes.sort(function (p, q) { return p.layer - q.layer; });
    }

    var last = 0, t = 0, raf = 0;
    var minStep = phone ? 1000 / 30 : 0;

    function frame(now) {
      raf = 0;
      if (document.hidden) return;
      raf = requestAnimationFrame(frame);
      if (last && now - last < minStep) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      t += dt;
      // wind: slow gusts left and right
      var wind = 10 * Math.sin(t * 0.13) + 6 * Math.sin(t * 0.31 + 1.7);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        var depth = 0.45 + f.layer * 0.35; // nearer flakes feel the wind more
        f.y += f.vy * dt;
        f.x += wind * depth * dt;
        f.rot += f.spin * dt;
        if (f.y - f.size > H) { flakes[i] = f = newFlake(f.layer, false); }
        if (f.x < -40) f.x += W + 80; else if (f.x > W + 40) f.x -= W + 80;
        var x = f.x + Math.sin(t * f.freq * 2 * Math.PI * 0.5 + f.phase) * f.sway;
        ctx.globalAlpha = f.a;
        if (f.crystal) {
          ctx.save();
          ctx.translate(x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(f.img, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(f.img, x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }
      ctx.globalAlpha = 1;
    }

    function run() {
      if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
    }

    layout();
    run();
    document.addEventListener("visibilitychange", run);
    var lt;
    function relayout() { clearTimeout(lt); lt = setTimeout(layout, 120); }
    window.addEventListener("resize", relayout);
    // expose a tiny hook for automated checks
    window.__xmasSnow = { canvas: canvas, count: function () { return flakes.length; } };
  }


  /* ---------- festive ribbon on the banner ---------- */

  /*
   * One small overlay inside #home-slider (not inside the Owl slides, so the carousel never
   * copies or moves it). Desktop: in the top-right sky, free on every slide. Tablets: one line on
   * the green "МЕНЮ" bar. Phones: in the empty strip above the banner. Clicks pass through.
   */

  function newYear() {
    var d = new Date();
    return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
  }

  function loadScriptFont(text) {
    // handwritten Cyrillic font (Marck Script, SIL OFL), only the glyphs we use: a few KB
    if (document.getElementById("xmas-font")) return;
    var l = document.createElement("link");
    l.id = "xmas-font";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Marck+Script&display=swap&text=" +
      encodeURIComponent(text);
    document.head.appendChild(l);
  }

  // a satin ribbon with a fir sprig and a gold ball
  function buildBadge() {
    var el = document.createElement("div");
    el.className = "xmas-badge";
    el.setAttribute("aria-hidden", "true"); // decoration; the greeting is not page content
    el.innerHTML =
      '<div class="xmas-badge__ribbon"><img class="xmas-badge__sprig" src="' + BASE + BRANCH.src + '" alt="">' +
      '<span class="xmas-badge__ball"></span>' +
      '<span class="xmas-badge__title">' + CONFIG.badgeTitle + "</span>" +
      '<span class="xmas-badge__text">' + CONFIG.badgeText + "</span>" +
      '<span class="xmas-badge__year"><i>✦</i> ' + newYear() + " <i>✦</i></span></div>";
    return el;
  }

  var badgeEl = null;

  function placeBadge() {
    if (!badgeEl) return;
    var slider = document.getElementById("home-slider");
    var bar = greenBar();
    // desktop: in the banner's top-right sky; tablets (the site shows several narrow slides
    // there): one line on the empty right side of the green "МЕНЮ" bar; phones: in the empty
    // strip between the menu garland and the banner (or the banner's top edge if it's too low)
    var mode = "hero";
    if (bar && bar.id === "mb_btn") mode = matchMedia("(max-width: 767px)").matches ? "gap" : "bar";
    if (mode === "gap") {
      var gap = slider.getBoundingClientRect().top - bar.getBoundingClientRect().bottom;
      badgeEl.style.setProperty("--xmas-gap", Math.round(gap) + "px");
      // no room above the banner: wide bars (big phones, where the site shows two slides
      // side by side) take the one-line version, narrow ones the banner's top edge
      if (gap < 72) mode = bar.offsetWidth >= 600 ? "bar" : "inside";
    }
    var parent = mode === "bar" ? bar : slider;
    // the page can still grow above the banner (images, fonts): measure again when it does
    if (!badgeEl.xmasObserved && "ResizeObserver" in window) {
      badgeEl.xmasObserved = true;
      new ResizeObserver(function () { placeBadge(); }).observe(document.querySelector("header") || document.body);
    }
    if (badgeEl.parentNode !== parent) parent.appendChild(badgeEl);
    // phones: the site's "20 років роботи…" slogan sits in that strip - the ribbon takes its place
    // (only made invisible, so the banner doesn't move)
    var slogan = document.querySelector(".slogan");
    if (slogan) slogan.style.visibility = mode === "gap" ? "hidden" : "";
    ["hero", "bar", "gap", "inside"].forEach(function (m) {
      badgeEl.classList.toggle("xmas-badge--at-" + m, m === mode);
    });
    badgeEl.style.right = "";
    if (mode !== "bar") return;
    // keep clear of what the bar holds: "МЕНЮ" on the left, the cart icon on the right (phones)
    var br = bar.getBoundingClientRect(), mid = br.left + br.width / 2;
    var right = 16, leftEdge = br.left;
    contentRects(bar).forEach(function (r) {
      if (r.left > mid) right = Math.max(right, Math.round(br.right - r.left + 16));
      else leftEdge = Math.max(leftEdge, r.right);
    });
    badgeEl.style.right = right + "px";
    if (badgeEl.getBoundingClientRect().left < leftEdge + 16) {
      // too narrow after all: back to the banner's top edge
      slider.appendChild(badgeEl);
      badgeEl.style.right = "";
      badgeEl.classList.remove("xmas-badge--at-bar");
      badgeEl.classList.add("xmas-badge--at-inside");
    }
  }

  function renderBadge() {
    var slider = document.getElementById("home-slider");
    if (!slider) return;
    loadScriptFont(CONFIG.badgeTitle + CONFIG.badgeText + "0123456789");
    badgeEl = buildBadge();
    // wait for Owl Carousel to build the slider: at start-up it turns every child into a slide
    var tries = 0;
    (function attach() {
      if (!slider.querySelector(".owl-wrapper-outer, .owl-stage-outer") && tries++ < 40) {
        setTimeout(attach, 250);
        return;
      }
      placeBadge();
    })();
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
    var masks = rects.concat(rects.arrows);
    for (var i = 0; i < current.masked.length; i++) updateMask(current.masked[i], masks);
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

  /* ---------- Christmas tree in the footer, under the social icons ---------- */

  // The tree is built from the same fir branches, glass balls and garland bulbs as the header,
  // in its own space of TREE.w x TREE.h px; CSS scales it (--s) and places it for each screen width.
  var TREE = { w: 260, h: 350, cx: 130, len0: 32, grow: 10.6, spread: 80 };

  // Branch base point in tree space -> where image point (u, v) ends up (side: -1 left, 1 right).
  function treePoint(t, u, v) {
    var h = t.len * BRANCH.ratio;
    var a = (t.rot * Math.PI) / 180;
    var sx = -(1 - u) * t.len, sy = (v - BRANCH.stem[0][1]) * h;
    var rx = sx * Math.cos(a) - sy * Math.sin(a);
    var ry = sx * Math.sin(a) + sy * Math.cos(a);
    return { x: TREE.cx + t.side * -rx, y: t.y + ry };
  }

  function treeBranch(t) {
    var wrap = document.createElement("span");
    wrap.className = "xmas-tree__branch";
    wrap.style.left = TREE.cx + "px";
    wrap.style.top = t.y + "px";
    wrap.style.transform = (t.side > 0 ? "scaleX(-1) " : "") + "rotate(" + t.rot + "deg)";
    var img = document.createElement("img");
    img.src = BASE + BRANCH.src;
    img.alt = "";
    img.style.width = t.len + "px";
    img.style.left = -t.len + "px";
    img.style.top = -BRANCH.stem[0][1] * t.len * BRANCH.ratio + "px";
    wrap.appendChild(img);
    return wrap;
  }

  // a sagging string of warm mini bulbs from point a to point b, like the garland
  function treeLights(a, b, sag, count, rand, wires) {
    var frag = document.createDocumentFragment();
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag * 2;
    wires.push("M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
    for (var i = 0; i < count; i++) {
      var s = (i + 0.5) / count, q = 1 - s;
      var x = q * q * a.x + 2 * q * s * mx + s * s * b.x;
      var y = q * q * a.y + 2 * q * s * my + s * s * b.y;
      frag.appendChild(bulb(x, y - 1, (rand() - 0.5) * 24, rand));
    }
    return frag;
  }

  function treeBall(x, y, r, color, len, i) {
    var w = r * 2 + 2;
    var parts = ballParts({ x: 0, r: r, len: len, color: color, dur: 3.6 + (i % 4) * 0.5, delay: -(i * 0.7) }, y);
    [parts.thread, parts.ball].forEach(function (p) { p.style.right = ""; p.style.left = x - w / 2 + "px"; });
    return parts;
  }

  function treeExtras() {
    var star = "";
    for (var k = 0; k < 10; k++) {
      var ang = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? 7 : 17;
      star += (k ? " L" : "M") + (30 + rr * Math.cos(ang)).toFixed(1) + " " + (30 + rr * Math.sin(ang)).toFixed(1);
    }
    function gift(x, y, w, h, box, ribbon) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + box + '"/>' +
        '<rect x="' + (x + w / 2) + '" y="' + y + '" width="' + w / 2 + '" height="' + h + '" fill="#000" opacity=".13"/>' +
        '<rect x="' + (x + w / 2 - 2.5) + '" y="' + y + '" width="5" height="' + h + '" fill="' + ribbon + '"/>' +
        '<rect x="' + x + '" y="' + (y + 6) + '" width="' + w + '" height="4" fill="' + ribbon + '"/>' +
        '<path d="M' + (x + w / 2) + " " + y + " c-9 -9 -14 -1 -7 2 z M" + (x + w / 2) + " " + y + ' c9 -9 14 -1 7 2 z" fill="none" stroke="' + ribbon + '" stroke-width="2.2"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ';
    return {
      star: svg + 'class="xmas-tree__star" style="left:' + (TREE.cx - 30) + 'px" width="60" height="60" viewBox="0 0 60 60">' +
        '<defs><radialGradient id="xmastg' + ++uid + '"><stop offset="0" stop-color="#fff6cf"/><stop offset=".4" stop-color="#ffd25e" stop-opacity=".5"/>' +
        '<stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient></defs>' +
        '<circle class="xmas-tree__halo" cx="30" cy="30" r="30" fill="url(#xmastg' + uid + ')"/>' +
        '<path d="' + star + 'Z" fill="#ffd34d" stroke="#c98a12" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M30 13 L33 26 L30 30Z" fill="#fff6c8" opacity=".85"/></svg>',
      base: svg + 'class="xmas-tree__base" style="left:' + (TREE.cx - 130) + 'px" width="260" height="70" viewBox="0 0 260 70">' +
        '<defs><linearGradient id="xmastk' + ++uid + '" x1="0" x2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4d2f17"/></linearGradient></defs>' +
        '<ellipse cx="130" cy="60" rx="118" ry="9" fill="#e6eef5"/>' +
        '<rect x="120" y="0" width="20" height="58" rx="2" fill="url(#xmastk' + uid + ')"/>' +
        gift(56, 28, 36, 30, "#d7263d", "#ffd25e") + gift(160, 22, 32, 36, "#e0a82e", "#c81d33") + gift(190, 40, 26, 19, "#2a7a37", "#f4f4f4") +
        "</svg>",
    };
  }

  function buildTree() {
    var rand = rng(20261225);
    var box = document.createElement("div");
    box.className = "xmas-tree";
    box.setAttribute("aria-hidden", "true");
    var inner = document.createElement("div");
    inner.className = "xmas-tree__in";
    inner.style.width = TREE.w + "px";
    inner.style.height = TREE.h + "px";
    box.appendChild(inner);
    var extras = treeExtras();
    inner.insertAdjacentHTML("beforeend", extras.base);
    // a thin trunk behind the branches
    var trunk = document.createElement("span");
    trunk.className = "xmas-tree__trunk";
    trunk.style.left = TREE.cx - 6 + "px";
    inner.appendChild(trunk);

    // dark green body behind the branches: the gaps between needles show "deep" fir, not the page
    inner.insertAdjacentHTML("beforeend",
      '<svg class="xmas-tree__body" width="' + TREE.w + '" height="' + TREE.h + '" viewBox="0 0 ' + TREE.w + " " + TREE.h + '" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="xmastb' + ++uid + '" x1="0" x2="1"><stop offset="0" stop-color="#2d6b2f"/><stop offset="1" stop-color="#173f1b"/></linearGradient></defs>' +
      '<path d="M' + TREE.cx + " 44 L" + (TREE.cx + TREE.spread) + " 252 Q" + TREE.cx + " 270 " + (TREE.cx - TREE.spread) + ' 252Z" fill="url(#xmastb' + uid + ')"/></svg>');

    // tiers from the bottom up, so each higher tier lies over the one below (and over its lights)
    var tiers = 10, b = 0, lit = 0, below = null;
    for (var i = tiers - 1; i >= 0; i--) {
      var y = 46 + i * 21.5, len = TREE.len0 + i * TREE.grow;
      var rows = [
        { y: y + 5, len: len * 0.84, rot: 24 }, // drooping under-layer, fills the gaps
        { y: y, len: len, rot: 4 - i * 0.6 },
      ];
      var tier = [];
      rows.forEach(function (r) {
        [-1, 1].forEach(function (side) {
          var t = { y: r.y, len: r.len, rot: r.rot, side: side };
          tier.push(t);
          inner.appendChild(treeBranch(t));
        });
      });
      // short branches hanging down in the middle hide the trunk
      if (i > 0) {
        inner.appendChild(treeBranch({ y: y - 3, len: len * 0.45, rot: 58, side: -1 }));
        inner.appendChild(treeBranch({ y: y - 3, len: len * 0.45, rot: 58, side: 1 }));
      }
      var L = tier[2], R = tier[3];
      // every other tier: a garland from one side to the other, resting on the branches
      if (i % 2 === 1) {
        var wires = [];
        // it runs down across the tree, from this tier on one side to the next tier on the other
        var lo = below || tier;
        var a = treePoint(L, 0.14, 0.56), c = treePoint(lo[3], 0.3, 0.6);
        if (lit++ % 2) { a = treePoint(R, 0.14, 0.56); c = treePoint(lo[2], 0.3, 0.6); }
        var lights = treeLights(a, c, 5 + i * 0.5, 4 + Math.round(i * 0.8), rand, wires);
        inner.insertAdjacentHTML("beforeend",
          '<svg class="xmas-tree__wire" width="' + TREE.w + '" height="' + TREE.h + '" viewBox="0 0 ' + TREE.w + " " + TREE.h + '" aria-hidden="true" focusable="false">' +
          '<path d="' + wires.join(" ") + '" fill="none" stroke="#4a4236" stroke-width="1.1"/></svg>');
        inner.appendChild(lights);
      }
      // the other tiers: glass balls hanging from the branches
      if (i % 2 === 0 && i > 0) {
        [[L, 0.4], [R, 0.66], [L, 0.84], [R, 0.22]].forEach(function (p, k) {
          if (i < 4 && k > 1) return;
          var at = treePoint(p[0], p[1], 0.6);
          var r = 5.5 + i * 0.35 + rand() * 1.5;
          var color = (b++ % 2) ? "gold" : "red";
          var parts = treeBall(at.x, at.y, r, color, 6 + Math.round(rand() * 8), b);
          inner.appendChild(parts.thread);
          inner.appendChild(parts.ball);
        });
      }
      below = tier;
    }
    // the crown: one branch pointing up, the star on it
    inner.appendChild(treeBranch({ y: 52, len: 40, rot: 85, side: -1 }));
    inner.appendChild(treeBranch({ y: 52, len: 40, rot: 85, side: 1 }));
    inner.insertAdjacentHTML("beforeend", extras.star);
    return box;
  }

  // Placement and size are plain CSS (xmas.css): under the social icons, per screen width.
  function renderTree() {
    var footer = document.querySelector("footer");
    if (!footer) return;
    var tree = buildTree();
    // On this site the <body> itself scrolls, so the tree lives inside the footer and moves with it:
    // an empty zero-height block (no layout change) is the positioned box it stands in.
    var anchor = document.createElement("div");
    anchor.className = "xmas-tree-anchor";
    anchor.setAttribute("aria-hidden", "true");
    anchor.appendChild(tree);
    footer.appendChild(anchor);
    pauseOffscreen(tree, tree, "xmas-paused");
  }

  function init() {
    if (current || !document.querySelector("header")) return;
    // phones: the header scrolls away - its swinging balls stop meanwhile
    pauseOffscreen(document.querySelector("header"), document.documentElement, "xmas-header-off");
    render();
    renderGarland();
    startSnow();
    renderBadge();
    renderTree();
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { render(); renderGarland(); placeBadge(); }, 150);
    });
    // text can still move after start: web fonts, call-tracking phone numbers, lazy images
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshMasks);
    window.addEventListener("load", function () { refreshMasks(); renderGarland(); placeBadge(); });
    setTimeout(function () { refreshMasks(); placeBadge(); }, 1500);
    setTimeout(function () { refreshMasks(); placeBadge(); }, 4000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
