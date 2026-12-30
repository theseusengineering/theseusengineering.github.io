/* TurboMap tide engine: harmonic tide prediction, offline, no dependencies.
 *
 * Data: window.TURBO_TIDES (layers/tides_ref.js). Each port either has its own
 * harmonic constants (port.constituents + port.z0_m) or is a secondary port defined by
 * offsets from another port (port.ref, default the reference): hw_dt_min, lw_dt_min,
 * height_ratio, height_offset_m.
 *
 * Harmonic method (standard, Schureman 1958 / Foreman 1977):
 *   h(t) = Z0 + sum_k f_k(t) * H_k * cos( V_k(t) + u_k(t) - G_k )
 *   H_k, G_k : amplitude (m) and Greenwich phase lag (deg, relative to UTC; "G", not local "g").
 *   V_k(t)   : equilibrium argument = d1*tau + d2*s + d3*h + d4*p + d6*p1 + phase offset
 *              (Doodson numbers d), tau = 15*UT_hours + h - s (mean lunar time).
 *   s, h, p, N, p1: mean longitudes of moon, sun, lunar perigee, lunar ascending node and
 *              solar perigee (Meeus polynomials in Julian centuries from J2000).
 *   f, u     : nodal amplitude factor and phase correction (Schureman's formulas from the
 *              inclination I of the lunar orbit to the equator and the angles nu, xi, nu', 2nu'').
 *              Recomputed every day, so predictions stay correct across the 18.61-yr node cycle.
 * Extrema are found by sampling every 10 min and refining where dh/dt changes sign
 * (bisection on the analytic derivative, ~1 s precision).
 *
 * Secondary (offset) ports: the reference's high/low events are shifted by hw_dt_min /
 * lw_dt_min and heights mapped h_port = height_ratio * h_ref + height_offset_m. The curve between
 * events is the reference curve time-warped with the shift interpolated linearly between
 * neighbouring events, then resampled.
 *
 * API (all times are Date or ms; results use Date objects, heights in metres above port.datum):
 *   TurboTides.ports()                         -> array of port objects
 *   TurboTides.getPort(id)                     -> port object or null
 *   TurboTides.nearestPort(lat, lon)           -> {port, km} (straight-line; see port.covers)
 *   TurboTides.predict(port, start, end, step) -> [{t: Date, h: m}]  (step minutes, default 10)
 *   TurboTides.extrema(port, start, end)       -> [{type: 'high'|'low', t: Date, h: m}]
 *   TurboTides.heightAt(port, t)               -> m
 *   `port` may be a port object or its id string.
 */
(function (root) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI, HOUR = 3600000, DAY = 86400000;

  // name: [Doodson numbers (tau, s, h, p, N', p1), phase offset deg, nodal type]
  var CONST = {
    SA: [[0, 0, 1, 0, 0, -1], 0, '1'], SSA: [[0, 0, 2, 0, 0, 0], 0, '1'],
    MM: [[0, 1, 0, -1, 0, 0], 0, 'Mm'], MSF: [[0, 2, -2, 0, 0, 0], 0, 'MSf'], MF: [[0, 2, 0, 0, 0, 0], 0, 'Mf'],
    '2Q1': [[1, -3, 0, 2, 0, 0], 270, 'O1'], Q1: [[1, -2, 0, 1, 0, 0], 270, 'O1'], RHO1: [[1, -2, 2, -1, 0, 0], 270, 'O1'],
    O1: [[1, -1, 0, 0, 0, 0], 270, 'O1'], P1: [[1, 1, -2, 0, 0, 0], 270, '1'], K1: [[1, 1, 0, 0, 0, 0], 90, 'K1'],
    J1: [[1, 2, 0, -1, 0, 0], 90, 'J1'], OO1: [[1, 3, 0, 0, 0, 0], 90, 'OO1'],
    EPS2: [[2, -3, 2, 1, 0, 0], 0, 'M2'], '2N2': [[2, -2, 0, 2, 0, 0], 0, 'M2'], MU2: [[2, -2, 2, 0, 0, 0], 0, 'M2'],
    N2: [[2, -1, 0, 1, 0, 0], 0, 'M2'], NU2: [[2, -1, 2, -1, 0, 0], 0, 'M2'], M2: [[2, 0, 0, 0, 0, 0], 0, 'M2'],
    LDA2: [[2, 1, -2, 1, 0, 0], 180, 'M2'], L2: [[2, 1, 0, -1, 0, 0], 180, 'L2'], T2: [[2, 2, -3, 0, 0, 1], 0, '1'],
    S2: [[2, 2, -2, 0, 0, 0], 0, '1'], R2: [[2, 2, -1, 0, 0, -1], 180, '1'], K2: [[2, 2, 0, 0, 0, 0], 0, 'K2'],
    M3: [[3, 0, 0, 0, 0, 0], 180, 'M3'], MN4: [[4, -1, 0, 1, 0, 0], 0, 'M2^2'], M4: [[4, 0, 0, 0, 0, 0], 0, 'M2^2'],
    MS4: [[4, 2, -2, 0, 0, 0], 0, 'M2'], S4: [[4, 4, -4, 0, 0, 0], 0, '1'], M6: [[6, 0, 0, 0, 0, 0], 0, 'M2^3']
  };
  var ALIAS = { MI2: 'MU2', NI2: 'NU2', LM2: 'LDA2', EP2: 'EPS2', LAMBDA2: 'LDA2' };
  // deg per Julian century: s, h, p, N, p1
  var RATE = [481267.88123421, 36000.76983, 4069.0137287, -1934.136261, 1.71946];

  function args(ms) {
    var T = (ms / DAY + 2440587.5 - 2451545.0) / 36525;
    var s = 218.3164477 + RATE[0] * T, h = 280.46646 + RATE[1] * T, p = 83.3532465 + RATE[2] * T;
    var N = 125.04452 + RATE[3] * T, p1 = 282.93735 + RATE[4] * T;
    var hours = ((ms / HOUR) % 24 + 24) % 24;
    return { tau: 15 * hours + h - s, s: s, h: h, p: p, N: N, p1: p1 };
  }

  function speedOf(d) {   // deg per hour from Doodson numbers
    var c = 36525 * 24, rs = RATE[0] / c, rh = RATE[1] / c, rp = RATE[2] / c, rN = RATE[3] / c, rp1 = RATE[4] / c;
    return d[0] * (15 + rh - rs) + d[1] * rs + d[2] * rh + d[3] * rp - d[4] * rN + d[5] * rp1;
  }

  var nodalCache = {};
  function nodal(ms) {   // Schureman nodal factors, cached per UTC day
    var key = Math.floor(ms / DAY);
    if (nodalCache[key]) return nodalCache[key];
    var a = args((key + 0.5) * DAY), N = a.N * D2R, w = 23.452 * D2R, i = 5.145 * D2R;
    var I = Math.acos(Math.cos(i) * Math.cos(w) - Math.sin(i) * Math.sin(w) * Math.cos(N));
    var nu = Math.asin(Math.sin(i) * Math.sin(N) / Math.sin(I));
    var Nw = Math.atan2(Math.sin(N), Math.cos(N));
    var xi = Nw - nu - 2 * Math.atan(Math.sin((w - i) / 2) / Math.sin((w + i) / 2) * Math.tan(Nw / 2));
    var s2I = Math.sin(2 * I), sI = Math.sin(I), cI2 = Math.cos(I / 2);
    var nup = Math.atan2(s2I * Math.sin(nu), s2I * Math.cos(nu) + 0.3347);
    var nupp2 = Math.atan2(sI * sI * Math.sin(2 * nu), sI * sI * Math.cos(2 * nu) + 0.0727);
    var fM2 = Math.pow(cI2, 4) / 0.9154, uM2 = 2 * xi - 2 * nu;
    var P = a.p * D2R - xi, t2 = Math.pow(Math.tan(I / 2), 2);
    var invRa = Math.sqrt(1 - 12 * t2 * Math.cos(2 * P) + 36 * t2 * t2);
    var Rl = Math.atan2(Math.sin(2 * P), 1 / (6 * t2) - Math.cos(2 * P));
    var r = {
      '1': [1, 0],
      M2: [fM2, uM2 * R2D], 'M2^2': [fM2 * fM2, 2 * uM2 * R2D], 'M2^3': [fM2 * fM2 * fM2, 3 * uM2 * R2D],
      M3: [Math.pow(cI2, 6) / 0.8758, (3 * xi - 3 * nu) * R2D], MSf: [fM2, -uM2 * R2D],
      O1: [sI * cI2 * cI2 / 0.38, (2 * xi - nu) * R2D],
      K1: [Math.sqrt(0.8965 * s2I * s2I + 0.6001 * s2I * Math.cos(nu) + 0.1006), -nup * R2D],
      K2: [Math.sqrt(19.0444 * Math.pow(sI, 4) + 2.7702 * sI * sI * Math.cos(2 * nu) + 0.0981), -nupp2 * R2D],
      J1: [s2I / 0.7214, -nu * R2D], OO1: [sI * Math.pow(Math.sin(I / 2), 2) / 0.0164, (-2 * xi - nu) * R2D],
      Mf: [sI * sI / 0.1578, -2 * xi * R2D], Mm: [(2 / 3 - sI * sI) / 0.5021, 0],
      L2: [fM2 * invRa, (2 * xi - 2 * nu - Rl) * R2D]
    };
    nodalCache[key] = r;
    return r;
  }

  // ---------- harmonic evaluation ----------
  function compile(port) {
    if (port._c) return port._c;
    var list = [];
    (port.constituents || []).forEach(function (c) {
      var nm = ALIAS[c.name] || c.name, def = CONST[nm];
      if (!def) { if (root.console) console.warn('TurboTides: unknown constituent ' + c.name); return; }
      list.push({ d: def[0], off: def[1], typ: def[2], A: c.amp_m, G: c.phase_deg, w: speedOf(def[0]) * D2R / HOUR });
    });
    Object.defineProperty(port, '_c', { value: list, enumerable: false, configurable: true });
    return list;
  }

  function harm(port, ms, deriv) {   // height (m) or dh/dt (m per ms)
    var list = compile(port), a = args(ms), nod = nodal(ms), sum = deriv ? 0 : (port.z0_m || 0);
    for (var k = 0; k < list.length; k++) {
      var c = list[k], d = c.d, fu = nod[c.typ];
      var V = d[0] * a.tau + d[1] * a.s + d[2] * a.h + d[3] * a.p - d[4] * a.N + d[5] * a.p1 + c.off;
      var ph = (V + fu[1] - c.G) * D2R;
      sum += deriv ? -fu[0] * c.A * c.w * Math.sin(ph) : fu[0] * c.A * Math.cos(ph);
    }
    return sum;
  }

  function harmExtrema(port, t0, t1) {
    var step = 10 * 60000, out = [], prev = harm(port, t0, true);
    for (var t = t0 + step; t <= t1 + step; t += step) {
      var cur = harm(port, t, true);
      if ((prev > 0 && cur <= 0) || (prev < 0 && cur >= 0)) {
        var a = t - step, b = t, fa = prev;
        for (var it = 0; it < 22; it++) {
          var m = (a + b) / 2, fm = harm(port, m, true);
          if ((fa > 0) === (fm > 0)) { a = m; fa = fm; } else { b = m; }
        }
        var tm = Math.round((a + b) / 2);
        if (tm >= t0 && tm < t1) out.push({ type: prev > 0 ? 'high' : 'low', t: new Date(tm), h: harm(port, tm, false) });
      }
      prev = cur;
    }
    return out;
  }

  // ---------- secondary (offset) ports ----------
  function refOf(port) {
    var id = port.ref || (data().reference && data().reference.id);
    var r = getPort(id);
    if (!r || r === port) throw new Error('TurboTides: no reference for ' + port.id);
    return r;
  }
  function shiftMs(port, type) { return ((type === 'high' ? port.hw_dt_min : port.lw_dt_min) || 0) * 60000; }
  function mapH(port, h) { return (port.height_ratio == null ? 1 : port.height_ratio) * h + (port.height_offset_m || 0); }

  function offsetExtrema(port, t0, t1) {
    var pad = 8 * HOUR, ev = extremaMs(refOf(port), t0 - pad, t1 + pad);
    return ev.map(function (e) { return { type: e.type, t: new Date(+e.t + shiftMs(port, e.type)), h: mapH(port, e.h) }; })
      .filter(function (e) { return +e.t >= t0 && +e.t < t1; });
  }

  function offsetSeries(port, t0, t1, stepMs) {
    var ref = refOf(port), pad = 8 * HOUR;
    var ev = extremaMs(ref, t0 - pad - DAY / 2, t1 + pad + DAY / 2);
    var fine = Math.min(stepMs, 5 * 60000), warped = [];
    var j = 0;
    for (var tr = t0 - pad; tr <= t1 + pad; tr += fine) {
      while (j < ev.length - 1 && +ev[j + 1].t <= tr) j++;
      var sh;
      if (!ev.length) sh = 0;
      else if (tr <= +ev[0].t || j >= ev.length - 1) sh = shiftMs(port, ev[Math.min(j, ev.length - 1)].type);
      else {
        var e0 = ev[j], e1 = ev[j + 1], fr = (tr - e0.t) / (e1.t - e0.t);
        sh = shiftMs(port, e0.type) * (1 - fr) + shiftMs(port, e1.type) * fr;
      }
      warped.push([tr + sh, mapH(port, harmOrOffset(ref, tr))]);
    }
    var out = [], k = 0;
    for (var t = t0; t <= t1; t += stepMs) {
      while (k < warped.length - 2 && warped[k + 1][0] <= t) k++;
      var p = warped[k], q = warped[k + 1], f = (t - p[0]) / (q[0] - p[0]);
      out.push({ t: new Date(t), h: p[1] + (q[1] - p[1]) * f });
    }
    return out;
  }

  function harmOrOffset(port, ms) {   // height of a port at an instant (for refs, which are harmonic)
    if (port.constituents) return harm(port, ms, false);
    var s = offsetSeries(port, ms, ms + 1, 60000);
    return s[0].h;
  }

  // ---------- public ----------
  function data() { return root.TURBO_TIDES || { ports: [] }; }
  function toMs(d) { return d instanceof Date ? d.getTime() : (typeof d === 'number' ? d : new Date(d).getTime()); }
  function getPort(p) {
    if (p && typeof p === 'object') return p;
    var ports = data().ports || [];
    for (var i = 0; i < ports.length; i++) if (ports[i].id === p) return ports[i];
    return null;
  }
  function need(p) { var q = getPort(p); if (!q) throw new Error('TurboTides: unknown port ' + p); return q; }
  function extremaMs(port, t0, t1) { return port.constituents ? harmExtrema(port, t0, t1) : offsetExtrema(port, t0, t1); }

  var TurboTides = {
    version: '1.0',
    ports: function () { return (data().ports || []).slice(); },
    getPort: getPort,
    nearestPort: function (lat, lon) {
      var best = null, bd = Infinity, ports = data().ports || [];
      for (var i = 0; i < ports.length; i++) {
        var p = ports[i]; if (p.selectable === false) continue;
        var dLat = (p.lat - lat) * D2R, dLon = (p.lon - lon) * D2R;
        var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat * D2R) * Math.cos(p.lat * D2R) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        var km = 12742 * Math.asin(Math.sqrt(x));
        if (km < bd) { bd = km; best = p; }
      }
      return best ? { port: best, km: bd } : null;
    },
    predict: function (port, start, end, stepMinutes) {
      var p = need(port), t0 = toMs(start), t1 = toMs(end), st = Math.max(1, stepMinutes || 10) * 60000;
      if (!p.constituents) return offsetSeries(p, t0, t1, st);
      var out = [];
      for (var t = t0; t <= t1; t += st) out.push({ t: new Date(t), h: harm(p, t, false) });
      return out;
    },
    extrema: function (port, start, end) { return extremaMs(need(port), toMs(start), toMs(end)); },
    heightAt: function (port, t) { return harmOrOffset(need(port), toMs(t)); },
    _internal: { args: args, nodal: nodal, speedOf: speedOf, CONST: CONST, ALIAS: ALIAS }
  };
  root.TurboTides = TurboTides;
  if (typeof module !== 'undefined' && module.exports) module.exports = TurboTides;
})(typeof window !== 'undefined' ? window : globalThis);
