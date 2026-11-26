// Willow House — chart builders.
// One job: charts. Every chart is hand-built inline SVG from the numbers
// it is given — no library, no network. Each builder returns an SVG string
// the views drop into the page.
(function () {
  "use strict";

  var PALETTE = [
    "#1d4a38", "#d96c3f", "#7ba05b", "#c9a227", "#5b7fa6",
    "#8e6fb8", "#c96f8e", "#4a9b8e", "#a67c52", "#6b7c6e"
  ];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Donut: one slice per category with a value, drawn on a cream disc so
  // the dark-green slice stays visible. `parts` is [{label, value, color}].
  // The centre shows the total the slices add up to.
  function donut(parts, total, size) {
    size = size || 240;
    var cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r * 0.62;
    var start = -Math.PI / 2;
    var paths = "";
    parts.forEach(function (p, i) {
      if (p.value <= 0) return;
      var frac = p.value / total;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var ix1 = cx + inner * Math.cos(end), iy1 = cy + inner * Math.sin(end);
      var ix2 = cx + inner * Math.cos(start), iy2 = cy + inner * Math.sin(start);
      var color = p.color || PALETTE[i % PALETTE.length];
      paths += '<path d="M ' + x1.toFixed(1) + " " + y1.toFixed(1) +
        " A " + r + " " + r + " 0 " + large + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) +
        " L " + ix1.toFixed(1) + " " + iy1.toFixed(1) +
        " A " + inner + " " + inner + " 0 " + large + " 0 " + ix2.toFixed(1) + " " + iy2.toFixed(1) +
        ' Z" fill="' + color + '"><title>' + esc(p.label) + " — " +
        window.WillowData.money(p.value) + "</title></path>";
      start = end;
    });
    var money = window.WillowData.money;
    return '<svg viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Spending by category, total ' +
      money(total) + '" width="' + size + '" height="' + size + '">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 8) + '" fill="#fffdf6"/>' + paths +
      '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" fill="#5c6f66">Spent in total</text>' +
      '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="21" font-weight="700" fill="#22302a">' +
      money(total) + "</text></svg>";
  }

  // Vertical bars for the six-month income-vs-spending trend. Each month
  // gets an income bar (sage) and a spending bar (terracotta).
  function trendBars(history, width, height) {
    width = width || 560; height = height || 220;
    var padL = 8, padB = 26, padT = 12;
    var max = 0;
    history.forEach(function (h) { max = Math.max(max, h.income, h.spent); });
    max = Math.ceil(max / 1000) * 1000;
    var slot = (width - padL * 2) / history.length;
    var barW = Math.min(26, (slot - 18) / 2);
    var out = '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Monthly income versus spending for six months" width="100%" height="' + height + '">';
    history.forEach(function (h, i) {
      var x = padL + i * slot + (slot - barW * 2 - 6) / 2;
      var ih = (h.income / max) * (height - padB - padT);
      var sh = (h.spent / max) * (height - padB - padT);
      var yBase = height - padB;
      out += '<rect x="' + x.toFixed(1) + '" y="' + (yBase - ih).toFixed(1) + '" width="' + barW + '" height="' + ih.toFixed(1) +
        '" rx="3" fill="#7ba05b"><title>' + esc(h.month) + " income " + window.WillowData.money(h.income) + "</title></rect>";
      out += '<rect x="' + (x + barW + 6).toFixed(1) + '" y="' + (yBase - sh).toFixed(1) + '" width="' + barW + '" height="' + sh.toFixed(1) +
        '" rx="3" fill="#d96c3f"><title>' + esc(h.month) + " spent " + window.WillowData.money(h.spent) + "</title></rect>";
      out += '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" font-size="12" fill="#5c6f66">' +
        esc(h.month) + "</text>";
    });
    return out + "</svg>";
  }

  // A progress ring for one savings jar: `pct` is 0..1 of the target.
  function ring(pct, size, color) {
    size = size || 96;
    var r = (size - 12) / 2, c = 2 * Math.PI * r;
    var shown = Math.max(0, Math.min(1, pct));
    var off = c * (1 - shown);
    var pctText = Math.round(shown * 100) + "%";
    return '<svg viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="' + pctText + ' of goal saved" width="' + size + '" height="' + size + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#e7dfcd" stroke-width="10"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (color || "#1d4a38") +
      '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) +
      '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/>' +
      '<text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-size="17" font-weight="700" fill="#22302a">' + pctText + "</text></svg>";
  }

  // A horizontal envelope bar: spent against assigned, terracotta past 100%.
  function envelopeBar(spent, assigned) {
    var pct = assigned > 0 ? (spent / assigned) * 100 : 0;
    var width = Math.min(100, pct);
    var over = pct > 100;
    var color = over ? "#b3402a" : "#1d4a38";
    return '<div class="envbar" role="img" aria-label="' + Math.round(pct) + '% of envelope spent">' +
      '<div class="envbar-fill' + (over ? " over" : "") + '" style="width:' + width.toFixed(1) + "%;background:" + color + '"></div></div>';
  }

  window.WillowCharts = {
    palette: PALETTE,
    donut: donut,
    trendBars: trendBars,
    ring: ring,
    envelopeBar: envelopeBar,
    esc: esc
  };
})();
