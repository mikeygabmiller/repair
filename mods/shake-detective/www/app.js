'use strict';
const S = window.Shake, Nat = window.ShakeNative, $ = document.getElementById('app');
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
let car = Object.assign({ name: 'Accord', tire: '205/60R16', cyl: 4, drive: 'fwd' }, get('car', {}));
let runs = get('runs', []), rec = null, raw = null, page = 'home', lastGps = null;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COND = { steady: 'Steady speed', gas: 'On the gas', coast: 'Foot off, coasting', brake: 'Braking' };
const say = t => { if (Nat) Nat.speak(t); };
let tt; function toast(m) { const e = document.getElementById('toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 3500); }
function show(name, html) { page = name; $.innerHTML = html; scrollTo(0, 0); }
const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
const when = t => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function home() {
  show('home', `<h1>Shake Detective</h1><p class="dim">${esc(car.name)}, ${esc(car.tire)} tires</p>
  <h2>Run a test</h2><div class="stack">
  <button class="go" id="drive">Drive test</button><button id="park"><b>Parked test</b><br><span class="dim">Checks the engine and its mounts. Takes 25 seconds.</span></button></div>
  <h2>Past tests</h2><div class="stack">${runs.length ? runs.map((r, i) => `<button data-i="${i}"><b>${esc(headline(r))}</b><br><span class="dim">${esc(r.car)}, ${r.res.mode === 'park' ? 'parked' : 'drive'}, ${when(r.at)}</span></button>`).join('') : '<p class="dim">None yet. Your results will be kept here so you can compare before and after a repair.</p>'}</div>
  <h2>More</h2><div class="stack"><button id="car">Change car or tire size</button><button id="sample">See a sample result</button></div>`);
  on('drive', driveIntro); on('park', parkIntro); on('car', carPage); on('sample', sample);
  $.querySelectorAll('[data-i]').forEach(b => b.onclick = () => result(runs[+b.dataset.i]));
}
const headline = r => { const d = r.res.diag; return !d.enough ? 'Not enough data' : d.list.length ? d.list[0].title : 'No clear shake found'; };

function carPage() {
  show('car', `<button class="link" id="back">Back</button><h1>Car</h1><div class="stack" style="margin-top:16px">
  <label>Name<input id="n" value="${esc(car.name)}"></label>
  <label>Tire size, from the tire's sidewall<input id="t" value="${esc(car.tire)}" autocapitalize="characters"></label>
  <label>Cylinders<select id="c">${[3, 4, 5, 6, 8].map(x => `<option ${x == car.cyl ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Driven wheels<select id="d"><option value="fwd" ${car.drive === 'fwd' ? 'selected' : ''}>Front</option><option value="rwd" ${car.drive === 'rwd' ? 'selected' : ''}>Rear or all</option></select></label>
  <button class="go" id="save">Save car</button></div>`);
  on('back', home); on('save', () => {
    const t = document.getElementById('t').value.trim(); if (!S.tire(t)) return toast('Type the tire size like 205/60R16');
    car = { name: document.getElementById('n').value.trim() || 'Car', tire: t, cyl: +document.getElementById('c').value, drive: document.getElementById('d').value }; put('car', car); toast('Car saved'); home(); });
}

const MOUNT = '<li>Wedge or tape the phone flat to something solid, like the center console. Not your hand, your pocket, a seat or a vent clip, and never on or near an airbag cover. If the phone can wiggle, it measures its own wiggle.</li>';
function driveIntro() {
  show('intro', `<button class="link" id="back">Back</button><h1>Drive test</h1><p class="dim">About 5 minutes, hands off the phone.</p>
  <h2>Before you move</h2><ol>${MOUNT}<li>Check tire pressures and that the lug nuts are tight. If something clunks or feels loose, don't do this test. Get it looked at first.</li></ol>
  <h2>The drive</h2><p>Pick a smooth, quiet road and speeds that are legal and safe for the car today.</p><ol><li>Hold one steady speed for 20 seconds.</li><li>Speed up gently by about 20 mph, then take your foot off and coast back down. Do that three times.</li><li>Hold the speed where you feel the shake for 20 seconds, if it's safe there.</li><li>To check the brakes, slow down firmly four times.</li></ol>
  <p class="dim" style="margin-top:12px">The phone tells you out loud when it has enough. Park before you touch it.</p>
  <button class="go" id="start" style="margin-top:20px">Start, then drive</button>`);
  on('back', home); on('start', () => start('drive'));
}
function parkIntro() {
  show('intro', `<button class="link" id="back">Back</button><h1>Parked test</h1><p class="dim">Outside, never in a closed garage. In Park, parking brake on, engine warm.</p>
  <h2>Steps</h2><ol>${MOUNT}<li>Hold the gas so the tach stays still. Use the rpm where you feel the shake on the road, or 2,000.</li><li>Type that rpm here, start, and keep it there until the phone says done.</li></ol>
  <label style="margin-top:16px">Tach reading (rpm)<input id="rpm" type="number" inputmode="numeric" value="2000"></label>
  <button class="go" id="start" style="margin-top:16px">Start the 25 seconds</button>`);
  on('back', home); on('start', () => { const r = +document.getElementById('rpm').value; if (!(r >= 500 && r <= 6000)) return toast('Type the rpm from the tach, 500 to 6000'); start('park', r); });
}

/* ---- recording ---- */
function start(mode, rpm) {
  if (!Nat) return toast('Recording only works in the Android app. Try the sample result.');
  if (mode === 'drive' && !Nat.hasGps()) { Nat.askGps(); return toast('Allow precise location, then press Start again. It is only used for speed.'); }
  if (mode === 'drive' && !Nat.gpsOn()) return toast('Turn on Location in the phone settings, then press Start again.');
  const e = Nat.start(mode === 'drive'); if (e) return toast(e);
  rec = { mode, rpm, a: { t: [], x: [], y: [], z: [] }, g: { t: [], v: [] }, secs: { steady: 0, gas: 0, coast: 0, brake: 0 }, last: 0, done: false, t0: Date.now() };
  lastGps = null;
  if (mode === 'drive') show('rec', `<p class="big" id="v">--</p><p class="unit" id="u">Waiting for GPS</p>
    <div style="margin:36px 0">${['steady', 'gas', 'coast'].map(c => `<div class="tick"><span>${COND[c]}</span><span id="s-${c}">0 of 20 s</span></div>`).join('')}</div>
    <button class="go" id="stop">Stop and see results</button><p class="dim" style="margin-top:12px;text-align:center">Only press this when parked.</p>`);
  else show('rec', `<p class="big" id="v">25</p><p class="unit">seconds left. Hold ${rpm} rpm.</p><button class="mid" id="stop" style="margin-top:40px">Cancel</button>`);
  on('stop', () => mode === 'drive' ? finish() : cancel());
  say(mode === 'drive' ? 'Recording. Drive when ready.' : 'Recording. Hold it steady.');
  rec.timer = setInterval(poll, 250);
}
function take() {
  let d; try { d = JSON.parse(Nat.poll()); } catch (e) { return; }
  const { a, g } = rec;
  for (let i = 0; i < d.a.length; i += 4) if (!a.t.length || d.a[i] > a.t[a.t.length - 1]) { a.t.push(d.a[i]); a.x.push(d.a[i + 1]); a.y.push(d.a[i + 2]); a.z.push(d.a[i + 3]); }
  for (let i = 0; i < d.g.length; i += 2) if (!g.t.length || d.g[i] > g.t[g.t.length - 1]) { g.t.push(d.g[i]); g.v.push(d.g[i + 1]); lastGps = Date.now(); }
}
function poll() {
  if (!rec) return; take();
  const el = id => document.getElementById(id), secs = (Date.now() - rec.t0) / 1000;
  if (secs > 4 && !rec.a.t.length) { cancel(); return toast('No motion readings from this phone. It may not have the sensor.'); }
  if (rec.mode === 'park') { el('v').textContent = Math.max(0, Math.ceil(25 - secs)); if (secs >= 25.5) finish(); return; }
  const g = rec.g, ok = lastGps && Date.now() - lastGps < 4000;
  el('v').textContent = ok ? Math.round(g.v[g.v.length - 1] / S.MPH) : '--'; el('u').textContent = ok ? 'mph' : 'Waiting for GPS';
  const t = g.t[g.t.length - 1] || 0;
  if (t - rec.last >= 1) { rec.last = t;
    const d = S.driving(g, t - S.WIN, t); if (d) rec.secs[d.cond]++;
    for (const c of ['steady', 'gas', 'coast']) el('s-' + c).textContent = rec.secs[c] >= 20 ? 'Enough' : rec.secs[c] + ' of 20 s';
    if (!rec.done && ['steady', 'gas', 'coast'].every(c => rec.secs[c] >= 20)) { rec.done = true; say('I have enough. Keep going if you like, or park and press stop.'); } }
  if (secs > 1200) { say('Twenty minutes recorded. Stopping.'); finish(); }
}
function cancel() { if (!rec) return; clearInterval(rec.timer); Nat.stop(); rec = null; home(); }
function finish() {
  if (!rec) return; clearInterval(rec.timer); take(); Nat.stop();
  const r = rec; rec = null;
  if (r.mode === 'park') say('Done.');
  show('busy', '<h1>Working it out</h1><p class="dim">A long drive can take a few seconds.</p>');
  setTimeout(() => {
    try {
      const opt = Object.assign({}, car, { rpm: r.rpm });
      if (r.a.t.length < 500) throw new Error('Too short to read. Try again for longer.');
      const res = r.mode === 'park' ? S.analyzePark(r, opt) : S.analyzeDrive(r, opt);
      const run = { at: Date.now(), car: car.name, opt, res };
      raw = { at: run.at, r }; runs.unshift(run); runs = runs.slice(0, 30);
      if (!put('runs', runs)) { runs = runs.slice(0, 10); put('runs', runs); }
      result(run);
    } catch (e) { home(); toast(e.message); }
  }, 60);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && rec) rec.mode === 'drive' ? finish() : cancel(); });
function saveRaw() {
  const { r } = raw, out = ['# Shake Detective raw,' + car.tire + ',' + r.mode + ',' + (r.rpm || ''), 'kind,seconds,x_g_or_speed_mps,y_g,z_g'];
  for (let i = 0; i < r.a.t.length; i++) out.push('a,' + r.a.t[i].toFixed(4) + ',' + r.a.x[i].toFixed(4) + ',' + r.a.y[i].toFixed(4) + ',' + r.a.z[i].toFixed(4));
  for (let i = 0; i < r.g.t.length; i++) out.push('g,' + r.g.t[i].toFixed(3) + ',' + r.g.v[i].toFixed(3));
  const d = new Date(raw.at), p = n => String(n).padStart(2, '0');
  toast(Nat.saveFile(`shake-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.csv`, out.join('\n')));
}

/* ---- results ---- */
const mg = p => p ? (p.g * 1000).toFixed(p.g < 0.01 ? 1 : 0) : '-';
function result(run, isSample) {
  const r = run.res, d = r.diag, park = r.mode === 'park';
  const prev = !isSample && !park && runs.slice(runs.indexOf(run) + 1).find(x => x.res.mode === 'drive' && x.car === run.car && x.res.all);
  const cs = park ? [] : S.CONDS.filter(c => r.conds[c]);
  show('result', `<button class="link" id="back">Back</button>${isSample ? '<p class="sample"><b>Sample.</b> Made-up data showing a bad inner CV joint and a wheel out of balance. Not your car.</p>' : ''}
  <h1>${!d.enough ? 'Not enough to go on' : d.list.length ? 'Most likely' : 'No clear shake found'}</h1>
  <p class="dim">${isSample ? 'Sample car' : esc(run.car) + ', ' + when(run.at)}${park ? ', parked at ' + r.rpm + ' rpm' : ''}</p>
  <div style="margin-top:16px">${d.list.map((x, i) => `<div class="card ${i ? '' : 'first'}"><h3>${esc(x.title)}</h3><p>${esc(x.why)}</p><p class="dim">${esc(x.check)}</p></div>`).join('')}
  ${d.enough && !d.list.length && !park ? '<div class="card"><p>Nothing stood out from the normal road noise. If you felt a shake, test again at the speed where you feel it.</p></div>' : ''}
  ${d.notes.length ? `<div class="card"><h3>Keep in mind</h3>${d.notes.map(n => `<p>${esc(n)}</p>`).join('')}</div>` : ''}</div>
  ${park && d.enough ? `<h2>Shake by engine rate</h2><canvas id="spec" height="200"></canvas>` : ''}
  ${!park && d.enough ? `<h2>How hard it shakes</h2><p class="dim">In thousandths of a g. Bold means it stands out from the road noise.</p>
  <table><tr><th>While</th><th>1 per turn</th><th>2</th><th>3</th></tr>${cs.map(c => `<tr><td>${COND[c]}</td>${[1, 2, 3].map(k => { const p = r.conds[c]['o' + k]; return `<td class="${p.hit ? 'hot' : ''}">${mg(p)}</td>`; }).join('')}</tr>`).join('')}</table>
  <p class="dim" style="margin-top:8px">1 per turn: tire, rim, bearing. 2: out of round. 3: inner CV joint.</p>
  ${prev && r.all ? `<h2>Compared with ${when(prev.at)}</h2><table><tr><th></th><th>Then</th><th>Now</th></tr>${[1, 2, 3].map(k => `<tr><td>${k} per wheel turn</td><td>${mg(prev.res.all['o' + k])}</td><td>${mg(r.all['o' + k])}</td></tr>`).join('')}<tr><td>Average mph</td><td>${Math.round(prev.res.all.mph)}</td><td>${Math.round(r.all.mph)}</td></tr></table><p class="dim">Only a fair comparison on the same road, at the same speeds, with the phone in the same spot.</p>` : ''}
  <h2>Shake map</h2><p class="dim">Brighter means a harder shake. A shake from the wheels follows the dashed lines. Tap a square for its number.</p>
  <canvas id="heat" height="300"></canvas><p class="dim" id="tip">&nbsp;</p>
  <h2>Is it the engine instead?</h2><p class="dim">Type a tach reading you saw while holding one speed. It needs both numbers.</p>
  <div class="row" style="margin-top:10px"><label>Tach (rpm)<input id="rpm" type="number" inputmode="numeric" value="${run.opt.rpm || ''}"></label><label>At (mph)<input id="mph" type="number" inputmode="numeric" value="${run.opt.rpmMph || ''}"></label></div>
  <button class="mid" id="tach" style="margin-top:10px">Check against the engine</button>` : ''}
  <h2>Good to know</h2><p class="dim">This narrows it down to a group of parts. It uses general vibration theory, not a Honda procedure, and hasn't been proven on a real car yet. Look at the part before you buy one.</p>
  ${isSample ? '' : `<div class="stack" style="margin-top:16px">${raw && raw.at === run.at ? '<button class="mid" id="raw">Save recording to Downloads</button>' : ''}<button class="mid" id="del">Delete this test</button></div>`}`);
  on('back', home); on('raw', saveRaw);
  on('del', e => { const b = e.target; if (b.dataset.sure) { runs = runs.filter(x => x !== run); put('runs', runs); home(); toast('Test deleted'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; } });
  on('tach', () => { const a = +document.getElementById('rpm').value, b = +document.getElementById('mph').value; if (!(a > 400 && b > 5)) return toast('Type both the rpm and the mph');
    Object.assign(run.opt, { rpm: a, rpmMph: b }); r.diag = S.diagnoseDrive(r, run.opt); if (!isSample) put('runs', runs); result(run, isSample); toast('Results updated at the top'); });
  if (!park && d.enough) heat(r, run.opt); if (park && d.enough) spec(r, run.opt);
}
function canvas(id) { const c = document.getElementById(id), w = c.clientWidth, h = +c.getAttribute('height'), k = devicePixelRatio || 1; c.style.height = h + 'px'; c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.scale(k, k); x.font = '12px system-ui,Roboto,sans-serif'; return { c, x, w, h }; }
const INK = '#a6a6a6';
function heat(r, opt) {
  const { c, x, w, h } = canvas('heat'), L = 30, B = 34, T = 18, rows = r.heat.map((a, i) => a ? i : -1).filter(i => i >= 0);
  const b0 = rows[0], b1 = rows[rows.length - 1] + 1, F = S.F_MAX, X = v => L + (v / S.V_STEP - b0) / (b1 - b0) * (w - L - 4), Y = f => T + (1 - f / F) * (h - T - B);
  const all = r.heat.flatMap(a => a ? a.slice(4) : []).filter(v => v > 0).sort((p, q) => p - q), lo = all[all.length * .5 | 0], hi = all[all.length - 1];
  const cell = (X(S.V_STEP) - X(0));
  for (const b of rows) for (let f = 2; f < F; f++) { const v = r.heat[b][f]; if (!v) continue; const q = Math.min(1, Math.max(0, Math.log(v / lo) / Math.log(hi / lo)));
    x.fillStyle = `rgb(${[25, 25, 25].map((s, i) => Math.round(q < .6 ? s + ([51, 140, 237][i] - s) * q / .6 : [51, 140, 237][i] + ([214, 233, 255][i] - [51, 140, 237][i]) * (q - .6) / .4)).join()})`; x.fillRect(X(b * S.V_STEP), Y(f + 1.5), cell - 1, Y(f) - Y(f + 1) - .5); }
  x.fillStyle = INK; x.textAlign = 'right'; for (const f of [10, 20, 30, 40, 50]) x.fillText(f, L - 6, Y(f) + 4);
  x.textAlign = 'center'; for (let b = b0; b <= b1; b++) if (b % 2 === 0) x.fillText(b * S.V_STEP, Math.min(w - 10, X(b * S.V_STEP)), h - B + 16);
  x.fillText('mph', L + (w - L) / 2, h - 3); x.textAlign = 'left'; x.fillText('Shakes per second', 0, 11);
  const circ = S.tire(opt.tire).c * .97; x.setLineDash([5, 5]); x.lineWidth = 1.5; x.strokeStyle = '#efefef';
  for (const k of [1, 3]) { const f = v => k * v * S.MPH / circ, v0 = b0 * S.V_STEP, v1 = Math.min(b1 * S.V_STEP, F * circ / k / S.MPH); if (v1 <= v0) continue;
    x.beginPath(); x.moveTo(X(v0), Y(f(v0))); x.lineTo(X(v1), Y(f(v1))); x.stroke();
    const t = k + ' per turn', vm = v0 + (v1 - v0) * .2, tw = x.measureText(t).width; x.fillStyle = '#111'; x.fillRect(X(vm) - 4, Y(f(vm)) - 24, tw + 8, 17); x.fillStyle = '#efefef'; x.fillText(t, X(vm), Y(f(vm)) - 11); }
  c.onclick = e => { const p = c.getBoundingClientRect(), b = Math.floor((e.clientX - p.left - L) / cell) + b0, f = Math.round((1 - (e.clientY - p.top - T) / (h - T - B)) * F), v = r.heat[b] && r.heat[b][f - 1];
    document.getElementById('tip').textContent = v ? `${b * S.V_STEP} to ${(b + 1) * S.V_STEP} mph, ${f} per second: ${(v * 1000).toFixed(1)} thousandths of a g` : 'Nothing recorded there'; };
}
function spec(r, opt) {
  const { x, w, h } = canvas('spec'), L = 4, B = 34, T = 34, n = r.spec.length, F = (n - 1) * r.step, X = f => L + f / F * (w - 2 * L), i0 = Math.round(2 / r.step), max = Math.max(...r.spec.slice(i0)), Y = v => T + (1 - v / max) * (h - T - B);
  x.strokeStyle = '#338ced'; x.lineWidth = 2; x.beginPath(); for (let i = i0; i < n; i++) x.lineTo(X(i * r.step), Y(r.spec[i])); x.stroke();
  x.fillStyle = INK; x.textAlign = 'center'; for (let f = 20; f < F; f += 20) x.fillText(f, X(f), h - B + 16); x.fillText('Shakes per second', w / 2, h - 3);
  x.setLineDash([4, 4]); x.lineWidth = 1; x.strokeStyle = '#efefef'; x.fillStyle = '#efefef';
  [[.5, 'Half'], [1, 'Engine turn'], [opt.cyl / 2, 'Firing']].forEach(([k, t], i) => { const f = r.rpm / 60 * k; if (f > F) return; x.beginPath(); x.moveTo(X(f), T - 6); x.lineTo(X(f), h - B); x.stroke(); x.fillText(t, Math.max(24, Math.min(w - 24, X(f))), i === 1 ? 12 : 24); });
}
function sample() {
  show('busy', '<h1>Making the sample</h1>');
  setTimeout(() => { const o = { tire: '205/60R16', cyl: 4, drive: 'fwd', name: 'Sample' }; result({ at: Date.now(), car: 'Sample', opt: o, res: S.analyzeDrive(S.simulate({ path: S.LOOP, w1: 0.045, w3: 0.05, seed: 77, rate: 100 }), o) }, true); }, 60);
}
/* Android back button. Returns true if the page handled it. */
window.appBack = () => { if (page === 'rec') { toast('Press the button on screen to stop'); return true; } if (page === 'home') return false; if (page !== 'busy') home(); return true; };
home();
