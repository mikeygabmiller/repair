/* Search and what's-due math, no page code, so test/run.js can check them in Node. */
(function (root) {
  'use strict';
  const strip = h => String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const norm = s => strip(s).toLowerCase().replace(/[’']/g, '').replace(/·/g, '-').replace(/[^a-z0-9.#/ -]/g, ' ').replace(/[-/]/g, ' ').replace(/\s+/g, ' ').trim();
  // What people type -> words the notes use. Any one of them counts as a match for that word.
  const SAME = { psi: ['pressure'], pressure: ['psi'], pressures: ['pressure', 'psi'], transmission: ['atf'], tranny: ['transmission', 'atf'], trans: ['transmission', 'atf'], gearbox: ['transmission'],
    antifreeze: ['coolant'], radiator: ['coolant'], lugs: ['lug', 'wheel nut'], lugnut: ['lug nut'], lugnuts: ['lug nut'], torque: ['lbf'], ftlbs: ['lbf'], size: ['size'], tyre: ['tire'], tires: ['tire'], fuses: ['fuse'],
    bulbs: ['bulb'], lightbulb: ['bulb'], headlights: ['headlight'], brakes: ['brake'], serpentine: ['drive belt'], belts: ['belt'], stereo: ['radio'], cigarette: ['accessory socket'], lighter: ['accessory socket'],
    outlet: ['accessory socket'], charger: ['accessory socket'], cel: ['check engine'], mil: ['check engine'], airbag: ['srs'], capacity: ['qt', 'gal'], gas: ['fuel', 'gas'], vibration: ['shake', 'shudder'], vibrates: ['shake'],
    vibrate: ['shake'], shaking: ['shake'], shakes: ['shake'], wobble: ['wobble', 'shake'], noise: ['noise', 'grinding', 'clunk', 'squeal', 'whine', 'rattle', 'ticking'], jumpstart: ['jump start'], jump: ['jump'], dead: ['dead', 'wont start'],
    hot: ['hot', 'overheating'], overheat: ['overheating'], sunroof: ['moonroof'], ac: ['a c', 'compressor'], battery: ['battery'], plugs: ['plug'], sparkplugs: ['spark plug'], filters: ['filter'], change: ['change', 'drain', 'exchange', 'replace'] };
  const SKIP = new Set('a an the my is what whats of for to in on how do i much many does it and which where'.split(' '));

  function near(a, b) {                      // one letter wrong, missing, extra or swapped
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const A = a.slice(i), B = b.slice(i);
    return A.slice(1) === B.slice(1) || A === B.slice(1) || A.slice(1) === B || (A[0] === B[1] && A[1] === B[0] && A.slice(2) === B.slice(2));
  }

  /* Rows that must never read as the plain answer: two sources that disagree, or a number printed for another version. */
  function warn(g, r) {
    if (/says|pull|report/i.test(r[3] || '')) return { type: 'Sources disagree', boost: -14, text: 'Open this to see both and which one to use' };
    const v = r[2].find(x => /version|applies/i.test(x[0]));
    if (v) return { type: 'Check the version', boost: -8, text: strip(r[1]) + '. Printed for: ' + strip(v[1]) };
    if (/unverified/i.test(strip(g.t))) return { type: 'Not verified', boost: -10, text: 'Where to look it up: ' + strip(r[1]) };
    if (/LX only/i.test(strip(r[0]))) return { type: 'Not this car', boost: -10, text: strip(r[1]) };
    const all = strip(r[1] + ' ' + r[2].map(x => x[1]).join(' '));
    if (/\b(TENTATIVE|UNVERIFIED|NOT FOUND)\b/.test(all)) return { type: 'Not confirmed', boost: -6, text: strip(r[1]) + '. Open for the source note' };
    return null;
  }

  function makeIndex(G) {
    const out = [], add = (type, name, sub, to, extra, boost) => {
      const n = norm(name); out.push({ type, name, sub, to, n: ' ' + n, w: ' ' + n + ' ' + norm(sub) + ' ' + norm(extra || ''), boost: boost || 0, words: n.split(' ') }); };
    G.look.forEach((g, i) => g.rows.forEach((r, j) => {
      const amps = g.k === 'fuses' ? strip(r[2][0][1]) : '';
      const w = warn(g, r);
      if (w) return add(w.type, r[0], w.text, '#/look/' + i + '/' + j, strip(g.t) + ' ' + r[2].map(x => x[1]).join(' '), w.boost);
      if (g.k === 'fuses') add('Fuse', r[1], r[0] + ', ' + amps + ' (' + strip(g.t) + ')', '#/look/' + i + '/' + j, 'fuse amps ' + strip(g.t), 3);
      else add(g.k === 'specs' ? 'Spec' : 'Quick answer', r[0], r[1], '#/look/' + i + '/' + j, strip(g.t) + ' ' + r[2].map(x => x[1]).join(' '), g.k === 'specs' ? 1 : 4); }));
    G.look.forEach((g, i) => { if (!g.rows.length) add('Quick answer', g.t, strip(g.note), '#/look/' + i, '', 1); });
    G.road.forEach(r => add('Roadside', r.t, 'Step by step', '#/road/' + r.id, r.html, 3));
    G.jobs.forEach(j => add('Job', j.t, j.sched.join('. ') || 'Checklist', '#/job/' + j.id, 'replace change how to ' + (j.links.length ? 'picture guide' : ''), 3));
    G.sym.forEach((s, i) => s.items.forEach((x, j) => add('Symptom', x.n, x.steps[0], '#/sym/' + i + '/' + j, s.t + ' ' + x.steps.join(' ') + ' ' + x.match, 2)));
    G.trees.forEach(t => add('Known problem', t.t, 'Step-by-step checks', '#/tree/' + t.id, t.html, 2));
    const vocab = new Set(); out.forEach(o => o.w.split(' ').forEach(w => w.length > 3 && vocab.add(w)));
    return { items: out, vocab: Array.from(vocab) };
  }

  function search(ix, q, max) {
    let toks = norm(q).split(' ').filter(t => t && !SKIP.has(t));
    if (!toks.length) return [];
    const forms = t => [t].concat(SAME[t] || []);
    const known = t => t.length < 4 || SAME[t] || ix.items.some(o => o.w.includes(' ' + t));
    const alts = toks.map(t => {
      if (known(t)) return forms(t);
      const fix = ix.vocab.concat(Object.keys(SAME)).filter(w => near(t, w)).slice(0, 6);
      return fix.length ? [].concat(...fix.map(forms)) : [t];
    });
    const score = (o, need) => {
      let s = 0, hit = 0;
      for (const a of alts) {
        let b = 0;
        a.forEach((f, k) => { const p = k ? 0.7 : 1;
          if ((o.n + ' ').includes(' ' + f + ' ')) b = Math.max(b, 10 * p); else if (o.n.includes(' ' + f)) b = Math.max(b, 8 * p); else if (o.w.includes(' ' + f)) b = Math.max(b, 3 * p); });
        if (b) hit++; s += b;
      }
      if (hit < need) return 0;
      const exact = toks.join(' ');
      return s + o.boost + (o.n.trim() === exact ? 10 : o.n.startsWith(' ' + exact) ? 5 : 0) - o.words.length * 0.15 - (alts.length - hit) * 4;
    };
    let need = alts.length, r = [];
    while (!r.length && need > 0) { r = ix.items.map(o => ({ o, s: score(o, need) })).filter(x => x.s > 0); need--; if (need < alts.length - 1) break; }
    return r.sort((a, b) => b.s - a.s).slice(0, max || 30).map(x => x.o);
  }

  /* Same rules as tools/due.py due_rows(). done = {key: {d:'YYYY-MM-DD', odo}} entries typed in on this device. */
  function addMonths(d, n) {
    let [y, m, day] = d.split('-').map(Number); m += Math.round(n); y += Math.floor((m - 1) / 12); m = (m - 1) % 12 + 1;
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return y + '-' + String(m).padStart(2, '0') + '-' + String(Math.min(day, last)).padStart(2, '0');
  }
  const mi = n => Math.round(n).toLocaleString('en-US') + ' mi';
  const shift = (d, days) => new Date(Date.parse(d + 'T00:00:00Z') + days * 864e5).toISOString().slice(0, 10);
  function dueRows(items, odo, today, done) {
    const out = items.map(s => {
      const mine = done && done[s.key], last = mine && (!s.last || mine.d >= s.last.d) ? { d: mine.d, txt: mine.d, odo: mine.odo, mine: true } : s.last;
      let nm = null, nd = null, note = '';
      if (last) {
        if (s.m == null && s.mo == null) return { s, last, st: 'OK', when: 'No repeat needed' };
        if (s.m != null) { if (last.odo != null) nm = last.odo + s.m; else note = ' (mileage last time not recorded)'; }
        if (s.mo != null) nd = addMonths(last.d, s.mo);
      } else {
        if (s.fmo != null || s.mo != null) return { s, last: null, st: 'DUE', when: 'No record of it being done, and past the time limit' };
        nm = s.fm != null ? s.fm : s.m;
      }
      const over = (nm != null && odo >= nm) || (nd && today >= nd), soon = (nm != null && odo >= nm - 1000) || (nd && today >= shift(nd, -30));
      const txt = [nm != null ? mi(nm) : '', nd ? nd.slice(0, 7) : ''].filter(Boolean).join(' or ');
      return { s, last, st: over ? 'DUE' : soon ? 'SOON' : 'OK', nm, nd,
        when: over ? (last ? 'Was due ' + txt : 'No record of it being done, and past ' + txt) + note : 'Next: ' + txt + note };
    });
    const o = { DUE: 0, SOON: 1, OK: 2 };
    return out.map((r, i) => [r, i]).sort((a, b) => o[a[0].st] - o[b[0].st] || a[1] - b[1]).map(x => x[0]);
  }
  /* Specs are filed in the notes by which report they came from. People look by part of the car. */
  const TOPICS = [['engine', 'Engine and oil'], ['trans', 'Transmission'], ['brakes', 'Brakes and ABS'], ['wheels', 'Wheels and alignment'], ['susp', 'Steering and suspension'], ['cool', 'Cooling and A/C'],
    ['belt', 'Drive belt'], ['elec', 'Electrical'], ['load', 'Loads and towing'], ['sched', 'Honda service schedule'], ['todo', 'Not known yet']];
  const RULES = [[/\babs\b|brake|rotor|caliper|pad shim|front pad|splash guard/, 'brakes'], [/\batf\b|transmission|drive plate/, 'trans'], [/belt|tensioner/, 'belt'], [/towing/, 'load'],
    [/power steering|axle|tie rod|damper|ball joint|stabilizer|lower arm/, 'susp'], [/coolant|water pump|a c |washer/, 'cool'], [/\blug|tire|wheel|tread|spare|toe|camber|caster|pressure cold|cold pressure/, 'wheels'],
    [/battery|fuse|socket|charging|back up|jump|window/, 'elec']];
  function topic(g, r) {
    const t = strip(g.t), n = norm(r[0]) + ' ';
    if (/unverified/i.test(t)) return 'todo';
    if (/^Bulbs/.test(t)) return 'bulbs';
    if (/schedule/i.test(t) || /maintenance schedule/.test(n)) return 'sched';
    if (/^Load/.test(t)) return 'load';
    const m = RULES.find(x => x[0].test(n)); return m ? m[1] : 'engine';
  }
  root.Logic = { TOPICS, topic, warn, strip, norm, makeIndex, search, dueRows, mi };
})(typeof module !== 'undefined' ? module.exports : window);
