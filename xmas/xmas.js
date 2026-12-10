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
 *   ?xmas=force     show decor outside the season dates
 *   ?branch=a|b|off fir branches: a without cones, b with cones, off none
 *   ?garland=a..e|off garland style along the green menu bar
 *   ?badge=a..c     festive badge on the home-page banner (a: gift tag, b: ribbon, c: card)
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
    // garland style along the green menu bar: "a" | "b" | "c" | "d" | "e" (see GARLANDS)
    garlandVariant: "a",
    // festive badge on the home-page banner: "a" gift tag | "b" ribbon | "c" card | "" none
    badgeVariant: "a",
    badgeTitle: "З Новим роком",
    badgeText: "та Різдвом Христовим!",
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
    src: params.get("branch") === "b" ? "img/fir-branch-cones.svg" : "img/fir-branch.svg",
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
      if (!n.nodeValue.trim() || n.parentElement.closest(".xmas-corner,.xmas-garland,.xmas-badge,script,style")) continue;
      range.selectNodeContents(n);
      var rs = range.getClientRects();
      var inLogo = !!n.parentElement.closest(".hl");
      for (var i = 0; i < rs.length; i++) if (rs[i].width && rs[i].height) rects.push(box(rs[i], inLogo));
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
      if ("IntersectionObserver" in window) {
        // pause the twinkle while the bar is off-screen (phones: the bar scrolls away)
        new IntersectionObserver(function (en) {
          el.classList.toggle("xmas-paused", !en[0].isIntersecting);
        }).observe(bar);
      }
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
    if (!h || params.get("branch") === "off") return;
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
    renderGarland();
    startSnow();
    renderBadge();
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
