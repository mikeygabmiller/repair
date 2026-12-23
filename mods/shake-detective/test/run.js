// node test/run.js : simulated drives with a known fault; the app must name it, and stay quiet when there is none.
const { Shake: S } = require('../www/core.js');
const opt = { tire: '205/60R16', cyl: 4, drive: 'fwd' };
// Each check runs in its own worker thread, so the whole set takes seconds.
const { Worker, isMainThread, workerData } = require('worker_threads');
const only = isMainThread ? -1 : workerData; let idx = 0;
if (isMainThread) {
  const next = { i: 0 }, TOTAL = 20; let fail = 0, live = Math.min(TOTAL, Math.max(1, require('os').cpus().length));
  const go = () => { if (next.i >= TOTAL) { if (!--live) { console.log(fail ? fail + ' FAILED' : 'ALL PASS'); process.exit(fail ? 1 : 0); } return; }
    new Worker(__filename, { workerData: next.i++ }).on('exit', c => { if (c) fail++; go(); }).on('error', e => console.log('FAIL', e)); };
  for (let k = live; k > 0; k--) go();
  return;
}
const mine = () => idx++ === only;
let bad = 0;
function t(name, sim, want, not = [], o = {}, seeds = 10) {
  if (!mine()) return;
  let ok = 0, ex = null, ms = 0;
  for (let s = 1; s <= seeds; s++) {
    const d = S.simulate(Object.assign({ path: S.LOOP, seed: s * 7919, lag: 0.3 }, sim)), t0 = Date.now();
    const r = S.analyzeDrive(d, Object.assign({}, opt, o)); ms += Date.now() - t0;
    const ids = r.diag.list.map(x => x.id);
    const good = want.every(w => ids.includes(w)) && (want.length || !ids.length) && !not.some(n => ids.includes(n));
    if (good) ok++; else ex = ids.join(',') + ' ' + JSON.stringify(r.other || '') + JSON.stringify(r.match.total || '');
  }
  if (ok < seeds) bad++;
  console.log((ok === seeds ? 'PASS ' : 'FAIL ') + `${ok}/${seeds} ${name}  (${Math.round(ms / seeds)} ms)` + (ex ? '  got: ' + ex : ''));
}
t('healthy car: no fault named', {}, [], [], {}, 60);
t('healthy, rough road', { noise: 0.1 }, [], [], {}, 60);
t('healthy, 100 Hz phone', { rate: 100 }, [], [], {}, 30);
t('wheel out of balance', { w1: 0.05 }, ['wheel'], ['cv', 'brake', 'engine']);
t('wheel, worn tire rolls 5% short', { w1: 0.05, roll: 0.95 }, ['wheel'], ['cv', 'engine']);
t('wheel, 100 Hz phone', { w1: 0.05, rate: 100 }, ['wheel'], ['cv', 'engine']);
t('oval tire', { w2: 0.06 }, ['round'], ['cv', 'engine']);
t('inner CV joint', { w3: 0.05 }, ['cv'], ['wheel', 'engine']);
t('CV + balance together', { w1: 0.05, w3: 0.05 }, ['cv', 'wheel'], ['engine']);
t('brakes', { b1: 0.05, path: [[0, 0], [12, 50], [20, 50], [8, 20], [8, 50], [8, 20], [8, 50], [8, 20], [8, 50], [8, 20], [8, 50], [8, 20]] }, ['brake'], ['cv', 'engine']);
t('engine shake at 2.55 per wheel turn', { e1: 0.03, ratio: 2.55 }, ['engine'], ['cv', 'wheel']);
t('buzzing phone mount: no wheel fault', { mount: 0.05 }, [], ['wheel', 'cv', 'round']);
t('low speed wobble 12-25 mph', { w1: 0.4, path: [[0, 0], [6, 14], [25, 14], [8, 24], [25, 24], [10, 12], [20, 12]] }, ['wheel'], ['cv', 'engine']);
// engine sitting exactly on 3 per wheel turn: must carry the warning once the tach is entered
if (mine()) { const d = S.simulate({ path: S.LOOP, seed: 5, e1: 0.05, ratio: 3, eload: 1 });
  const circ = S.tire('205/60R16').c * 0.97, rpm = 3 * 50 * S.MPH / circ * 60;
  const r = S.analyzeDrive(d, Object.assign({ rpm, rpmMph: 50 }, opt)), x = r.diag.list.find(q => q.id === 'cv');
  const ok = x && /engine instead/.test(x.check); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + 'engine on top of CV rate is flagged', x ? '' : JSON.stringify(r.diag)); }
// measured size of the shake (g) should be close to what was put in at a steady 60
if (mine()) { const r = S.analyzeDrive(S.simulate({ path: [[0, 60], [60, 60]], w1: 0.05, seed: 3 }), opt), g = r.conds.steady.o1.g;
  const want = 0.05 * Math.hypot(0.6, 0.3, 0.74), ok = Math.abs(g / want - 1) < 0.15; if (!ok) bad++;
  console.log((ok ? 'PASS ' : 'FAIL ') + `size of shake: put in ${want.toFixed(4)} g, measured ${g.toFixed(4)} g at order ${r.conds.steady.o1.order.toFixed(2)}`); }
for (const [n, sim, id] of [['weak cylinder', { eh: 0.02, e2: 0.01 }, 'misfire'], ['once per engine turn', { e1: 0.02, e2: 0.005 }, 'spin'], ['normal', { e2: 0.01 }, 'fire'], ['nothing', {}, undefined]]) {
  if (!mine()) continue;
  let ok = 0; for (let s = 1; s <= 20; s++) { const r = S.analyzePark(S.simulate(Object.assign({ path: [[0, 0], [25, 0]], rpm: 2060, seed: s * 31, noise: 0.01 }, sim)), Object.assign({ rpm: 2000 }, opt)); if ((r.diag.list[0] || {}).id === id) ok++; }
  if (ok < 20) bad++; console.log((ok === 20 ? 'PASS ' : 'FAIL ') + `${ok}/20 parked: ${n}`); }
if (mine()) { const r = S.analyzeDrive(S.simulate({ path: [[0, 3], [40, 3]] }), opt); const ok = !r.diag.enough; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + 'crawling: says not enough'); }
if (idx !== 20) { console.log('FAIL: TOTAL should be ' + idx); bad++; }
process.exitCode = bad ? 1 : 0;
