/* Shake Detective math. No page code in here, so test/run.js can check it in Node.
 *
 * Order tracking: the 3 accelerometer axes are re-sampled by wheel angle (from GPS speed and tire
 * size) instead of by time. A shake that happens once per wheel turn then lands on "order 1" at any
 * speed, and vibration that doesn't follow the wheels smears out.
 *
 * data = { a:{t,x,y,z} arrays (seconds, g), g:{t,v} arrays (seconds, m/s) }
 */
(function (root) {
  'use strict';
  const MPH = 0.44704, WIN = 6, HOP = 1, N = 4096;
  const O_STEP = 0.02, O_MAX = 7, F_STEP = 1, F_MAX = 60, V_STEP = 5, V_BINS = 18;
  const CONDS = ['steady', 'gas', 'coast', 'brake'];
  const MIN_WIN = 8, MIN_SNR = 5, MIN_G = 0.004;      // our own cutoffs, tuned on simulated drives only

  function tire(size) {
    const m = /(\d{3})\s*\/\s*(\d{2})\s*Z?R?\s*(\d{2})/i.exec(size || '');
    if (!m) return null;
    const d = (+m[3]) * 0.0254 + 2 * m[1] / 1000 * m[2] / 100;
    return { d, c: Math.PI * d };
  }

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let b = n >> 1;
      for (; j & b; b >>= 1) j ^= b;
      j ^= b;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, st = n / len;
      for (let k = 0; k < h; k++) {
        const c = COS[k * st], s = SIN[k * st];
        for (let i = k; i < n; i += len) {
          const p = i + h, a = re[p] * c - im[p] * s, b = re[p] * s + im[p] * c;
          re[p] = re[i] - a; im[p] = im[i] - b; re[i] += a; im[i] += b;
        }
      }
    }
  }
  const COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2);
  for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = -Math.sin(2 * Math.PI * i / N); }

  const lower = (arr, v) => { let a = 0, b = arr.length; while (a < b) { const m = (a + b) >> 1; if (arr[m] < v) a = m + 1; else b = m; } return a; };

  /* Power spectrum (peak g squared, 3 axes added) of samples i0..i1 against coordinate u (time or wheel
   * turns, increasing). Returns {p, du}: p[k] is at k*du cycles per unit of u. */
  function spectrum(a, i0, i1, u) {
    const M = N / 2, n = i1 - i0, span = u[n - 1] - u[0], step = span / (M - 1);
    const p = new Float64Array(N / 2);
    let wsum = 0;
    for (const ax of ['x', 'y', 'z']) {
      const s = a[ax];
      let mean = 0; for (let i = i0; i < i1; i++) mean += s[i]; mean /= n;
      const re = new Float64Array(N), im = new Float64Array(N);
      wsum = 0;
      for (let k = 0, j = 0; k < M; k++) {
        const q = u[0] + k * step;
        while (j < n - 2 && u[j + 1] < q) j++;
        const d = u[j + 1] - u[j], f = d > 0 ? Math.min(1, Math.max(0, (q - u[j]) / d)) : 0;
        const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (M - 1)); wsum += w;
        re[k] = w * (s[i0 + j] * (1 - f) + s[i0 + j + 1] * f - mean);
      }
      fft(re, im);
      for (let k = 0; k < p.length; k++) p[k] += re[k] * re[k] + im[k] * im[k];
    }
    const g = 4 / (wsum * wsum), du = 1 / (N * step), nyq = n / span;
    for (let k = 0; k < p.length; k++) {          // undo what straight-line interpolation takes off
      const r = Math.min(0.5, k * du / nyq) * Math.PI, sc = r > 1e-6 ? Math.sin(r) / r : 1;
      p[k] *= g / (sc * sc * sc * sc);
    }
    return { p, du, nyq: nyq / 2 };
  }
  const at = (s, f) => { const k = f / s.du, i = Math.floor(k), r = k - i; return i + 1 < s.p.length ? s.p[i] * (1 - r) + s.p[i + 1] * r : 0; };

  /* Speed and how it is changing between t0 and t1 -> condition, or null if GPS can't be trusted there */
  function driving(g, t0, t1) {
    let i0 = Math.max(0, lower(g.t, t0) - 1), i1 = Math.min(g.t.length, lower(g.t, t1) + 1);
    if (i1 - i0 < 3 || g.t[i0] > t0 || g.t[i1 - 1] < t1) return null;
    let st = 0, sv = 0, stt = 0, stv = 0, min = 1e9;
    const n = i1 - i0;
    for (let i = i0; i < i1; i++) {
      if (i > i0 && g.t[i] - g.t[i - 1] > 3) return null;
      const t = g.t[i] - t0; st += t; sv += g.v[i]; stt += t * t; stv += t * g.v[i]; min = Math.min(min, g.v[i]);
    }
    const slope = (n * stv - st * sv) / (n * stt - st * st) / MPH, mph = sv / n / MPH;
    if (min < 8 * MPH) return null;
    // a few seconds of braking inside a cruise or coast would blame the wheels for a brake shake: skip those
    if (slope >= -2.5) for (let i = i0 + 2; i < i1; i++) if ((g.v[i] - g.v[i - 2]) / (g.t[i] - g.t[i - 2]) / MPH < -2.8) return null;
    const cond = slope < -2.5 ? 'brake' : slope < -0.35 ? 'coast' : slope > 0.35 ? 'gas' : 'steady';
    return { cond, mph, slope, i0, i1 };
  }

  function turns(a, i0, i1, g, d, circ) {        // wheel turns since i0, integrating GPS speed
    const u = new Float64Array(i1 - i0);
    let j = d.i0;
    const v = t => { while (j < d.i1 - 2 && g.t[j + 1] < t) j++;
      const f = Math.min(1, Math.max(0, (t - g.t[j]) / (g.t[j + 1] - g.t[j]))); return g.v[j] * (1 - f) + g.v[j + 1] * f; };
    let pv = v(a.t[i0]);
    for (let i = i0 + 1; i < i1; i++) { const nv = v(a.t[i]); u[i - i0] = u[i - i0 - 1] + (pv + nv) / 2 * (a.t[i] - a.t[i - 1]) / circ; pv = nv; }
    return u;
  }

  const oN = Math.round(O_MAX / O_STEP) + 1, fN = F_MAX / F_STEP;
  const median = arr => { const s = Array.from(arr).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };

  /* One peak in an averaged order spectrum: strongest point between lo and hi against its surroundings */
  function peak(sp, lo, hi) {
    let bi = -1, b = 0;
    for (let i = Math.round(lo / O_STEP); i <= Math.round(hi / O_STEP) && i < oN; i++) if (sp[i] > b) { b = sp[i]; bi = i; }
    if (bi < 0) return { order: 0, g: 0, snr: 0 };
    const o = bi * O_STEP, near = [];
    for (let i = 0; i < oN; i++) { const d = Math.abs(i * O_STEP - o); if (d >= 0.2 && d <= 0.65 && i * O_STEP > 0.4 && sp[i] > 0) near.push(sp[i]); }
    const f = median(near);
    return { order: o, g: Math.sqrt(b), snr: f > 0 ? b / f : 0 };
  }
  const BAND = { 1: [0.94, 1.1], 2: [1.9, 2.16], 3: [2.86, 3.22] };  // a loaded tire rolls a bit shorter than its size says
  const isHit = (p, n) => n >= MIN_WIN && p.snr >= MIN_SNR && p.g >= MIN_G;

  function analyzeDrive(data, opt) {
    const a = data.a, g = data.g, circ = tire(opt.tire).c, wins = [];
    const T0 = a.t[0], T1 = a.t[a.t.length - 1];
    const heat = Array.from({ length: V_BINS }, () => ({ n: 0, p: new Float64Array(fN) }));
    const rate = (a.t.length - 1) / (T1 - T0);
    for (let t = T0; t + WIN <= T1; t += HOP) {
      const d = driving(g, t, t + WIN);
      if (!d) continue;
      const i0 = lower(a.t, t), i1 = lower(a.t, t + WIN), n = i1 - i0;
      if (n < 60 || n < rate * WIN * 0.8) continue;       // sensor dropped out
      const u = turns(a, i0, i1, g, d, circ);
      if (!(u[n - 1] > 5)) continue;
      const os = spectrum(a, i0, i1, u), op = new Float64Array(oN);
      const lim = Math.min(O_MAX, os.nyq * 0.9);
      for (let i = 0; i < oN; i++) if (i * O_STEP <= lim) for (let q = Math.max(0, (i - 0.5) * O_STEP); q <= (i + 0.5) * O_STEP; q += os.du / 2) op[i] = Math.max(op[i], at(os, q));
      const tm = new Float64Array(n); for (let i = 0; i < n; i++) tm[i] = a.t[i0 + i] - a.t[i0];
      const fs = spectrum(a, i0, i1, tm), b = Math.min(V_BINS - 1, Math.floor(d.mph / V_STEP));
      heat[b].n++;
      let rms = 0;
      for (let f = 0; f < fN; f++) {
        let m = 0; for (let q = f * F_STEP + 0.5; q < (f + 1) * F_STEP + 0.5; q += fs.du) m = Math.max(m, at(fs, q));
        if (f + 1 < fs.nyq * 0.95) { heat[b].p[f] += m; if (f >= 4) rms += m; }
      }
      wins.push({ t: t - T0, mph: d.mph, cond: d.cond, bin: b, op, rms });
    }
    const out = { mode: 'drive', secs: T1 - T0, rate, windows: wins.length, conds: {}, heat: null, match: {} };
    const avg = list => { const s = new Float64Array(oN); for (const w of list) for (let i = 0; i < oN; i++) s[i] += w.op[i] / list.length; return s; };
    const pk = list => { const s = avg(list), r = { n: list.length, s };
      for (const k of [1, 2, 3]) { r['o' + k] = peak(s, BAND[k][0], BAND[k][1]); r['o' + k].hit = isHit(r['o' + k], list.length); }
      r.mph = list.reduce((x, w) => x + w.mph, 0) / (list.length || 1);
      r.lo = Math.min(...list.map(w => w.mph)); r.hi = Math.max(...list.map(w => w.mph));
      return r; };
    for (const c of CONDS) { const l = wins.filter(w => w.cond === c); if (l.length) out.conds[c] = pk(l); }
    if (wins.length) { const all = wins.filter(w => w.cond !== 'brake'); if (all.length) out.all = pk(all); }

    // On the gas vs foot off, only at speeds where both were recorded
    const G = [], C = [];
    for (let b = 0; b < V_BINS; b++) {
      const x = wins.filter(w => w.bin === b && w.cond === 'gas'), y = wins.filter(w => w.bin === b && w.cond === 'coast');
      const m = Math.min(x.length, y.length); if (m < 3) continue;
      const pick = l => Array.from({ length: m }, (_, i) => l[Math.floor(i * l.length / m)]);
      G.push(...pick(x)); C.push(...pick(y));
    }
    if (G.length >= MIN_WIN) {
      const x = pk(G), y = pk(C), r = l => Math.sqrt(l.reduce((s, w) => s + w.rms, 0) / l.length);
      out.match = { n: G.length, gas: x, coast: y, total: r(G) / r(C) };
      delete x.s; delete y.s;
    }

    // Strongest peak that is NOT a whole number of wheel turns: engine or transmission territory
    for (const c of ['gas', 'steady', 'coast']) {
      const q = out.conds[c]; if (!q || q.n < MIN_WIN) continue;
      for (const [lo, hi] of [[1.3, 1.8], [2.3, 2.75], [3.35, 3.75], [4.4, 4.75], [5.5, 5.75], [6.6, 6.9]]) {
        const p = peak(q.s, lo, hi);
        // must be a real bump, not the shoulder of a wheel peak at the edge of the range
        if (isHit(p, q.n) && p.order > lo + 0.03 && p.order < hi - 0.03 && (!out.other || p.g > out.other.g)) out.other = Object.assign({ cond: c }, p);
      }
    }
    if (out.other) {      // same Hz at very different speeds = the phone mount, not the car's drivetrain
      const k = Math.round(out.other.order / O_STEP), l = wins.filter(w => w.cond === out.other.cond);
      const top = l.reduce((x, w) => w.op[k] > x.op[k] ? w : x), hz = out.other.order * top.mph * MPH / circ, seen = [];
      for (let b = 0; b < V_BINS; b++) { const h = heat[b]; if (h.n < 4) continue;
        const f = Math.round(hz) - 1; let m = 0; for (let q = f - 1; q <= f + 1; q++) m = Math.max(m, h.p[q] || 0);
        const near = []; for (let q = f - 7; q <= f + 7; q++) if (Math.abs(q - f) > 2 && h.p[q] > 0) near.push(h.p[q]);
        if (m > 6 * median(near)) seen.push(b); }
      if (seen.length > 1 && seen[seen.length - 1] - seen[0] >= 2) { out.buzz = hz; delete out.other; }
    }
    // Speed where the once-per-turn shake is worst
    let best = null;
    for (let b = 0; b < V_BINS; b++) { const l = wins.filter(w => w.bin === b && w.cond !== 'brake'); if (l.length < 4) continue;
      const p = peak(avg(l), BAND[1][0], BAND[1][1]); if (!best || p.g > best.g) best = { g: p.g, mph: b * V_STEP }; }
    out.worst = best;
    out.heat = heat.map(h => h.n ? Array.from(h.p, v => +Math.sqrt(v / h.n).toFixed(5)) : null);
    for (const c in out.conds) delete out.conds[c].s;
    if (out.all) delete out.all.s;
    out.diag = diagnoseDrive(out, opt);
    return out;
  }

  /* Turns the measurements into plain words. Part names here are general vibration theory, not a Honda spec. */
  function diagnoseDrive(o, opt) {
    const list = [], notes = [], c = o.conds, fwd = opt.drive !== 'rwd', m = o.match, circ = tire(opt.tire).c;
    const has = (k, n) => c[k] && c[k].n >= MIN_WIN && c[k]['o' + n].hit;
    const add = (id, title, why, check, g) => list.push({ id, title, why, check, g });
    if (o.windows < MIN_WIN) return { enough: false, list, notes: ['Not enough usable driving. It needs a GPS signal and at least 20 seconds above 10 mph.'] };

    const roll1 = ['steady', 'coast', 'gas'].filter(k => has(k, 1));
    const g1 = Math.max(0, ...roll1.map(k => c[k].o1.g));
    if (roll1.length) {
      const grows = m.n && m.gas.o1.hit && m.gas.o1.g > 1.6 * m.coast.o1.g;
      add('wheel', 'Something that turns with a wheel',
        'The car shakes once per wheel turn' + (o.worst ? ', worst around ' + o.worst.mph + ' to ' + (o.worst.mph + V_STEP) + ' mph.' : '.') + (grows ? ' It gets stronger on the gas, so an axle is possible too.' : ''),
        'Tire balance, a bent rim, a bulge or flat spot in a tire, a worn wheel bearing or hub. The phone can\'t say which wheel. Moving the front wheels to the back and testing again can: if the numbers change, it\'s a wheel or tire.', g1);
    }
    const g2 = Math.max(0, ...['steady', 'coast', 'gas'].filter(k => has(k, 2)).map(k => c[k].o2.g));
    if (g2 > 1.2 * g1) add('round', 'A tire or rim that isn\'t round', 'The car shakes twice per wheel turn, more than once per turn.', 'An oval tire or rim, or a shifted belt inside a tire. Balancing won\'t fix this one; ask for a road-force test.', g2);

    if (c.brake && c.brake.n >= 4 && c.brake.o1.snr >= 8 && c.brake.o1.g >= MIN_G) {
      const rest = Math.max(c.steady ? c.steady.o1.g : 0, c.coast ? c.coast.o1.g : 0);
      if (c.brake.o1.g > 1.8 * rest && (c.steady || c.coast)) add('brake', 'Brakes', 'The once-per-turn shake is much stronger while slowing down hard.', 'Uneven brake rotors are the usual reason.', c.brake.o1.g);
    }

    const tach = opt.rpm > 0 && opt.rpmMph > 0 ? opt.rpm / 60 / (opt.rpmMph * MPH / circ) : 0;   // engine turns per wheel turn
    const engName = x => { for (const [k, n] of [[1, 'once per engine turn'], [cylOrder(opt), 'the normal firing rate'], [0.5, 'half engine speed (one weak cylinder does this)']]) if (tach && Math.abs(x / (tach * k) - 1) < 0.035) return n; return null; };
    const g3cond = ['gas', 'steady'].find(k => has(k, 3));
    if (g3cond) {
      const p = c[g3cond].o3, eng = engName(p.order);
      const up = m.n ? m.gas.o3.g / Math.max(1e-6, m.coast.o3.g) : 0;
      if (m.n && m.gas.o3.hit && up >= 1.5) {
        add('cv', fwd ? 'Inner CV joint on an axle' : 'Inner CV joint or driveshaft',
          'The car shakes three times per wheel turn, and ' + up.toFixed(1) + ' times harder on the gas than coasting at the same speeds.',
          'Inner CV joint wear, or an axle not fully seated.' + (eng ? ' But your tach reading puts ' + eng + ' at this same rate, so it could be the engine instead. Run the parked test at that rpm to tell them apart.' : tach ? '' : ' The engine can shake at this same rate in top gear. Enter your tach reading below to check.'), m.gas.o3.g);
      } else if (!roll1.length || p.g > g1) {
        notes.push('There is a shake three times per wheel turn, but ' + (m.n ? 'it is about the same on and off the gas, so a tire is more likely than an axle.' : 'there wasn\'t enough on-the-gas and coasting at the same speeds to say if it\'s an axle.'));
      }
    }
    if (o.other) {
      const eng = engName(o.other.order);
      add('engine', eng ? 'Engine or its mounts' : 'Engine or transmission side',
        'There is a shake that isn\'t a whole number of wheel turns (' + o.other.order.toFixed(2) + ' per turn), so it isn\'t a wheel or tire.' + (eng ? ' It matches ' + eng + '.' : ''),
        'Engine mounts, a misfire, or the transmission.' + (eng || tach ? '' : ' Enter your tach reading below to see if it matches engine speed.') + ' The parked test helps here.', o.other.g);
    } else if (m.n && m.total > 1.5 && !list.some(x => x.id === 'cv')) {
      add('load', 'Something that only shakes under load', 'Overall vibration is ' + m.total.toFixed(1) + ' times stronger on the gas than coasting at the same speeds, but it doesn\'t follow the wheels.', 'Engine or transmission mounts, or a transmission shudder. Try the parked test next.', 0);
    }
    list.sort((x, y) => y.g - x.g);

    if (o.buzz) notes.push('Something buzzes at about ' + Math.round(o.buzz) + ' times a second no matter how fast the car goes. That is usually the phone or its mount rattling. Wedge it tighter and test again.');
    const w = k => c[k] ? c[k].n : 0;
    if (w('steady') + w('coast') < MIN_WIN) notes.push('Hardly any steady or coasting time, so a tire shake could be missed.');
    if (!m.n) notes.push('To compare on the gas with coasting, do both at the same speeds: speed up from 30 to 50, foot off back to 30, three times.');
    if (o.all && o.all.hi - o.all.lo < 10) notes.push('Speed only changed ' + Math.round(o.all.hi - o.all.lo) + ' mph. A phone mount that buzzes at one rate can fool the test; next time cover at least 15 mph of range.');
    if (o.rate < 90) notes.push('This phone\'s motion sensor only runs at ' + Math.round(o.rate) + ' readings a second, so fast shakes may be missed at higher speeds.');
    return { enough: true, list, notes, tach };
  }
  const cylOrder = opt => (opt.cyl || 4) / 2;

  function analyzePark(data, opt) {
    const a = data.a, S = 8, wins = [], T0 = a.t[0], T1 = a.t[a.t.length - 1], rate = (a.t.length - 1) / (T1 - T0);
    const st = 0.25, n = Math.floor(Math.min(90, rate * 0.45) / st) + 1, sp = new Float64Array(n);
    for (let t = T0; t + S <= T1; t += 2) {
      const i0 = lower(a.t, t), i1 = lower(a.t, t + S), k = i1 - i0; if (k < rate * S * 0.8) continue;
      const u = new Float64Array(k); for (let i = 0; i < k; i++) u[i] = a.t[i0 + i] - a.t[i0];
      const s = spectrum(a, i0, i1, u); wins.push(1);
      for (let i = 0; i < n; i++) { let m = 0; for (let q = (i - 0.5) * st; q < (i + 0.5) * st; q += s.du) if (q > 0) m = Math.max(m, at(s, q)); sp[i] += m; }
    }
    for (let i = 0; i < n; i++) sp[i] /= wins.length || 1;
    const f = opt.rpm / 60, get = k => {
      const c = f * k; if (c > (n - 2) * st || c < 2) return null;
      const w = Math.max(0.6, c * 0.05); let b = 0, bi = 0; const near = [];       // tach needle read by eye: allow 5 %
      for (let i = 0; i < n; i++) { const d = Math.abs(i * st - c); if (d <= w && sp[i] > b) { b = sp[i]; bi = i; } else if (d > w + 0.5 && d < w + 6 && i * st > 2) near.push(sp[i]); }
      const fl = median(near); return { hz: bi * st, g: Math.sqrt(b), snr: fl ? b / fl : 0, hit: wins.length >= 3 && b / (fl || 1) >= 6 && b >= 0.0015 * 0.0015 };
    };
    const o = { mode: 'park', secs: T1 - T0, rate, rpm: opt.rpm, windows: wins.length, spec: Array.from(sp, v => +Math.sqrt(v).toFixed(5)), step: st, half: get(0.5), one: get(1), fire: get(cylOrder(opt)) };
    const list = [], notes = [];
    if (wins.length < 3) return Object.assign(o, { diag: { enough: false, list, notes: ['Too short. Hold the engine at one speed for at least 15 seconds.'] } });
    const h = x => x && x.hit, F = o.fire ? o.fire.g : 0;
    if (h(o.half) && o.half.g > 0.5 * F) list.push({ id: 'misfire', title: 'One cylinder may be weak', why: 'There is a shake at half engine speed.', check: 'A misfire usually sets a code. Read the codes, then plugs and coils.', g: o.half.g });
    if (h(o.one) && o.one.g > F) list.push({ id: 'spin', title: 'Something spinning with the engine', why: 'The strongest engine shake is once per engine turn.', check: 'Crank pulley, or the torque converter side.', g: o.one.g });
    if (h(o.fire) && !list.length) list.push({ id: 'fire', title: 'Normal engine pulses', why: 'The main shake is the engine\'s firing rate. Every engine has it.', check: 'Compare it with the same rpm on another day, or a friend\'s similar car. If you feel it a lot in the seat, look at the engine mounts.', g: F });
    if (!list.length) notes.push('No clear engine shake at this rpm. If the car still shakes on the road, the wheels and axles are more likely.');
    return Object.assign(o, { diag: { enough: true, list, notes } });
  }

  /* ---- fake drives, used by the tests and the in-app sample ---- */
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function simulate(s) {
    const r = rng(s.seed || 1), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
    const rate = s.rate || 200, dt = 1 / rate, circ = tire(s.tire || '205/60R16').c * (s.roll || 0.97);
    const a = { t: [], x: [], y: [], z: [] }, g = { t: [], v: [] };
    let ph = r() * 6, eph = r() * 6, t = 0, lp = 0, lp2 = 0, v = 0, i = 0, mph0 = s.path[0][1];
    for (const [dur, to] of s.path.slice(1)) {
      const n = Math.round(dur * rate), from = mph0;
      for (let k = 0; k < n; k++, i++) {
        const mph = from + (to - from) * k / n; v = mph * MPH; t = i * dt;
        const slope = (to - from) / dur, gas = slope > 0.35 ? 1 : 0, brake = slope < -2.5 ? 1 : 0;
        ph += 2 * Math.PI * v / circ * dt;
        const rps = s.rpm ? s.rpm / 60 : (s.ratio || 2.83) * v / circ; eph += 2 * Math.PI * rps * dt;
        const road = (s.noise == null ? 0.03 : s.noise) * (0.3 + mph / 80);
        lp += 0.25 * (gauss() - lp); lp2 += 0.05 * (gauss() - lp2);          // more low-frequency than high, like a road
        const sq = Math.pow(mph / 60, 2);
        const w = (s.w1 || 0) * sq * Math.sin(ph) + (s.w2 || 0) * sq * Math.sin(2 * ph + 1) + (s.w3 || 0) * (gas ? 1 : 0.25) * Math.sin(3 * ph + 2) + (s.b1 || 0) * brake * Math.sin(ph + 0.5);
        const e = ((s.e1 || 0) * Math.sin(eph) + (s.e2 || 0) * Math.sin(2 * eph) + (s.eh || 0) * Math.sin(eph / 2)) * (s.eload && !gas ? 0.3 : 1);
        const mnt = (s.mount || 0) * Math.sin(2 * Math.PI * (s.mountHz || 17) * t);
        a.t.push(t); a.x.push(0.6 * w + road * gauss() * 0.4 + road * lp); a.y.push(0.3 * w + 0.7 * e + road * gauss() * 0.3 + slope * MPH / 9.81);
        a.z.push(1 + 0.74 * w + 0.7 * e + mnt + road * gauss() * 0.5 + road * (lp + 2 * lp2));
        if (i % rate === 0) { g.t.push(t + (s.lag || 0)); g.v.push(Math.max(0, v + 0.06 * gauss())); }
      }
      mph0 = to;
    }
    g.t.push(t + 1); g.v.push(v);
    return { a, g };
  }
  const LOOP = [[0, 0], [12, 30], [20, 30], [14, 50], [20, 50], [16, 30], [14, 50], [16, 30], [14, 50], [20, 50], [16, 30], [6, 0]];

  root.Shake = { analyzeDrive, analyzePark, diagnoseDrive, driving, simulate, tire, LOOP, MPH, CONDS, V_STEP, V_BINS, F_MAX, MIN_WIN, WIN };
})(typeof module !== 'undefined' ? module.exports : window);
