/*!
 * miniagro.ua — New Year decor: fir branches with glass balls in the header corners
 * a twinkling garland along the green menu bar and light snowfall over the home-page banner.
 * Plain JS, no dependencies (the site loads two jQuery versions; we don't rely on either).
 * Decor only: it never changes the site's layout and never takes clicks (pointer-events: none).
 * Where a branch passes over header text, icons or fields, that part is made translucent
 * (a mask built from the real positions of those elements), so everything stays readable.
 *
 * URL switches for testing:
 *   ?xmas=off       disable decor
 *   ?branch=a..d|off header corners: a branch, b branch with cones, c snow caps with icicles,
 *                   d lush corners with cones and berries, e fir swags with red bows,
 *                   f golden stars and snowflakes on strings, off none
 *   ?garland=a..e|off garland style along the green menu bar
 *   ?badge=a..c     festive badge on the home-page banner (a: gift tag, b: ribbon, c: card)
 *   ?tree=1|2|off   Christmas tree in the footer: 1 big, 2 under the icons, off none
 */
(function () {
  "use strict";

  var CONFIG = {
    // opacity of the decor where it overlaps header content (0..1)
    overlapOpacity: 0.28,
    // overall size of branches and balls (1 = layout values below)
    size: 1.1,
    // header decor: "a" branch | "b" branch with cones | "c" snow and icicles | "d" lush corners
    //               | "e" fir swags with bows | "f" stars and snowflakes on strings
    branchVariant: "a",
    // garland style along the green menu bar: "a" | "b" | "c" | "d" | "e" (see GARLANDS)
    garlandVariant: "a",
    // festive badge on the home-page banner: "a" gift tag | "b" ribbon | "c" card | "" none
    badgeVariant: "a",
    badgeTitle: "З Новим роком",
    badgeText: "та Різдвом Христовим!",
    // Christmas tree in the footer: "1" big, the footer's full height | "2" under the social icons | "" none
    treeVariant: "1",
  };

  // Folder of this script, so images resolve both on the test page and in the OpenCart theme.
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*(\?.*)?$/, "") : "xmas/";
  var params = new URLSearchParams(location.search);
  var BRANCH_KIND = (params.get("branch") || CONFIG.branchVariant).toLowerCase();

  if (params.get("xmas") === "off") return;

  /* ---------- branch art ---------- */

  var BRANCH = {
    src: BRANCH_KIND === "b" ? "img/fir-branch-cones.svg" : "img/fir-branch.svg",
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

  // Variant D: branches fanning out of each corner (corner space, px before CONFIG.size).
  // Negative rot turns a branch down the side edge.
  var LUSH = {
    wide: {
      branches: [
        { w: 300, right: 10, top: -30, rot: -62 },
        { w: 330, right: -10, top: -40, rot: -36 },
        { w: 360, right: -14, top: -56, rot: -10 },
        { w: 400, right: -14, top: -78, rot: 14 },
      ],
      cones: [
        { size: 34, right: 52, top: 112, rot: 10 },
        { size: 28, right: 84, top: 120, rot: -16 },
        { size: 30, right: 170, top: 46, rot: 6 },
      ],
      berries: [
        { size: 40, right: 88, top: 4 },
        { size: 34, right: 18, top: 92 },
        { size: 32, right: 190, top: 22 },
      ],
    },
    narrow: {
      branches: [
        { w: 150, right: -8, top: -26, rot: -18 },
        { w: 230, right: -10, top: -46, rot: 14 },
      ],
      cones: [{ size: 18, right: 60, top: 14, rot: 10 }],
      berries: [
        { size: 26, right: 56, top: 0 },
        { size: 22, right: 120, top: 10 },
      ],
    },
  };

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

    if (BRANCH_KIND === "d") {
      // a dense cluster fanning out of the corner: from along the top edge to down the side,
      // with holly berries and a couple of cones instead of glass balls
      var fan = window.innerWidth >= 768 ? LUSH.wide : LUSH.narrow;
      deco.classList.add("xmas-corner--tall");
      top.classList.add("xmas-corner--tall");
      img.remove();
      fan.branches.forEach(function (f) {
        var im = img.cloneNode();
        im.style.width = f.w * S + "px";
        im.style.right = f.right * S + "px";
        im.style.top = f.top * S + "px";
        im.style.transform = "rotate(" + f.rot + "deg)";
        deco.firstChild.appendChild(im);
      });
      fan.cones.forEach(function (c, k) {
        var el = document.createElement("span");
        el.className = "xmas-cone";
        el.style.width = c.size * S + "px";
        el.style.right = c.right * S + "px";
        el.style.top = c.top * S + "px";
        el.style.transform = "rotate(" + c.rot + "deg)";
        el.innerHTML = coneSVG(k);
        deco.firstChild.appendChild(el);
      });
      fan.berries.forEach(function (c, k) {
        var el = document.createElement("span");
        el.className = "xmas-berries";
        el.style.width = el.style.height = c.size * S + "px";
        el.style.right = c.right * S + "px";
        el.style.top = c.top * S + "px";
        el.innerHTML = berriesSVG(k);
        deco.firstChild.appendChild(el);
      });
      return { deco: deco, balls: top, entries: [] };
    }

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
      if (!n.nodeValue.trim() || n.parentElement.closest(".xmas-corner,.xmas-garland,.xmas-badge,.xmas-frost,script,style")) continue;
      range.selectNodeContents(n);
      var rs = range.getClientRects();
      var inLogo = !!n.parentElement.closest(".hl");
      for (var i = 0; i < rs.length; i++) if (rs[i].width && rs[i].height) rects.push(box(rs[i], inLogo));
    }
    var els = header.querySelectorAll("img,select,input,button,textarea,svg,i,a,.bi");
    // (box() keeps a "logo" flag: balls may hang over the logo, not over anything else)
    for (var j = 0; j < els.length; j++) {
      var e = els[j];
      if (e.closest(".xmas-corner,.xmas-garland,.xmas-badge,.xmas-frost")) continue;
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

  /* ---------- garland along the green menu bar ---------- */

  /*
   * The wire hangs in swags along the bottom edge of the green bar; bulbs hang from it.
   * Only the glow of each bulb is animated (opacity → runs on the GPU), the wire is one static SVG.
   * span = distance between wire anchor points, sag = how low the wire dips, perSpan = bulbs per swag.
   */
  var GARLANDS = {
    // A — dense warm mini globes under the bar (idea from the reference mock-up)
    a: {
      span: 76, sag: 6, perSpan: 2, wire: "#4a4236", wireW: 1.1, bulb: "mini", dim: 0.78,
      colors: ["#ffd25e"],
      glow: 30, dur: [1, 2.4],
    },
    // B — warm micro LEDs on a thin copper wire
    b: {
      span: 96, sag: 5, perSpan: 4, wire: "#9a6a33", wireW: 1, bulb: "led", dim: 0.78,
      colors: ["#fff1c1"],
      glow: 24, dur: [1, 2.6],
    },
    // C — festoon globe bulbs with filaments on a dark cable
    c: {
      span: 150, sag: 13, perSpan: 2, wire: "#1d1d1d", wireW: 2, bulb: "globe", dim: 0.78,
      colors: ["#ffc35a"],
      glow: 56, dur: [1.8, 3.2],
    },
    // D — retro coloured C7-style bulbs on a dark-green wire
    d: {
      span: 116, sag: 8, perSpan: 2, wire: "#1c3f1f", wireW: 1.6, bulb: "c7",
      colors: ["#ff4b4b", "#ffb21e", "#2fd67b", "#3e9bff", "#ff5cc8", "#ff7a2e"],
      glow: 44, dur: [1.2, 2.6],
    },
    // E — warm "rice" lights on a wire weaving along the top edge of the bar,
    //     pointing up and down (idea from the reference mock-up)
    e: {
      anchor: "top", wave: true,
      span: 110, sag: 4.5, perSpan: 2, wire: "#17361a", wireW: 1.3, bulb: "rice", dim: 0.78,
      colors: ["#ffe08a"],
      glow: 28, dur: [1, 2.2],
    },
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

  // dim = brightness (0..1) of the bulb when it is "off": darker glass, no white hot-spot
  function bulbSVG(kind, color, id, dim) {
    if (dim) {
      var svg = bulbSVG(kind, shade(color, dim), id, false);
      return svg.replace(/stop-color="#(fff[0-9a-f]*|ffffff|fff)"/gi, 'stop-color="' + shade(color, Math.min(1, dim + 0.15)) + '"')
        .replace(/fill="#fff"( opacity="[^"]*")?/g, 'fill="#fff" opacity=".25"')
        .replace("<svg ", '<svg class="xmas-bulb__off" ');
    }
    var s = '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ';
    if (kind === "c7") {
      return s + 'width="15" height="27" viewBox="0 0 12 22">' +
        '<defs><radialGradient id="' + id + '" cx="40%" cy="45%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/>' +
        '<stop offset=".35" stop-color="' + color + '"/><stop offset="1" stop-color="' + color + '" stop-opacity=".85"/></radialGradient></defs>' +
        '<rect x="3" y="0" width="6" height="6" rx="1" fill="#1c3f1f"/><rect x="3" y="1.6" width="6" height=".8" fill="#2f6231"/><rect x="3" y="3.4" width="6" height=".8" fill="#2f6231"/>' +
        '<path d="M6 5.6C9.8 7 11 11 10.2 14.6 9.4 18.4 7.4 21.2 6 21.6 4.6 21.2 2.6 18.4 1.8 14.6 1 11 2.2 7 6 5.6Z" fill="url(#' + id + ')"/>' +
        '<path d="M4.2 9.5C3.6 11 3.5 13 4 14.6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7" fill="none"/></svg>';
    }
    if (kind === "mini") {
      return s + 'width="10" height="15" viewBox="0 0 10 15">' +
        '<defs><radialGradient id="' + id + '" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fffdf2"/>' +
        '<stop offset=".5" stop-color="' + color + '"/><stop offset="1" stop-color="#e09a1c"/></radialGradient></defs>' +
        '<rect x="3.4" y="0" width="3.2" height="4" rx=".8" fill="#3b352c"/>' +
        '<circle cx="5" cy="9.6" r="4.6" fill="url(#' + id + ')"/><ellipse cx="3.6" cy="8.2" rx="1.1" ry="1.5" fill="#fff" opacity=".8"/></svg>';
    }
    if (kind === "rice") {
      return s + 'width="7" height="15" viewBox="0 0 7 15">' +
        '<defs><radialGradient id="' + id + '" cx="45%" cy="45%" r="60%"><stop offset="0" stop-color="#fffef5"/>' +
        '<stop offset=".55" stop-color="' + color + '"/><stop offset="1" stop-color="#f2b134"/></radialGradient></defs>' +
        '<rect x="2.3" y="0" width="2.4" height="4" rx=".7" fill="#17361a"/>' +
        '<ellipse cx="3.5" cy="9.2" rx="2.9" ry="5.2" fill="url(#' + id + ')"/><ellipse cx="2.6" cy="7.6" rx=".7" ry="1.6" fill="#fff" opacity=".85"/></svg>';
    }
    if (kind === "led") {
      return s + 'width="8" height="12" viewBox="0 0 6 9">' +
        '<rect x="2" y="0" width="2" height="3" rx=".6" fill="#7a5226"/>' +
        '<ellipse cx="3" cy="5.6" rx="2.4" ry="3" fill="' + color + '"/><ellipse cx="2.3" cy="4.7" rx=".8" ry="1" fill="#fff"/></svg>';
    }
    // globe
    return s + 'width="19" height="28" viewBox="0 0 16 24">' +
      '<defs><radialGradient id="' + id + '" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fff8e1" stop-opacity=".95"/>' +
      '<stop offset=".6" stop-color="' + color + '" stop-opacity=".8"/><stop offset="1" stop-color="#c98a2b" stop-opacity=".7"/></radialGradient></defs>' +
      '<rect x="5" y="0" width="6" height="6.5" rx="1.2" fill="#222"/><rect x="5" y="2.2" width="6" height=".9" fill="#3a3a3a"/>' +
      '<circle cx="8" cy="14.5" r="7.5" fill="url(#' + id + ')" stroke="#e8c98a" stroke-opacity=".5" stroke-width=".6"/>' +
      '<path d="M6.4 8 6.4 12.6 7.2 13.6 8 12.6 8.8 13.6 9.6 12.6 9.6 8" stroke="#ff9a1f" stroke-width=".9" fill="none" stroke-linejoin="round"/>' +
      '<ellipse cx="5.4" cy="11.6" rx="1.3" ry="2.2" fill="#fff" opacity=".55" transform="rotate(25 5.4 11.6)"/></svg>';
  }

  var garland = null; // { el, width, host }

  function greenBar() {
    var menu = document.querySelector("header #menu.hb");
    if (menu && menu.offsetHeight > 0) return menu;
    var mb = document.getElementById("mb_btn");
    if (mb && mb.offsetHeight > 0) return mb;
    return null;
  }

  function buildGarland(conf, width) {
    var el = document.createElement("div");
    el.className = "xmas-garland xmas-garland--" + conf.bulb;
    el.setAttribute("aria-hidden", "true");
    var rand = rng(20261224);
    // swags: every segment dips down; wave: segments alternate down / up
    var seg = conf.wave ? conf.span / 2 : conf.span;
    var n = Math.max(2, Math.round(width / seg));
    seg = width / n;
    var path = "M0 0";
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var dir = conf.wave && i % 2 ? -1 : 1;
      var depth = conf.sag * 2 * dir;
      var x0 = i * seg, xm = x0 + seg / 2, x1 = x0 + seg;
      path += " Q" + xm.toFixed(1) + " " + depth + " " + x1.toFixed(1) + " 0";
      var per = conf.wave ? Math.max(1, Math.round(conf.perSpan / 2)) : conf.perSpan;
      for (var k = 0; k < per; k++) {
        var t = (k + 0.5) / per + (rand() - 0.5) * 0.08;
        var x = x0 + seg * t;
        var y = 2 * t * (1 - t) * depth;
        var tilt = (Math.atan((2 * depth * (1 - 2 * t)) / seg) * 180) / Math.PI;
        // on a wave, bulbs on the upper arcs point up
        var turn = dir < 0 ? 180 : 0;
        var color = conf.colors[(i * per + k) % conf.colors.length];
        var b = document.createElement("span");
        b.className = "xmas-bulb";
        b.style.left = x.toFixed(1) + "px";
        b.style.top = (y - dir).toFixed(1) + "px";
        b.dataset.tilt = (tilt * 0.6 + (rand() - 0.5) * (conf.wave ? 40 : 14)).toFixed(1);
        b.dataset.turn = turn;
        b.style.setProperty("--tilt", +b.dataset.turn + +b.dataset.tilt + "deg");
        b.style.setProperty("--glow", color);
        b.style.setProperty("--glow-size", conf.glow + "px");
        b.style.setProperty("--tw-dur", (conf.dur[0] + rand() * (conf.dur[1] - conf.dur[0])).toFixed(2) + "s");
        b.style.setProperty("--tw-delay", (-rand() * conf.dur[1]).toFixed(2) + "s");
        b.innerHTML = '<span class="xmas-bulb__glow"></span>' +
          bulbSVG(conf.bulb, color, "xmasd" + ++uid, conf.dim || 0.55) +
          bulbSVG(conf.bulb, color, "xmasb" + ++uid, false).replace("<svg ", '<svg class="xmas-bulb__on" ');
        frag.appendChild(b);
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
    if (!bar || params.get("garland") === "off") bar = null;
    if (!bar) { if (garland) { garland.el.remove(); garland = null; } return; }
    var key = (params.get("garland") || CONFIG.garlandVariant).toLowerCase();
    var conf = GARLANDS[key] || GARLANDS[CONFIG.garlandVariant];
    // desktop: the bar is static inside the fixed <header>; phones: #mb_btn is positioned itself
    var host = getComputedStyle(bar).position === "static" ? document.querySelector("header") : bar;
    var width = Math.round(bar.getBoundingClientRect().width);
    if (!garland || garland.width !== width || garland.host !== host || garland.key !== key) {
      if (garland) garland.el.remove();
      var el = buildGarland(conf, width);
      host.insertBefore(el, host.firstChild);
      garland = { el: el, width: width, host: host, key: key };
      // pause the twinkle while the bar is off-screen (phones: the bar scrolls away)
      pauseOffscreen(bar, el, "xmas-paused");
    }
    var hr = host.getBoundingClientRect(), br = bar.getBoundingClientRect();
    garland.el.style.left = Math.round(br.left - hr.left) + "px";
    garland.el.style.top = Math.round((conf.anchor === "top" ? br.top : br.bottom) - hr.top) + "px";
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
      b.style.setProperty("--tilt", +b.dataset.turn + +b.dataset.tilt + "deg");
      if (!hits(b)) continue;
      b.style.setProperty("--tilt", 180 - +b.dataset.turn + +b.dataset.tilt + "deg");
      if (hits(b)) b.style.display = "none";
    }
  }

  /* ---------- snowfall over the hero banner ---------- */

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


  /* ---------- festive badge on the banner ---------- */

  /*
   * One small overlay inside #home-slider (not inside the Owl slides, so the carousel never
   * copies or moves it). Desktop: in the top-right sky, free on every slide. Tablets: compact,
   * in the corner. Phones: in the empty strip above the banner. Clicks pass through.
   */
  var BOW_SVG =
    '<svg class="xmas-badge__bow" viewBox="0 0 64 48" aria-hidden="true">' +
    '<defs><linearGradient id="xbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8323f"/>' +
    '<stop offset="1" stop-color="#9c0f1c"/></linearGradient></defs>' +
    '<path d="M30 22 L18 46 L24 44 L27 48 L33 24Z M34 22 L46 46 L40 44 L37 48 L31 24Z" fill="#a8101d"/>' +
    '<path d="M31 21 C22 4 4 2 6 14 C8 24 22 25 31 23Z M33 21 C42 4 60 2 58 14 C56 24 42 25 33 23Z" fill="url(#xbw)"/>' +
    '<path d="M29 20 C22 10 12 8 11 13 M35 20 C42 10 52 8 53 13" stroke="#ff8a8f" stroke-width="1.4" fill="none" opacity=".7"/>' +
    '<rect x="27" y="17" width="10" height="10" rx="3.5" fill="#c41626"/>' +
    '<rect x="29" y="18.5" width="4" height="3" rx="1.5" fill="#ff9aa0" opacity=".6"/></svg>';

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

  function buildBadge(kind) {
    var el = document.createElement("div");
    el.className = "xmas-badge xmas-badge--" + kind;
    el.setAttribute("aria-hidden", "true"); // decoration; the greeting is not page content
    var year = '<span class="xmas-badge__year"><i>✦</i> ' + newYear() + ' <i>✦</i></span>';
    var words =
      '<span class="xmas-badge__title">' + CONFIG.badgeTitle + "</span>" +
      '<span class="xmas-badge__text">' + CONFIG.badgeText + "</span>";
    if (kind === "c") {
      el.innerHTML = '<div class="xmas-badge__card">' + BOW_SVG + words + year + "</div>";
    } else if (kind === "b") {
      el.innerHTML =
        '<div class="xmas-badge__ribbon"><img class="xmas-badge__sprig" src="' + BASE + BRANCH.src + '" alt="">' +
        '<span class="xmas-badge__ball"></span>' + words + year + "</div>";
    } else {
      el.innerHTML =
        '<span class="xmas-badge__string"></span>' +
        '<div class="xmas-badge__swing"><div class="xmas-badge__tag">' + words + year + "</div></div>";
    }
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
    var kind = params.get("badge") || CONFIG.badgeVariant;
    if (!slider || !/^[abc]$/.test(kind)) return;
    loadScriptFont(CONFIG.badgeTitle + CONFIG.badgeText + "0123456789");
    badgeEl = buildBadge(kind);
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


  /* ---------- holly berries (variant D) ---------- */

  function berriesSVG(seed) {
    var id = "xmasb" + ++uid;
    var turn = [-20, 15, -5][seed % 3];
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ff7b6b"/>' +
      '<stop offset=".5" stop-color="#d0182a"/><stop offset="1" stop-color="#7a0612"/></radialGradient></defs>' +
      '<g transform="rotate(' + turn + ' 24 24)">' +
      // two holly leaves
      '<path d="M24 22 C18 14 10 13 4 15 C7 17 6 19 9 20 C8 22 10 23 12 23 C11 25 14 26 16 25 C18 26 21 25 24 22Z" fill="#1f5d2a"/>' +
      '<path d="M24 22 C17 19 10 18 5 16" stroke="#3f8a45" stroke-width=".9" fill="none"/>' +
      '<path d="M24 22 C30 14 38 13 44 15 C41 17 42 19 39 20 C40 22 38 23 36 23 C37 25 34 26 32 25 C30 26 27 25 24 22Z" fill="#256b30"/>' +
      '<path d="M24 22 C31 19 38 18 43 16" stroke="#4b9850" stroke-width=".9" fill="none"/>' +
      // berries
      '<circle cx="19" cy="27" r="6" fill="url(#' + id + ')"/><circle cx="29" cy="27.5" r="5.6" fill="url(#' + id + ')"/>' +
      '<circle cx="24" cy="34" r="6.2" fill="url(#' + id + ')"/>' +
      '<g fill="#fff" opacity=".8"><ellipse cx="17" cy="25" rx="1.6" ry="1"/><ellipse cx="27.3" cy="25.6" rx="1.5" ry=".9"/>' +
      '<ellipse cx="22" cy="31.8" rx="1.7" ry="1"/></g>' +
      '<g fill="#3a0a0a" opacity=".55"><circle cx="19.8" cy="31.6" r=".8"/><circle cx="29.6" cy="31.6" r=".7"/><circle cx="24.6" cy="38.8" r=".8"/></g>' +
      "</g></svg>";
  }

  // A small pine cone: overlapping scales on a brown body.
  function coneSVG(seed) {
    var id = "xmasc" + ++uid, scales = "";
    for (var row = 0; row < 7; row++) {
      var y = 8 + row * 6.2, n = row % 2 ? 3 : 4, half = 9 - Math.abs(row - 3) * 1.3;
      for (var i = 0; i < n; i++) {
        var x = 20 - half + ((i + (row % 2 ? 1 : 0.5)) * (half * 2)) / (n + (row % 2 ? 1 : 0));
        scales += '<path d="M' + (x - 4).toFixed(1) + " " + y + " Q" + x.toFixed(1) + " " + (y + 9) + " " + (x + 4).toFixed(1) + " " + y + ' Z"/>';
      }
    }
    return '<svg viewBox="0 0 40 56" aria-hidden="true" focusable="false"><defs><linearGradient id="' + id +
      '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3415"/><stop offset=".45" stop-color="#9b6331"/>' +
      '<stop offset="1" stop-color="#4a2a10"/></linearGradient></defs>' +
      '<rect x="18.5" y="0" width="3" height="7" rx="1.2" fill="#4a3a20"/>' +
      '<ellipse cx="20" cy="29" rx="11" ry="24" fill="url(#' + id + ')"/>' +
      '<g fill="#b57a3f" stroke="#4a2a10" stroke-width=".7">' + scales + "</g></svg>";
  }

  /* ---------- snow caps with icicles (variant C) and sprigs on the menu bar (variant D) ---------- */

  var frost = [];

  // Soft wavy snow along a horizontal edge at y = base (px in the strip), icicles below it.
  // mound: how high the drift rises above the edge; drip: how far its lower edge sags.
  function snowCapSVG(W, H, base, mound, drip, icicles, seed) {
    var rand = rng(seed), id = "xmasi" + ++uid;
    var step = 16, n = Math.ceil(W / step) + 1, top = [], bot = [];
    for (var i = 0; i <= n; i++) {
      top.push([i * step, base - (mound ? 1 + rand() * mound : 0)]);
      bot.push([i * step, base + 1.5 + rand() * drip]);
    }
    function curve(pts) {
      var d = "";
      for (var i = 1; i < pts.length; i++) {
        var p = pts[i - 1], q = pts[i];
        d += " Q" + p[0] + " " + p[1].toFixed(1) + " " + ((p[0] + q[0]) / 2) + " " + ((p[1] + q[1]) / 2).toFixed(1);
      }
      return d;
    }
    var d = "M0 " + (mound ? top[0][1].toFixed(1) : -2) + (mound ? curve(top) : " L" + n * step + " -2") +
      " L" + n * step + " " + bot[n][1].toFixed(1) + curve(bot.slice().reverse()) + " Z";
    var ice = "";
    icicles.forEach(function (c) {
      var x = c.x, w = c.w, L = c.len, y = base + 1;
      ice += '<path d="M' + (x - w / 2) + " " + y + " L" + (x + w / 2) + " " + y +
        " Q" + (x + w * 0.18) + " " + (y + L * 0.55) + " " + x + " " + (y + L) +
        " Q" + (x - w * 0.22) + " " + (y + L * 0.5) + " " + (x - w / 2) + " " + y + 'Z"/>' +
        '<path d="M' + (x - w * 0.18) + " " + (y + 1) + " L" + (x - w * 0.05) + " " + (y + L * 0.7) +
        '" stroke="#fff" stroke-width="' + Math.max(0.6, w * 0.14) + '" stroke-linecap="round" opacity=".85" fill="none"/>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#d9ecfa" stop-opacity=".9"/>' +
      '<stop offset="1" stop-color="#a9cdea" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/>' +
      '<stop offset="1" stop-color="#e3eef8"/></linearGradient></defs>' +
      '<g class="xmas-ice" fill="url(#' + id + ')" stroke="rgba(110,150,195,.45)" stroke-width=".6">' + ice + "</g>" +
      '<path class="xmas-cap" d="' + d + '" fill="url(#' + id + 's)"/></svg>';
  }

  // Icicles at random spots (denser near the ends), shortened or dropped where they would
  // cover text, icons or fields. x0/y0: where the strip sits on the screen.
  function makeIcicles(W, x0, y0, rects, maxLen, seed) {
    var rand = rng(seed), out = [];
    for (var x = 8; x < W - 6; x += 9 + rand() * 16) {
      var edge = Math.min(x, W - x) / W; // 0 at the ends, .5 in the middle
      if (rand() > (edge < 0.12 ? 0.85 : 0.32)) continue;
      var len = 6 + rand() * maxLen * (edge < 0.12 ? 1 : 0.6), w = 4 + rand() * 5;
      var L = x0 + x - w / 2 - 3, R = x0 + x + w / 2 + 3;
      for (var j = 0; j < rects.length; j++) {
        var r = rects[j];
        if (r.left < R && r.right > L && r.bottom > y0 && r.top - 3 < y0 + len) len = Math.min(len, r.top - 3 - y0);
      }
      if (len >= 6) out.push({ x: Math.round(x), w: w, len: len });
    }
    return out;
  }


  // E: a fir rope draped in swags along the top edge, red bows where it is pinned.
  function swagSVG(W, H, swags, sag, phone) {
    var rand = rng(2412), cols = ["#173f20", "#1f5328", "#2a6733", "#3a7c3c", "#4f914b"];
    var paths = cols.map(function () { return ""; }), core = "", extras = "";
    var seg = W / swags, step = phone ? 2.6 : 2.2, needle = phone ? 6 : 8.5;
    for (var k = 0; k < swags; k++) {
      var x0 = k * seg;
      for (var x = 0; x <= seg; x += step) {
        var t = x / seg, y = 3 + sag * 4 * t * (1 - t), ang = Math.atan2(sag * 4 * (1 - 2 * t), seg);
        core += (x === 0 ? "M" : "L") + (x0 + x).toFixed(1) + " " + y.toFixed(1);
        for (var n = 0; n < 4; n++) {
          var a = ang + (n % 2 ? 1 : -1) * (0.5 + rand() * 0.9) + (rand() - 0.5) * 0.4 + (n > 1 ? Math.PI : 0);
          var L = needle * (0.6 + rand() * 0.5), sx = x0 + x + (rand() - 0.5) * 2, sy = y + (rand() - 0.5) * 2;
          paths[Math.floor(rand() * cols.length)] += "M" + sx.toFixed(1) + " " + sy.toFixed(1) +
            "l" + (Math.cos(a) * L).toFixed(1) + " " + (Math.sin(a) * L).toFixed(1);
        }
        if (rand() < 0.012) extras += '<circle cx="' + (x0 + x).toFixed(1) + '" cy="' + (y + 2).toFixed(1) + '" r="' + (phone ? 2 : 2.6) + '" fill="#c8102e"/>';
      }
      // a small gold ball under the lowest point of each swag
      var bx = x0 + seg / 2, by = 3 + sag + (phone ? 7 : 10), br = phone ? 4 : 5.5;
      extras += '<line x1="' + bx + '" y1="' + (3 + sag) + '" x2="' + bx + '" y2="' + (by - br) + '" stroke="#b8902f" stroke-width="1"/>' +
        '<circle cx="' + bx + '" cy="' + by + '" r="' + br + '" fill="url(#xmasgold)"/>';
    }
    var g = '<path d="' + core + '" stroke="#2b2416" stroke-width="2.2" fill="none"/>';
    cols.forEach(function (c, i) { g += '<path d="' + paths[i] + '" stroke="' + c + '" stroke-width="1.1" stroke-linecap="round" fill="none"/>'; });
    var bows = "", bw = phone ? 24 : 34;
    for (var b = 0; b <= swags; b++) {
      var cx = Math.min(W - bw / 2, Math.max(bw / 2, b * seg));
      bows += '<svg x="' + (cx - bw / 2) + '" y="-3" width="' + bw + '" height="' + bw * 0.75 + '" viewBox="0 0 64 48">' +
        BOW_SVG.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "") + "</svg>";
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="xmasgold" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff3c4"/>' +
      '<stop offset=".45" stop-color="#e0a82e"/><stop offset="1" stop-color="#7d500e"/></radialGradient></defs>' +
      '<g class="xmas-swag">' + g + extras + "</g>" + bows + "</svg>";
  }

  // F: golden stars, silver snowflakes and little balls on strings of different length,
  // each hanging where it covers no text (strings fade over text via the mask).
  function hangingSVGs(W, hr, limit, rects, phone) {
    // a rebuilt ornament continues its swing where it was: the phase follows the page clock
    var clock = (window.performance ? performance.now() : 0) / 1000;
    var rand = rng(1712), html = "", gap = phone ? 58 : 104, kinds = ["star", "flake", "star", "ball", "flake"];
    for (var x = gap * 0.45, i = 0; x < W - 12; x += gap * (0.75 + rand() * 0.5), i++) {
      var kind = kinds[i % kinds.length];
      var sz = Math.round((phone ? 16 : 22) + rand() * (phone ? 5 : 9));
      var want = 18 + rand() * Math.max(10, limit - sz - 24), best = null;
      for (var L = 10; L + sz <= limit; L += 4) {
        var Lft = hr.left + x - sz / 2 - 5, Rt = hr.left + x + sz / 2 + 5, T = hr.top + L - 4, B = hr.top + L + sz + 4;
        var hit = rects.some(function (r) { return !r.logo && r.left < Rt && r.right > Lft && r.top < B && r.bottom > T; });
        if (!hit && (best === null || Math.abs(L - want) < Math.abs(best - want))) best = L;
      }
      if (best === null) continue;
      html += '<span class="xmas-swing xmas-hang" style="left:' + Math.round(x - sz / 2) + "px;width:" + sz + "px;height:" +
        (best + sz) + "px;--swing-dur:" + (3.6 + rand() * 2).toFixed(1) + "s;--swing-delay:-" + (rand() * 3 + clock).toFixed(2) + 's">' +
        ornamentSVG(kind, sz, best) + "</span>";
    }
    return html;
  }

  function ornamentSVG(kind, sz, L) {
    var c = sz / 2, y = L + c, id = "xmaso" + ++uid, shape;
    if (kind === "star") {
      var pts = [];
      for (var k = 0; k < 10; k++) {
        var r = k % 2 ? c * 0.42 : c * 0.98, a = -Math.PI / 2 + (k * Math.PI) / 5;
        pts.push((c + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1));
      }
      shape = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/>' +
        '<stop offset=".5" stop-color="#e2ac2c"/><stop offset="1" stop-color="#9a6a0c"/></linearGradient></defs>' +
        '<polygon points="' + pts.join(" ") + '" fill="url(#' + id + ')" stroke="#8a5d08" stroke-width=".6" stroke-linejoin="round"/>';
    } else if (kind === "flake") {
      var arms = "";
      for (var j = 0; j < 6; j++) {
        var an = (j * Math.PI) / 3, ca = Math.cos(an), sa = Math.sin(an), R = c * 0.95;
        arms += "M" + c + " " + y + "l" + (ca * R).toFixed(1) + " " + (sa * R).toFixed(1);
        [0.5, 0.75].forEach(function (f) {
          var px = c + ca * R * f, py = y + sa * R * f, bl = R * 0.25;
          [an + 0.8, an - 0.8].forEach(function (b) { arms += "M" + px.toFixed(1) + " " + py.toFixed(1) + "l" + (Math.cos(b) * bl).toFixed(1) + " " + (Math.sin(b) * bl).toFixed(1); });
        });
      }
      shape = '<path d="' + arms + '" stroke="#ffffff" stroke-width="' + Math.max(1.2, sz * 0.07) + '" stroke-linecap="round" fill="none" ' +
        'style="filter:drop-shadow(0 0 1.2px rgba(60,100,150,.9))"/>';
    } else {
      shape = '<defs><radialGradient id="' + id + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd0d0"/>' +
        '<stop offset=".45" stop-color="#cf2236"/><stop offset="1" stop-color="#650714"/></radialGradient></defs>' +
        '<rect x="' + (c - 2) + '" y="' + (L - 2) + '" width="4" height="4" rx="1" fill="#c9a24a"/>' +
        '<circle cx="' + c + '" cy="' + (y + 1) + '" r="' + (c * 0.8) + '" fill="url(#' + id + ')"/>';
    }
    return '<svg width="' + sz + '" height="' + (L + sz) + '" aria-hidden="true" focusable="false">' +
      '<line x1="' + c + '" y1="0" x2="' + c + '" y2="' + (L + (kind === "flake" ? 1 : 2)) + '" stroke="#b8902f" stroke-width="1"/>' + shape + "</svg>";
  }

  function strip(hostEl, left, top, W, H, html, cls) {
    var el = document.createElement("div");
    el.className = "xmas-frost " + cls;
    el.setAttribute("aria-hidden", "true");
    el.style.left = Math.round(left) + "px";
    el.style.top = Math.round(top) + "px";
    el.style.width = W + "px";
    el.style.height = H + "px";
    el.innerHTML = html;
    hostEl.insertBefore(el, hostEl.firstChild);
    frost.push(el);
    return el;
  }

  var frostKey = "";

  function renderFrost() {
    if (!/^[cdef]$/.test(BRANCH_KIND)) return;
    var header = document.querySelector("header");
    var bar = greenBar();
    var mb = document.getElementById("mb_btn");
    var rects = contentRects(header).concat(mb && !header.contains(mb) ? contentRects(mb) : []);
    var barHost = bar && (getComputedStyle(bar).position === "static" ? header : bar);
    // re-measured several times while the page settles: rebuild only if something moved,
    // otherwise the swinging ornaments would restart (a visible jerk)
    var round = function (r) { return [r.left, r.top, r.right, r.bottom].map(Math.round).join(","); };
    var key = window.innerWidth + "|" + (bar ? round(bar.getBoundingClientRect()) : "") + "|" + rects.map(round).join(";");
    if (key === frostKey && frost.length) return;
    frostKey = key;
    frost.forEach(function (el) { el.remove(); });
    frost = [];

    var phone = window.innerWidth < 768;

    if (BRANCH_KIND === "e") {
      var he = host(), her = he.getBoundingClientRect(), We = Math.round(her.width);
      var sag = phone ? 9 : 14, He = sag + 34;
      var el = strip(he, 0, 0, We, He, swagSVG(We, He, phone ? 4 : Math.max(3, Math.round(We / 330)), sag, phone), "xmas-frost--swag");
      updateMask(el, rects);
      return;
    }

    if (BRANCH_KIND === "f") {
      var hf = host(), hfr = hf.getBoundingClientRect(), Wf = Math.round(hfr.width);
      // hang inside the header, above the green bar (desktop) or inside the fixed top bar (phones)
      var limit = bar && header.contains(bar) && hf === header ? bar.getBoundingClientRect().top - hfr.top - 6 : hf.offsetHeight - 4;
      var el2 = strip(hf, 0, 0, Wf, Math.max(20, Math.round(limit)), hangingSVGs(Wf, hfr, limit, rects, phone), "xmas-frost--hang");
      updateMask(el2, rects);
      return;
    }

    if (BRANCH_KIND === "c") {
      // 1) along the very top of the page
      var h = host(), hr = h.getBoundingClientRect(), W = Math.round(hr.width);
      var ic = makeIcicles(W, hr.left, hr.top + 8, rects, 32, 1201);
      strip(h, 0, 0, W, 40, snowCapSVG(W, 40, 6, 0, 4, ic, 1301), "xmas-frost--top");
      // 2) along the top edge of the green menu bar
      if (bar) {
        var br = bar.getBoundingClientRect(), bh = barHost.getBoundingClientRect();
        var W2 = Math.round(br.width);
        var ic2 = makeIcicles(W2, br.left, br.top + 2, rects, 18, 1402);
        strip(barHost, br.left - bh.left, br.top - bh.top - 6, W2, 34, snowCapSVG(W2, 34, 6, 4, 3, ic2, 1502), "xmas-frost--bar");
      }
      return;
    }

    // D: fir sprigs with berries lying on the free ends of the green bar (desktop)
    if (!bar || bar.id === "mb_btn") return;
    var b = bar.getBoundingClientRect(), hb = barHost.getBoundingClientRect();
    var lo = b.right, hi = b.left;
    rects.forEach(function (r) {
      if (r.bottom > b.top && r.top < b.bottom) { lo = Math.min(lo, r.left); hi = Math.max(hi, r.right); }
    });
    [["left", lo - b.left], ["right", b.right - hi]].forEach(function (side) {
      var free = side[1] - 14;
      if (free < 70) return;
      var w = Math.min(190, free + 20), hgt = Math.round(w * 0.55);
      var html = '<img class="xmas-sprig" src="' + BASE + BRANCH.src + '" alt="" decoding="async">' +
        '<span class="xmas-berries xmas-berries--sprig">' + berriesSVG(side[0] === "left" ? 1 : 2) + "</span>";
      var left = side[0] === "left" ? b.left - hb.left : b.right - hb.left - w;
      var el = strip(barHost, left, b.top - hb.top + (b.height - hgt) / 2, w, hgt, html, "xmas-frost--sprig xmas-frost--" + side[0]);
      el.style.setProperty("--sprig-w", w + "px");
    });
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
    if (!h || !/^[abd]$/.test(BRANCH_KIND)) return;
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
  // in its own space of TREE.w x TREE.h units; CSS scales it (--s) for each screen width.
  var TREE_KIND = (params.get("tree") || CONFIG.treeVariant || "off").toLowerCase();
  // 1: wider lower branches for the big full-height tree; 2: a slimmer tree under the icons
  var TREE = TREE_KIND === "2"
    ? { w: 260, h: 350, cx: 130, len0: 32, grow: 10.6, spread: 80 }
    : { w: 330, h: 350, cx: 165, len0: 34, grow: 13.8, spread: 107 };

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

  // a sagging string of warm mini bulbs from point a to point b, like garland A
  function treeLights(a, b, sag, count, rand, wires) {
    var conf = GARLANDS.a, frag = document.createDocumentFragment();
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag * 2;
    wires.push("M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
    for (var i = 0; i < count; i++) {
      var s = (i + 0.5) / count, q = 1 - s;
      var x = q * q * a.x + 2 * q * s * mx + s * s * b.x;
      var y = q * q * a.y + 2 * q * s * my + s * s * b.y;
      var el = document.createElement("span");
      el.className = "xmas-bulb";
      el.style.left = x.toFixed(1) + "px";
      el.style.top = (y - 1).toFixed(1) + "px";
      el.style.setProperty("--tilt", ((rand() - 0.5) * 24).toFixed(1) + "deg");
      el.style.setProperty("--glow", conf.colors[0]);
      el.style.setProperty("--glow-size", conf.glow + "px");
      el.style.setProperty("--tw-dur", (conf.dur[0] + rand() * (conf.dur[1] - conf.dur[0])).toFixed(2) + "s");
      el.style.setProperty("--tw-delay", (-rand() * conf.dur[1]).toFixed(2) + "s");
      el.innerHTML = '<span class="xmas-bulb__glow"></span>' +
        bulbSVG(conf.bulb, conf.colors[0], "xmasd" + ++uid, conf.dim) +
        bulbSVG(conf.bulb, conf.colors[0], "xmasb" + ++uid, false).replace("<svg ", '<svg class="xmas-bulb__on" ');
      frag.appendChild(el);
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
    inner.className = "xmas-tree__in xmas-garland--mini";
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

  // Placement and size are plain CSS (xmas.css): bottom right of the footer, per screen width.
  function renderTree() {
    var footer = document.querySelector("footer");
    if (!footer || (TREE_KIND !== "1" && TREE_KIND !== "2")) return;
    var tree = buildTree();
    tree.className += " xmas-tree--" + TREE_KIND;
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
    document.documentElement.classList.add("xmas-on");
    // phones: the header scrolls away - its swinging balls stop meanwhile
    pauseOffscreen(document.querySelector("header"), document.documentElement, "xmas-header-off");
    render();
    renderFrost();
    renderGarland();
    startSnow();
    renderBadge();
    renderTree();
    var t;
    window.addEventListener("resize", function () {
      clearTimeout(t);
      t = setTimeout(function () { render(); renderFrost(); renderGarland(); placeBadge(); }, 150);
    });
    // text can still move after start: web fonts, call-tracking phone numbers, lazy images
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshMasks);
    window.addEventListener("load", function () { refreshMasks(); renderFrost(); renderGarland(); placeBadge(); });
    setTimeout(function () { refreshMasks(); renderFrost(); placeBadge(); }, 1500);
    setTimeout(function () { refreshMasks(); renderFrost(); placeBadge(); }, 4000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
