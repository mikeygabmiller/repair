'use strict';
const G = window.G, L = window.Logic, Nat = window.GarageNative, $ = id => document.getElementById(id), page = $('page'), q = $('q');
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked: carry on */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ix = L.makeIndex(G), today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
let done = get('done', {}), ticks = get('ticks', {}), look = get('look2', { size: innerWidth < 700 ? 17 : 19, mode: 'auto' });
const odo = () => Math.max(get('odo', 0), G.due.odo);
let tt; const toast = m => { $('toast').textContent = m; $('toast').className = 'on'; clearTimeout(tt); tt = setTimeout(() => $('toast').className = '', 3000); };
const light = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : { matches: false };
function applyLook() { document.documentElement.style.setProperty('--fs', look.size + 'px'); document.documentElement.classList.toggle('day', look.mode === 'day' || (look.mode === 'auto' && light.matches && !Nat)); put('look2', look); }
if (light.addEventListener) light.addEventListener('change', applyLook);

const I = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n] || ICON.wrench}"/></svg>`;
const NAV = [['home', 'Home', 'garage'], ['trouble', 'Trouble', 'car-emergency'], ['look', 'Look up', 'book-open-variant'], ['jobs', 'Jobs', 'wrench']];
const TAB = { road: 'trouble', sym: 'trouble', tree: 'trouble', job: 'jobs', due: 'jobs' }, PARENT = { road: 'trouble', sym: 'trouble', tree: 'sym/trees', job: 'jobs', look: 'look' };
const tile = (to, t, icon, c) => `<a class="tile ${c || ''}" href="${to}">${I(icon)}<span>${t}</span></a>`;
const line = (to, t, sub, icon, c, end) => `<a class="ln ${c || ''}" href="${to}">${icon ? I(icon) : ''}<span><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end || ''}${I('chevron-right')}</a>`;
const noLinks = h => String(h).replace(/<\/?a\b[^>]*>/g, '');

/* Trouble. Red: stop. Amber: soon. */
const ROAD = { 'flat-tire': ['Flat tire', 'car-tire-alert', 'red'], 'engine-won-t-start': ["Won't start", 'engine-off', 'red'], 'jump-start': ['Jump start', 'car-battery', 'red'], overheating: ['Overheating', 'coolant-temperature', 'red'],
  'warning-lights-while-driving': ['Warning light on', 'alert', 'amb'], towing: ['Towing', 'tow-truck', ''], 'moonroof-won-t-close': ["Moonroof won't close", 'window-open-variant', ''] };
const roadTiles = skip => G.road.filter(r => !(skip || []).includes(r.id)).map(r => { const x = ROAD[r.id] || [r.t, 'car-emergency', '']; return tile('#/road/' + r.id, x[0], x[1], x[2]); }).join('');
const KIND = [[/light/i, 'alert', 'A light is on', 'Check engine, ABS, brake, oil, battery'], [/nois/i, 'volume-high', "It's making a noise", 'Grinding, squealing, clunk, click, whine'], [/shake|feel/i, 'vibrate', 'It shakes, pulls or feels wrong', 'Shake at speed, soft brake pedal, hard shifts'], [/start|stall/i, 'engine-off', "It won't start or it stalls", 'Clicks, cranks but no start, dies when hot'], [/electric/i, 'flash', 'Something electrical', 'Dead battery, dim lights, locks, windows, camera'], [/leak|smell/i, 'water', 'A leak or a smell', 'Oil, coolant, water inside, burning, fuel'], [/tire/i, 'car-tire-alert', 'A tire problem', 'Slow leak, uneven wear']];
const kind = s => KIND.find(k => k[0].test(s.t)) || [0, 'stethoscope', s.t];
const LIGHT = [[/flashing.*start|immobil/i, 'car-key', 'amb'], [/engine.*flash/i, 'engine', 'red'], [/engine/i, 'engine-outline', 'amb'], [/abs/i, 'car-brake-abs', 'amb'], [/srs/i, 'airbag', 'red'], [/brake/i, 'car-brake-alert', 'red'], [/charging/i, 'car-battery', 'red'], [/oil/i, 'oil', 'red'], [/D light/, 'car-shift-pattern', 'amb']];
function trouble() {
  return `<h1>What's wrong?</h1><div class="tiles">${roadTiles()}</div><h2>Something's not right</h2><div class="set two">${G.sym.map((s, i) => { const k = kind(s); return line('#/sym/' + i, k[2], k[3] || '', k[1], k[1] === 'alert' ? 'amb' : ''); }).join('')}
  ${G.trees.length ? line('#/sym/trees', 'Problems this car already has', G.trees.length + ' with step-by-step checks', 'car-info') : ''}</div>`;
}
function symList(i) { const s = G.sym[i], k = kind(s);
  return `<h1>${k[2]}</h1><p class="note">Pick the closest match. Each one starts with the cheapest check.</p><div class="set two">${s.items.map((x, j) => { const l = k[1] === 'alert' ? LIGHT.find(z => z[0].test(L.strip(x.n))) || [0, 'alert', 'amb'] : null; return line(`#/sym/${i}/${j}`, noLinks(x.n), '', l && l[1], l && l[2]); }).join('')}</div>`; }
function symptom(i, j) { const x = G.sym[i].items[j];
  return `<h1>${x.n}</h1><div class="b road"><ol class="steps num">${x.steps.map(s => `<li><label><span class="stxt">${s}</span></label></li>`).join('')}</ol></div>${x.match ? `<div class="mine"><h2>On this car</h2><p>${x.match}</p></div>` : ''}${x.fix ? `<h2>How to fix it</h2><p>${x.fix}</p>` : ''}`; }
const trees = () => `<h1>Problems this car already has</h1><p class="note">As of ${G.built}. Each one has its next checks, in order.</p><div class="set">${G.trees.map(t => line('#/tree/' + t.id, L.strip(t.t).replace(/\s*\(UNVERIFIED[^)]*\)/, ''), /UNVERIFIED/.test(t.t) ? 'Cause not confirmed' : '')).join('')}</div>`;

/* Look up */
const groups = k => G.look.map((g, i) => [g, i]).filter(x => x[0].k === k), inBulbs = () => G.look.map((g, i) => [g, i]).filter(x => x[0].k === 'bulbs' || /^Bulbs/.test(L.strip(x[0].t)));
const TI = { engine: 'engine', trans: 'car-shift-pattern', brakes: 'car-brake-alert', wheels: 'tire', susp: 'steering', cool: 'fan', belt: 'car-cog', elec: 'flash', load: 'weight', sched: 'calendar-clock', todo: 'text-box-search-outline' };
function lookHome() {
  const by = (k, re) => groups(k).find(x => !re || re.test(x[0].t));
  const hood = by('fluids', /hood/), fl = groups('fluids').find(x => x !== hood && x[1] !== hood[1]), T = (x, t, ic) => x ? tile('#/look/' + x[1], t, ic) : '';
  return `<h1>Look up</h1><div class="tiles">${T(fl, 'Fluids', 'oil')}${T(by('tires'), 'Tires and lug nuts', 'tire')}${tile('#/look/fuses', 'Fuses', 'fuse')}${tile('#/look/bulbs', 'Bulbs', 'car-light-high')}${T(by('battery'), 'Battery', 'car-battery')}${T(hood, "What's under the hood", 'car-info')}</div>
  <h2>Specs and torques by part</h2><div class="set two">${L.TOPICS.map(([k, t]) => line('#/look/' + k, t, '', TI[k])).join('')}</div>`;
}
const note = g => g.note ? `<div class="note b">${g.note}</div>` : '';
function fact(g, r, id, pick) {
  const w = L.warn(g, r), src = r[2].filter(x => /source/i.test(x[0])), more = r[2].filter(x => !/source/i.test(x[0]));
  return `<div class="fact ${pick ? 'pick' : ''}" id="${id}"><div class="n">${r[0]}</div><div><div class="val ${L.strip(r[1]).length > 70 ? 'long' : ''}">${r[3] ? `<span class="n">${esc(r[3])}: </span>` : ''}${r[1]}</div>${w ? `<div class="warn">${esc(w.type)}</div>` : ''}${more.map(x => `<div class="more ${/how much/i.test(x[0]) ? 'key' : ''}"><u>${esc(x[0])}</u>${x[1]}</div>`).join('')}${src.map(x => `<div class="src">${/^source$/i.test(x[0]) ? '' : esc(x[0]) + ': '}${x[1]}</div>`).join('')}</div></div>`;
}
/* Usual blade-fuse colors. Fuses over 30 A are a different shape, so no color is shown for them. */
const COLOR = { '7.5': 'a7', 10: 'a10', 15: 'a15', 20: 'a20', 30: 'a30' };
function fuses(i, j) {
  const all = groups('fuses').filter(x => x[0].rows.length); if (i == null) i = all[0][1];
  const g = G.look[i], num = r => +(/\d+/.exec(r[0]) || [99])[0];
  const row = ([r, n]) => { const a = L.strip(r[2][0][1]), m = /^\(?([\d.]+) A\)?$/.exec(a); return `<div class="fuse ${n === +j ? 'pick' : ''}" id="r${i}-${n}"><span class="n">${esc(L.strip(r[0]).replace(/^Fuse /, ''))}</span><span>${r[1]}</span><span class="amp ${m && COLOR[m[1]] || ''} ${/^\(/.test(a) ? 'off' : ''}">${r[2][0][1]}</span></div>`; };
  const rows = g.rows.map((r, n) => [r, n]).sort((a, b) => num(a[0]) - num(b[0])), h = Math.ceil(rows.length / 2);
  return `<h1>Fuses</h1><div class="seg">${all.map(x => `<a class="${x[1] === +i ? 'on' : ''}" href="#/look/${x[1]}" ${x[1] === +i ? 'aria-current="true"' : ''}>${/hood/i.test(x[0].t) ? 'Under the hood' : 'In the dash'}</a>`).join('')}</div>
  <div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:0 1rem"><div class="set">${rows.slice(0, h).map(row).join('')}</div><div class="set">${rows.slice(h).map(row).join('')}</div></div>
  <p class="note">Colors are the usual ones for blade fuses, from general knowledge and not checked for this car. Go by the number stamped on the fuse.</p>${note(g)}${groups('fuses').filter(x => !x[0].rows.length).map(x => note(x[0])).join('')}`;
}
const cut = (rows, g, i, j) => `<div class="set">${rows.map(([r, n]) => fact(g, r, `r${i}-${n}`, j === n)).join('')}</div>`;
function topicPage(k, i, j) {
  return `<h1>${(L.TOPICS.find(t => t[0] === k) || [0, ''])[1]}</h1>${groups('specs').map(([g, n]) => { const rows = g.rows.map((r, m) => [r, m]).filter(x => L.topic(g, x[0]) === k); return rows.length ? `<h2>${g.t}</h2>${g.note ? `<details class="about"><summary>Read this first: about this source</summary>${note(g)}</details>` : ''}${cut(rows, g, n, n === i ? j : -1)}` : ''; }).join('')}`;
}
const bulbs = (i, j) => `<h1>Bulbs</h1>${inBulbs().map(([g, n]) => note(g) + (g.rows.length ? cut(g.rows.map((r, m) => [r, m]), g, n, n === i ? j : -1) : '')).join('')}`;
function lookPage(a, b) {
  if (!a) return lookHome(); if (a === 'fuses') return fuses(); if (a === 'bulbs') return bulbs(); if (!/^\d+$/.test(a)) return L.TOPICS.some(t => t[0] === a) ? topicPage(a) : null;
  const i = +a, g = G.look[i], j = b == null ? -1 : +b; if (g.k === 'fuses') return fuses(g.rows.length ? i : null, j);
  if (g.k === 'bulbs' || /^Bulbs/.test(L.strip(g.t))) return bulbs(i, j);
  if (g.k === 'specs' && j >= 0) return topicPage(L.topic(g, g.rows[j]), i, j);
  return `<h1>${g.t}</h1>${note(g)}${g.rows.length ? cut(g.rows.map((r, m) => [r, m]), g, i, j) : ''}`;
}

/* Jobs */
const JOB = { 'atf-drain-refill': ['Transmission fluid', 'car-shift-pattern', 1], 'battery-charging-tests': ['Battery and charging tests', 'car-battery'], 'brake-fluid-coolant': ['Brake fluid and coolant', 'car-coolant-level', 1], bulbs: ['Outside bulbs', 'car-light-high'], 'drive-belt': ['Drive belt', 'car-cog', 1],
  'filters-air-cabin': ['Air and cabin filters', 'fan', 1], 'front-axle-bearing-balljoint': ['Front axle, wheel bearing, ball joint', 'car-cog'], 'front-brakes': ['Front brakes', 'car-brake-alert'], 'headlight-aim': ['Aim the headlights', 'car-light-high'], 'oil-change': ['Oil and filter', 'oil', 1], 'routine-checks': ['Routine checks', 'stethoscope', 1],
  'spark-plugs': ['Spark plugs', 'flash', 1], 'throttle-body-idle-relearn': ['Clean the throttle body', 'engine'], 'tire-rotation': ['Rotate the tires', 'tire', 1], 'valve-clearance': ['Valve clearance', 'engine', 1], 'wheel-alignment-diy': ['Wheel alignment', 'steering'], 'winter-prep': ['Winter prep', 'car-info', 1] };
const dueNow = () => L.dueRows(G.due.items, odo(), today(), done);
const count = id => { const t = ticks[id] || {}; return Object.keys(t).filter(k => t[k]).length; };
const WORD = { DUE: 'Due', SOON: 'Due soon', OK: 'OK' }, pill = st => `<span class="pill ${st}">${WORD[st]}</span>`;
function jobLine(j, d) { const x = JOB[j.id] || [j.t, 'wrench'], n = count(j.id), st = d.filter(r => r.s.job === j.id && r.st !== 'OK')[0];
  return line('#/job/' + j.id, x[0], [n ? n + ' ticked so far' : '', j.links.length ? 'Picture guide' : '', j.draft ? 'Draft, not fully checked' : ''].filter(Boolean).join('. '), x[1], '', st ? pill(st.st) : ''); }
const seg = on => `<div class="seg"><a href="#/jobs" class="${on ? '' : 'on'}">All jobs</a><a href="#/due" class="${on ? 'on' : ''}">What's due</a></div>`;
function jobs() { const d = dueNow(), open = G.jobs.filter(j => count(j.id)), rest = f => G.jobs.filter(j => !count(j.id) && !!(JOB[j.id] || [])[2] === f), box = (t, l) => l.length ? `<h2>${t}</h2><div class="set two">${l.map(j => jobLine(j, d)).join('')}</div>` : '';
  return `<h1>Jobs</h1>${seg(0)}<div>${box('In progress', open)}${box('Regular maintenance', rest(true))}${box('Repairs and tests', rest(false))}</div>`; }
function dueRow(r) { const left = r.nm != null && r.nm > odo() ? ', ' + L.mi(r.nm - odo()) + ' to go' : '', k = r.s.key;
  return `<details class="due"><summary><span><b>${esc(r.s.t)}</b><small>${esc(r.when)}${left}</small></span>${pill(r.st)}${I('chevron-right')}</summary><div><p class="note">${r.last ? 'Last done ' + esc(r.last.txt) + (r.last.odo != null ? ' at ' + L.mi(r.last.odo) : '') + (r.last.mine ? ', typed in here' : '') : 'Never recorded'}.</p>
  <div class="three"><label class="f">Date done<input type="date" value="${today()}" data-d></label><label class="f">Odometer<input inputmode="numeric" value="${odo()}" data-o></label><button class="go" data-done="${esc(k)}">Mark done</button>${r.s.job ? `<a class="btn" style="justify-content:center" href="#/job/${r.s.job}">Open checklist</a>` : ''}</div></div></details>`; }
function due() {
  const mine = Object.keys(done).filter(k => { const s = G.due.items.find(i => i.key === k); return s && (!s.last || done[k].d >= s.last.d); }), d = dueNow(), box = (t, st) => { const l = d.filter(r => r.st === st); return l.length ? `<h2>${t}</h2><div class="set">${l.map(dueRow).join('')}</div>` : ''; };
  return `<h1>Jobs</h1>${seg(1)}<div class="three" style="max-width:32rem"><label class="f">Miles on the car now<input id="odo" inputmode="numeric" value="${odo()}"></label><button id="setodo">Update miles</button></div>
  ${mine.length ? `<div class="mine"><h2>Tell Claude about these</h2><p>They're only saved on this screen. Send a photo of this box in a chat and they go in your real log.</p>${mine.map(k => `<div class="bar"><span style="flex:1"><b>${esc(G.due.items.find(i => i.key === k).t)}</b>, ${done[k].d}, ${L.mi(done[k].odo)}</span><button data-undo="${esc(k)}">Undo</button></div>`).join('')}</div>` : ''}
  ${box('Due now', 'DUE')}${box('Coming up', 'SOON')}${box('Later', 'OK')}<p class="note">Follows Honda's severe schedule: miles or time, whichever comes first. Tap a job to mark it done.</p>`;
}
function job(id) { const j = G.jobs.find(x => x.id === id);
  return `<h1>${(JOB[id] || [j.t])[0]}</h1>${j.draft ? '<p class="mine" style="margin:0 0 .8rem">Draft: some steps here are not from a manual. Check the labels.</p>' : ''}${j.sched.length ? `<p class="note">${j.sched.join('. ')}</p>` : ''}
  ${/checkbox/.test(j.html) || j.links.length ? `<div class="bar">${/checkbox/.test(j.html) ? `<a class="btn go big1" href="#/job/${id}/go">${count(id) ? 'Keep going, step by step' : 'Start, step by step'}</a>` : ''}${j.links.map(l => `<a class="btn" href="${l[1]}">${I('image-multiple')}${l[0]}</a>`).join('')}</div>` : ''}
  <div class="prog"><span id="cnt"></span><span class="track"><i id="fillbar"></i></span></div><div class="b" id="job">${j.html}</div><h2>About these steps</h2><div class="b note">${j.intro}</div><div class="bar"><button id="untick">Clear all ticks</button></div>`; }

/* Home */
function dial() {
  const f = (k, re) => { for (const [g, i] of groups(k)) { const j = g.rows.findIndex(r => re.test(L.strip(r[0]))); if (j >= 0) return { to: `#/look/${i}/${j}`, v: L.strip(g.rows[j][1] + ' ' + g.rows[j][2].map(x => x[1]).join(' ')) }; } return { v: '' }; };
  const out = [], cell = (n, x, re, html) => { const m = re.exec(x.v); if (m) out.push(`<a href="${x.to}"><div class="n">${n}</div><div class="big">${html(m)}</div></a>`); };
  cell('Tire pressure, cold', f('tires', /^Cold pressure/), /Front (\d+) psi.*?rear (\d+) psi/, m => `<span><i>Front</i>${m[1]}</span><span><i>Rear</i>${m[2]}</span>`);
  cell('Lug nuts', f('tires', /^Lug nuts/), /(\d+) lbf·ft/, m => m[1] + '<small>lbf·ft</small>');
  cell('Oil, ' + (/\d+W-\d+/.exec(f('fluids', /^Engine oil$/).v) || [''])[0], f('fluids', /^Engine oil$/), /([\d.]+) US qt/, m => m[1] + '<small>qt</small>');
  cell('Spare tire', f('tires', /^Compact spare/), /(\d+) psi/, m => m[1] + '<small>psi</small>');
  return `<div class="dial">${out.join('')}</div>`;
}
function home() {
  const d = dueNow().filter(r => r.st !== 'OK'), open = G.jobs.filter(j => count(j.id));
  return `<h1 hidden>Accord Garage</h1>${dial()}<div class="cols"><section><h2>Need help now?</h2><div class="tiles three3">${roadTiles(['towing', 'moonroof-won-t-close'])}${tile('#/trouble', 'Something else', 'stethoscope')}</div></section>
  <section>${open.length ? `<h2>Pick up where you left off</h2><div class="set">${open.slice(0, 2).map(j => jobLine(j, [])).join('')}</div>` : ''}<h2>${d.length ? d.length + ' things due' : "What's due"}</h2><div class="set">${d.length ? d.slice(0, 3).map(r => line(r.s.job ? '#/job/' + r.s.job : '#/due', esc(r.s.t), '', '', '', pill(r.st))).join('') : '<div class="ln">Nothing right now</div>'}${line('#/due', d.length > 3 ? 'See all ' + d.length : 'See the full list', '')}</div></section></div><h2>Make this app better</h2><div class="set">${line('#/report', 'Report for Claude', 'See and send what you did and what went wrong', 'message-alert')}</div>`.replace('>1 things due', '>1 thing due');
}
function settings() { const m = (k, t) => `<button data-mode="${k}" class="${look.mode === k ? 'go' : ''}" aria-pressed="${look.mode === k}">${t}</button>`;
  return `<h1>Settings</h1><h2>Text size</h2><div class="bar"><button id="small">Smaller</button><button id="big">Larger</button></div><h2>Colors</h2><div class="bar">${Nat ? '' : m('auto', 'Same as my device')}${m(Nat && look.mode !== 'day' ? look.mode : 'night', 'Dark')}${m('day', 'Light, for daytime')}</div>
  <h2>Report</h2><div class="bar"><a class="btn" href="#/report">${I('message-alert')}Report for Claude</a></div><h2>About</h2><p class="note">Your repair notes as of ${G.built}. ${G.web ? 'This is the web copy: some private notes and two picture guides are only in the installed app.' : 'Works with no internet, except videos.'} Use it parked.</p>
  <p class="note"><span class="tag v">VERIFIED</span> read in a manual or service bulletin. <span class="tag">OFFICIAL RECORD</span> government data. <span class="tag c">COMMUNITY</span> forums and videos. <span class="tag u">UNVERIFIED</span> check it before you rely on it. "OM p." is a page in the owner's manual.</p>`; }

/* Search */
const TYPE = { Fuse: 'fuse', Spec: 'ruler', 'Quick answer': 'check', Roadside: 'car-emergency', Job: 'wrench', Symptom: 'stethoscope', 'Known problem': 'car-info' }, SHOW = { Spec: 'Spec', 'Quick answer': 'Answer', Roadside: 'Roadside help' };
const jobName = o => o.type === 'Job' ? (JOB[o.to.slice(6)] || [o.name])[0] : noLinks(o.name);
function results(text) {
  const r = L.search(ix, text), bad = o => /disagree|version|^Not/i.test(o.type), lead = r[0] && !bad(r[0]) && /Fuse|Spec|Quick/.test(r[0].type) ? r[0] : null;
  if (!r.length) return `<h1>Nothing found</h1><p class="note">Try one or two plain words. If it isn't here, ask Claude in a chat.</p>${ideas()}`;
  return `${lead ? `<a class="best" href="${lead.to}"><div class="n">${noLinks(lead.name)}</div><div class="val">${esc(L.strip(lead.sub))}</div></a>` : ''}<div class="set">${r.slice(lead ? 1 : 0).map(o => line(o.to, jobName(o), '', bad(o) ? 'alert' : TYPE[o.type] === 'ruler' ? 'text-box-search-outline' : TYPE[o.type], bad(o) ? 'amb' : '').replace('</b>', `</b><small class="v">${esc(L.strip(o.sub))}</small><small>${SHOW[o.type] || o.type}</small>`)).join('')}</div>`;
}
const ideas = () => `<div class="bar">${['Engine oil', 'Coolant', 'Radio fuse', 'Headlight bulb', 'Spark plugs', 'Dead battery', 'Shake', 'Squeal'].map(x => `<button data-q="${x}">${x}</button>`).join('')}</div>`;


/* The log. Stays on this device until the owner sends a report. */
const LG = window.Log; let ev = get('log', []), logOn = get('logOn', true), how = 'tap', shown = null, saveT;
const save = () => { clearTimeout(saveT); saveT = 0; ev = LG.trim(ev); put('log', ev); };
function log(k, o) { if (!logOn && k !== 'note') return; ev.push(Object.assign({ t: Date.now(), k }, o)); if (k === 'note' || k === 'err') save(); else if (!saveT) saveT = setTimeout(save, 800); }
addEventListener('pagehide', save); let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save(); } else if (hid) { log('away', { ms: Date.now() - hid }); hid = 0; } });
addEventListener('error', e => log('err', { n: shown && shown.n, x: String(e.message).slice(0, 160) + (e.lineno ? ' line ' + e.lineno : '') })); addEventListener('unhandledrejection', e => log('err', { n: shown && shown.n, x: String(e.reason).slice(0, 160) }));
const short = (s, n) => { s = L.strip(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const no = m => { log('bad', { n: shown && shown.n, x: m }); toast(m); };
let taps = []; document.addEventListener('click', e => {
  const el = e.target.closest('a,button,input,textarea,label,summary,select'), x = short((el || e.target).textContent || (el || e.target).getAttribute('aria-label') || '', 60), now = Date.now();
  if (e.clientX || e.clientY) { taps = taps.filter(t => now - t.t < 1500 && Math.abs(t.x - e.clientX) < 30 && Math.abs(t.y - e.clientY) < 30).concat({ t: now, x: e.clientX, y: e.clientY }); if (taps.length === 4 && x && !(el && el.matches('[data-tick],[data-go],#small,#big'))) log('mash', { n: shown && shown.n, x }); }
  if (!el && x && !['page', 'main', 'nav'].includes(e.target.id) && !String(getSelection())) log('dead', { n: shown && shown.n, x });
}, true);
log('start', { v: G.version });

/* One step at a time. Everything on the checklist page between the ticks (specs, warnings) becomes part of a screen, so nothing is skipped. */
const stepKey = b => L.norm(b.parentNode.textContent).slice(0, 60);      // by wording, so ticks survive an app update that adds steps
function screens(j) {
  const box = document.createElement('div'); box.innerHTML = j.html; const out = []; let head = '', wait = '', n = 0;
  const flush = always => { if (wait && (always || /<table|<pre/.test(wait) || L.strip(wait).length > 260)) { out.push({ read: wait, head }); wait = ''; } };
  Array.from(box.children).forEach(c => {
    if (c.tagName === 'H2') { flush(true); head = c.innerHTML; return; }
    if (!c.querySelector('input[type=checkbox]')) { wait += c.outerHTML; return; }
    Array.from(c.children).forEach(li => { const b = li.querySelector('input[type=checkbox]'); if (!b) { wait += '<div>' + li.innerHTML + '</div>'; return; } flush(false); out.push({ head, pre: wait, key: stepKey(b), html: li.querySelector('.stxt').innerHTML, n: ++n }); wait = ''; });
  }); flush(true); return out;
}
const stepsOf = s => s.filter(x => x.key), firstOpen = (s, t) => { const i = s.findIndex(x => x.key && !t[x.key]); return i < 0 ? s.length : Object.keys(t).length ? i : 0; };
function setTick(j, s, key, on) { const t = ticks[j.id] = ticks[j.id] || {}, x = s.find(z => z.key === key); if (on) t[key] = 1; else delete t[key]; put('ticks', ticks);
  log(on ? 'tick' : 'untick', { job: (JOB[j.id] || [j.t])[0], step: short(x ? x.html : key, 80), done: s.filter(z => z.key && t[z.key]).length, of: stepsOf(s).length }); }
function guided(id, at) {
  const j = G.jobs.find(x => x.id === id), s = screens(j), t = ticks[id] || {}, i = at == null ? firstOpen(s, t) : Math.min(+at, s.length), all = stepsOf(s), n = all.filter(x => t[x.key]).length, x = s[i], name = (JOB[id] || [j.t])[0];
  const top = `<div class="gtop"><h1>${name}</h1><a class="btn" href="#/job/${id}">See all steps</a></div><div class="prog" style="position:static"><span id="cnt">${n} of ${all.length} done</span><span class="track"><i style="width:${100 * n / (all.length || 1)}%"></i></span></div>`;
  const foot = (a, c) => `<div class="gfoot"><button data-go="${i - 1}" ${i ? '' : 'disabled'}>Go back</button>${c}${a}</div>`, oops = `<a class="btn oops" href="#/note">${I('message-alert')}I messed up or I'm stuck</a>`;
  if (!x) { const miss = all.filter(z => !t[z.key]), item = G.due.items.filter(d => d.job === id);
    return `<div class="guided">${top}<div class="gbody"><h2>${miss.length ? miss.length + (miss.length === 1 ? ' step' : ' steps') + ' not ticked' : 'All steps done'}</h2>${miss.length ? `<div class="set">${miss.map(z => `<button class="ln miss" data-go="${s.indexOf(z)}"><span>${short(z.html, 110)}</span>${I('chevron-right')}</button>`).join('')}</div>` : ''}
      <div class="bar"><a class="btn" href="#/note">${I('message-alert')}Write how it went</a>${item.length ? '<a class="btn go" href="#/due">Record it in What\'s due</a>' : ''}</div></div>${foot(`<a class="btn go big1" href="#/jobs">Finish</a>`, '')}</div>`; }
  const big = L.strip(x.html || '').length;
  return `<div class="guided">${top}<div class="gbody">${x.head ? `<p class="ghead">${noLinks(x.head)}</p>` : ''}${x.key ? `${x.pre ? `<div class="mine b">${x.pre}</div>` : ''}<div class="gstep ${big > 420 ? 's' : big > 180 ? 'm' : ''}">${x.html}</div>${t[x.key] ? '<p class="OK"><b>Already ticked</b></p>' : ''}` : `<div class="b">${x.read}</div>`}<div class="bar">${oops}</div></div>
    ${x.key ? foot(`<button class="go big1" data-tick="${i}">Done, next</button>`, `<button data-go="${i + 1}" data-skip="1">Skip</button>`) : foot(`<button class="go big1" data-go="${i + 1}">I read this, next</button>`, '')}</div>`;
}

/* Tell Claude */
const WHAT = ['I messed up', "I'm stuck", "Couldn't find something", 'Wrong or missing info', 'Confusing', "Didn't work", 'Idea'];
let from = null, draft = { what: '', x: '' };
function noteFrom() { if (!shown || shown.p === '#/note') return from; const m = /^#\/job\/([^/]+)\/go/.exec(shown.p), f = { p: shown.p, n: shown.n };
  if (m) { const s = screens(G.jobs.find(j => j.id === m[1])), at = /go\/(\d+)/.exec(shown.p), x = s[at ? +at[1] : firstOpen(s, ticks[m[1]] || {})]; if (x) f.step = x.key ? 'step ' + x.n + ', ' + short(x.html, 90) : short(x.head || x.read, 90); } return f; }
const notePage = () => `<h1>What happened?</h1><p class="note">${from ? 'About: ' + esc(from.n) + (from.step ? ', ' + esc(from.step) : '') : ''}</p><div class="chips" role="group" aria-label="What happened">${WHAT.map(w => `<button data-what="${esc(w)}" aria-pressed="${draft.what === w}" class="${draft.what === w ? 'go' : ''}">${w}</button>`).join('')}</div>
  <label class="f" style="max-width:44rem">Say more, if you want<textarea id="ntext" rows="2" placeholder="Like: rounded off the drain bolt, or searched for wheel bearing torque">${esc(draft.x)}</textarea></label><div class="bar"><button class="go" id="nsave">Save</button><a class="btn" href="#/report">See my report</a></div><p class="note">Saved on this screen only. It goes in the report you send to Claude.</p>`;
const info = () => ['App: ' + (Nat ? 'installed app' : G.web ? 'website' : 'browser') + ' ' + G.version + ', notes from ' + G.built, 'Screen: ' + innerWidth + ' x ' + innerHeight + ', text ' + look.size + ', ' + (document.documentElement.classList.contains('day') ? 'light' : 'dark'), 'Browser: ' + ((/(Android [\d.]+|iPhone OS [\d_]+|Windows|Mac OS X)/.exec(navigator.userAgent) || ['unknown'])[0]) + ', ' + ((/(Chrome|Firefox|Version)\/[\d]+/.exec(navigator.userAgent) || ['unknown'])[0])];
function reportPage() {
  const r = LG.analyze(ev), l = (t, x) => x ? `<div class="fact"><div class="n">${t}</div><div class="val">${x}</div></div>` : '';
  return `<h1>Report for Claude</h1><p class="note">What you did in the app and where it got in your way. It stays on this screen until you send it.</p>
  <div class="bar"><button class="go" id="rsend">${I('send')}Send report</button><button id="rcopy">${I('content-copy')}Copy it</button></div><p class="note">Paste or share it into a Claude chat. On the radio with no internet, take a photo of this page.</p>
  <h2>What you wrote</h2>${r.notes.length ? `<div class="set">${r.notes.slice().reverse().map(e => `<div class="ln"><span><b>${esc(e.what)}</b><small class="v" style="-webkit-line-clamp:6">${esc(e.x || '')}</small><small>${esc(e.n)}${e.step ? ', ' + esc(e.step) : ''}</small></span><button data-delnote="${e.t}">Delete</button></div>`).join('')}</div>` : `<p class="note">Nothing yet. Tap ${'the speech bubble'} at the top right of any page when something goes wrong.</p>`}
  <h2>What the app noticed</h2><div class="set">${l('App errors', r.err.length) + l('Searches that found nothing', esc(Array.from(new Set(r.none)).join(', '))) + l('Pages left right away', esc(Array.from(new Set(r.quick)).join(', '))) + l('Taps on things that aren\'t buttons', r.dead.length) + l('Ticks taken back', r.untick.length) + l('Jobs worked on', esc(r.jobs.map(j => j.job + ' (' + j.done + ' of ' + j.of + ')').join(', '))) + l('Pages opened', r.visits.reduce((a, v) => a + v.c, 0))}</div>
  <details class="about"><summary>See exactly what gets sent</summary><pre id="rtext">${esc(LG.report(ev, info()))}</pre></details>
  <h2>Log</h2><div class="bar"><button id="rtoggle">${logOn ? 'Stop logging' : 'Start logging'}</button><button id="rerase">Erase and start fresh</button></div><p class="note">${logOn ? 'Logging is on.' : 'Logging is off. Notes you write are still saved.'} Erase it after you've sent a report. Your ticks and miles stay.</p>`;
}
async function copyReport(text) { if (Nat && Nat.copyText) { Nat.copyText(text); return true; } try { await navigator.clipboard.writeText(text); return true; } catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* not allowed here */ } a.remove(); return ok; } }
async function sendReport(copyOnly) { log('share', {}); save(); const text = LG.report(ev, info());
  if (!copyOnly) { if (Nat && Nat.share) return Nat.share(text); if (navigator.share) try { await navigator.share({ title: 'Accord Garage report', text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  if (await copyReport(text)) toast('Copied. Paste it into a Claude chat.'); else { const d = page.querySelector('details.about'); if (d) d.open = true; toast('Copying is blocked here. Take a photo instead.'); } }

/* Suggestions when the search box is tapped, so there's less to type */
function suggest(on) { const el = $('sug'); if (!on || q.value) { el.hidden = true; return; }
  const seen = new Set(), rec = []; for (let i = ev.length - 1; i >= 0 && rec.length < 5; i--) { const e = ev[i]; if (e.k === 'open' && /^#\/(look|job|sym|road|tree)\/./.test(e.p) && !/\/go/.test(e.p) && !seen.has(e.n)) { seen.add(e.n); rec.push(e); } }
  el.innerHTML = (rec.length ? `<h3>Opened lately</h3><div class="bar">${rec.map(e => `<a class="btn" href="${esc(e.p)}">${I('history')}${esc(e.n)}</a>`).join('')}</div>` : '') + '<h3>Common searches</h3>' + ideas(); el.hidden = false; }

const scroll = {}, trail = [];
function render() {
  const h = location.hash || '#/home', p = h.slice(2).split('/').map(decodeURIComponent), last = trail[trail.length - 1]; let out, wentBack = false;
  if (last && last !== h) scroll[last] = page.scrollTop;
  if (p[0] === 'note' && last !== h && trail[trail.length - 2] !== h) from = noteFrom();
  try {
    out = p[0] === 'home' ? home() : p[0] === 'trouble' || (p[0] === 'road' && !p[1]) || (p[0] === 'sym' && !p[1]) ? trouble() : p[0] === 'road' ? (r => `<h1>${r.t}</h1><div class="b road">${r.html}</div>`)(G.road.find(r => r.id === p[1]))
      : p[0] === 'look' ? lookPage(p[1], p[2]) : p[0] === 'jobs' ? jobs() : p[0] === 'job' ? (p[2] === 'go' ? guided(p[1], p[3]) : job(p[1])) : p[0] === 'note' ? notePage() : p[0] === 'report' ? reportPage() : p[0] === 'sym' ? (p[1] === 'trees' ? trees() : p[2] == null ? symList(p[1]) : symptom(p[1], p[2]))
      : p[0] === 'tree' ? (t => `<h1>${t.t}</h1><div class="b road">${t.html}</div>`)(G.trees.find(t => t.id === p[1])) : p[0] === 'due' ? due() : p[0] === 'set' ? settings() : p[0] === 'q' ? (p[1] ? results(p[1]) : `<h1>Search</h1>${ideas()}`) : null;
  } catch (e) { log('err', { n: h, x: String(e.message).slice(0, 160) }); out = null; }
  if (!out) { location.replace('#/home'); return; }
  if (h !== last) { if (trail[trail.length - 2] === h) { trail.pop(); wentBack = true; } else if (last && ((p[0] === 'q' && last.startsWith('#/q/')) || (p[2] === 'go' && last.startsWith('#/job/' + p[1] + '/go')))) trail[trail.length - 1] = h; else trail.push(h); }
  const keep = h === last ? page.scrollTop : wentBack ? scroll[h] || 0 : 0, tab = TAB[p[0]] || p[0];
  page.innerHTML = out;
  $('nav').innerHTML = NAV.map(([k, t, ic]) => `<a href="#/${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${I(ic)}${t}</a>`).join('');
  if (p[0] !== 'q') { const same = shown && p[2] === 'go' && shown.p.startsWith('#/job/' + p[1] + '/go'), n = p[0] === 'home' ? 'Home' : short((p[0] === 'look' && p[2] != null && page.querySelector('.pick') ? page.querySelector('.pick').querySelector('.n').textContent + ', ' : '') + page.querySelector('h1').textContent + (p[0] === 'look' && page.querySelector('.seg .on') ? ', ' + page.querySelector('.seg .on').textContent.toLowerCase() : '') + (p[2] === 'go' ? ', step by step' : p[0] === 'due' ? ", what's due" : ''), 80); if (h !== last && !same) log('open', { p: h, n, how: wentBack ? 'back' : how }); shown = { p: h, n }; } else shown = { p: h, n: 'Search results' }; how = 'tap';
  $('sug').hidden = true; $('gear').hidden = !NAV.some(n => n[0] === p[0] && !p[1]); $('flag').hidden = p[0] === 'note' || p[0] === 'report';
  $('back').hidden = NAV.some(n => n[0] === p[0] && !p[1]) || p[0] === 'due';
  if (document.activeElement !== q) q.value = p[0] === 'q' ? p[1] || '' : ''; $('clear').hidden = !q.value;
  if (p[0] === 'job' && !p[2]) wireJob(p[1]);
  document.body.classList.toggle('going', p[2] === 'go');
  const pick = h !== last && !wentBack && page.querySelector('.pick'); page.scrollTop = keep; if (pick) pick.scrollIntoView({ block: 'nearest' });
  if (Nat) Nat.keepOn(p[0] === 'job' || p[0] === 'road');
}
addEventListener('hashchange', () => { render(); if (location.hash.startsWith('#/q/') && document.activeElement !== q) settle(); });
$('back').innerHTML = I('arrow-left'); $('clear').innerHTML = I('close'); $('gear').innerHTML = I('cog'); $('mag').innerHTML = I('magnify'); $('flag').innerHTML = I('message-alert');
$('back').onclick = () => { if (trail.length > 1) return history.back(); const p = (location.hash || '').slice(2).split('/'); location.replace('#/' + (p[2] === 'go' ? 'job/' + p[1] : p[0] === 'sym' && p[2] != null ? 'sym/' + p[1] : PARENT[p[0]] || 'home')); };

function wireJob(id) {
  const boxes = Array.from(page.querySelectorAll('#job input[type=checkbox]')), t = ticks[id] = ticks[id] || {};
  const key = stepKey, j = G.jobs.find(x => x.id === id), s = screens(j);
  const paint = () => { boxes.forEach(b => b.closest('li').classList.toggle('done', b.checked)); const n = boxes.filter(b => b.checked).length; $('cnt').textContent = n + ' of ' + boxes.length + ' done'; $('fillbar').style.width = 100 * n / (boxes.length || 1) + '%'; };
  boxes.forEach(b => { b.checked = !!t[key(b)]; b.onchange = () => { setTick(j, s, key(b), b.checked); paint(); }; }); paint();
}
page.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.q) { lastQ = ''; location.hash = '#/q/' + encodeURIComponent(b.dataset.q); return; }
  if (b.dataset.go != null || b.dataset.tick != null) { const id = location.hash.split('/')[2]; let to = +b.dataset.go; if (b.dataset.tick != null) { const j = G.jobs.find(x => x.id === id), s = screens(j); to = +b.dataset.tick + 1; if (!(ticks[id] || {})[s[to - 1].key]) setTick(j, s, s[to - 1].key, true); }
    if (b.dataset.skip) { const x = screens(G.jobs.find(j => j.id === id))[to - 1]; log('skip', { n: shown.n, x: short(x.html, 80) }); }
    history.replaceState(null, '', '#/job/' + id + '/go/' + to); render(); page.scrollTop = 0; return; }
  if (b.dataset.what) { draft.x = $('ntext').value; draft.what = b.dataset.what; return render(); }
  if (b.dataset.delnote) { ev = ev.filter(x => !(x.k === 'note' && x.t === +b.dataset.delnote)); save(); return render(); }
  if (b.dataset.undo) { log('undo', { x: b.dataset.undo }); delete done[b.dataset.undo]; put('done', done); return render(); }
  if (b.dataset.mode) { look.mode = b.dataset.mode; applyLook(); return render(); }
  const num = el => +el.value.replace(/[^\d]/g, '');
  if (b.dataset.done) { const box = b.closest('details'), n = num(box.querySelector('[data-o]')), d = box.querySelector('[data-d]').value; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > today()) return no('Pick the date it was done'); if (!(n > 0 && n <= 999999)) return no('Type the odometer reading');
    done[b.dataset.done] = { d, odo: n }; log('done', { x: b.dataset.done + ', ' + d + ', ' + L.mi(n) }); put('done', done); if (n > odo()) put('odo', n); render(); page.scrollTop = 0; return toast('Marked done'); }
  switch (b.id) {
    case 'nsave': { draft.x = $('ntext').value.trim(); if (!draft.what && !draft.x) return no('Pick one, or type something'); log('note', Object.assign({ what: draft.what || 'Note', x: draft.x }, from || { n: 'Home' })); draft = { what: '', x: '' }; toast('Saved for your report'); if (trail.length > 1) history.back(); else location.hash = '#/home'; return; }
    case 'rsend': return sendReport(false);
    case 'rcopy': return sendReport(true);
    case 'rtoggle': logOn = !logOn; put('logOn', logOn); return render();
    case 'rerase': if (b.dataset.sure) { ev = []; save(); render(); toast('Erased'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase'; } return;
    case 'small': look.size = Math.max(15, look.size - 2); return applyLook();
    case 'big': look.size = Math.min(29, look.size + 2); return applyLook();
    case 'untick': if (b.dataset.sure) { log('clear', { x: shown.n }); delete ticks[location.hash.slice(6)]; put('ticks', ticks); render(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to clear'; } return;
    case 'setodo': { const n = num($('odo')); if (n < G.due.odo) return no('Your notes already show ' + L.mi(G.due.odo)); if (n > 999999) return no('Check that number'); put('odo', n); log('miles', { x: n }); render(); return toast('Miles updated'); }
  }
});
let st, qt, lastQ = ''; const settle = () => { clearTimeout(qt); const v = q.value.trim(); if (!v || v === lastQ || !location.hash.startsWith('#/q/')) return; lastQ = v; const r = L.search(ix, v), b = page.querySelector('.best .val'); log('search', { q: v.slice(0, 80), r: r.length, top: b ? short(b.textContent, 60) : '' }); };
page.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && location.hash.startsWith('#/q/')) { settle(); const l = Array.from(page.querySelectorAll('.best, .set .ln')); log('pick', { i: l.indexOf(a) + 1, n: short((a.querySelector('.n, b') || a).textContent, 60) }); how = 'search'; } }, true);
q.addEventListener('focus', () => suggest(true)); document.addEventListener('pointerdown', e => { if (!e.target.closest('#sug, #find')) $('sug').hidden = true; });
$('sug').addEventListener('click', e => { const b = e.target.closest('[data-q]'); $('sug').hidden = true; if (b) { lastQ = ''; location.hash = '#/q/' + encodeURIComponent(b.dataset.q); q.blur(); } });
const go = () => { const v = q.value.trim(), h = '#/q/' + encodeURIComponent(v); $('clear').hidden = !q.value; if (!v) { if (location.hash.startsWith('#/q/')) history.back(); return; }
  if (location.hash.startsWith('#/q/')) { history.replaceState(null, '', h); render(); } else location.hash = h; };
q.addEventListener('input', () => { clearTimeout(st); st = setTimeout(go, 120); clearTimeout(qt); qt = setTimeout(settle, 1500); if (!q.value) lastQ = ''; suggest(!q.value); });
$('find').addEventListener('submit', e => { e.preventDefault(); clearTimeout(st); go(); setTimeout(settle, 60); q.blur(); page.focus(); });
$('clear').onclick = () => { q.value = ''; q.focus(); go(); };
applyLook(); render();
