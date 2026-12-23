'use strict';
const G = window.G, L = window.Logic, Nat = window.GarageNative, $ = id => document.getElementById(id), page = $('page'), q = $('q');
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked: carry on */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ix = L.makeIndex(G), today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
let done = get('done', {}), ticks = get('ticks', {}), look = get('look', { size: 19, day: false });
const odo = () => Math.max(get('odo', 0), G.due.odo);
let tt; const toast = m => { $('toast').textContent = m; $('toast').className = 'on'; clearTimeout(tt); tt = setTimeout(() => $('toast').className = '', 3000); };
function applyLook() { document.documentElement.style.setProperty('--fs', look.size + 'px'); document.documentElement.classList.toggle('day', look.day); put('look', look); }

const NAV = [['home', 'Home'], ['road', 'Roadside'], ['look', 'Look up'], ['jobs', 'Jobs'], ['sym', 'Symptoms'], ['due', "What's due"]];
const tile = (to, t, s, c) => `<a class="tile ${c || ''}" href="${to}"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</a>`;
const HOT = { overheating: 1, 'engine-won-t-start': 1, 'warning-lights-while-driving': 1, 'flat-tire': 1, 'jump-start': 1 };
const road = () => G.road.map(r => tile('#/road/' + r.id, r.t, '', HOT[r.id] ? 'hot' : '')).join('');
const dueNow = () => L.dueRows(G.due.items, odo(), today(), done);
const count = id => { const t = ticks[id] || {}; return Object.keys(t).filter(k => t[k]).length; };
const jobTile = j => { const n = count(j.id); return tile('#/job/' + j.id, j.t, (n ? n + ' ticked. ' : '') + (j.links.length ? 'Has a picture guide. ' : '') + (j.draft ? 'Draft, not fully sourced.' : ''), ''); };

function home() {
  const d = dueNow().filter(r => r.st !== 'OK'), open = G.jobs.filter(j => count(j.id));
  return `<h1>Roadside help</h1><div class="grid" style="margin-top:.7rem">${road()}</div>
  ${open.length ? `<h2>Jobs you started</h2><div class="grid">${open.map(jobTile).join('')}</div>` : ''}
  <h2>Quick answers</h2><div class="bar">${['Tire pressure', 'Lug nuts', 'Engine oil', 'Coolant', 'ATF', 'Radio fuse', 'Battery'].map(x => `<button data-q="${x}">${x}</button>`).join('')}</div>
  <h2>What's due</h2><div class="list">${d.length ? d.slice(0, 4).map(dueRow).join('') : '<p>Nothing is due right now.</p>'}</div>
  <div class="bar">${d.length > 4 ? `<a class="btn" href="#/due">See all ${d.length}</a>` : ''}</div>
  <h2>Screen</h2><div class="bar"><button id="day">${look.day ? 'Use dark colors' : 'Use daytime colors'}</button><button id="small">Smaller text</button><button id="big">Larger text</button></div>
  <p class="note">Use this parked. Notes copied from your repair files on ${G.built}. "OM p." means that page of the owner's manual. ${G.web ? 'This is the web copy: some private notes and two picture guides are only in the installed app.' : 'No internet needed, except for videos.'}</p>`;
}
const dueRow = r => `<div class="row duer"><span class="st ${r.st}">${{ DUE: 'Due', SOON: 'Due soon', OK: 'OK' }[r.st]}</span><div><b>${esc(r.s.t)}</b><div class="x">${esc(r.when)}. ${r.last ? 'Last done ' + esc(r.last.txt) + (r.last.odo != null ? ', ' + L.mi(r.last.odo) : '') : ''}${r.last && r.last.mine ? ' (typed in here)' : ''}</div></div>${r.s.job ? `<a class="btn" href="#/job/${r.s.job}">How to</a>` : ''}</div>`;
function due() {
  const mine = Object.keys(done).filter(k => { const s = G.due.items.find(i => i.key === k); return s && (!s.last || done[k].d >= s.last.d); });
  return `<h1>What's due</h1><p class="note">Honda's severe schedule: whichever comes first, miles or time.</p>
  <div class="three"><label class="f">Odometer now<input id="odo" inputmode="numeric" value="${odo()}"></label><button id="setodo">Update miles</button></div>
  <div class="list" style="margin-top:1rem">${dueNow().map(dueRow).join('')}</div>
  <h2>Mark a job done</h2><div class="three"><label class="f">Job<select id="dk" style="font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:.6rem;min-height:2.9rem;width:100%;margin-top:.2rem">${G.due.items.map(i => `<option value="${i.key}">${esc(i.t)}</option>`).join('')}</select></label>
  <label class="f">Date<input id="dd" type="date" value="${today()}"></label><label class="f">Odometer<input id="do" inputmode="numeric" value="${odo()}"></label><button class="go" id="dsave">Mark done</button></div>
  ${mine.length ? `<h2>Tell Claude</h2><p class="note">These are only saved on this screen. Send them in a chat (a photo works) so your real log gets them.</p><div class="list">${mine.map(k => `<div class="row bar" style="margin:0"><span style="flex:1">${esc(G.due.items.find(i => i.key === k).t)}: ${done[k].d}, ${L.mi(done[k].odo)}</span><button data-undo="${k}">Undo</button></div>`).join('')}</div>` : ''}`;
}
const WARN = r => /disagree|version|Not/i.test(r.type);
function group(i, j) {
  const g = G.look[i], pick = j == null ? -1 : +j;
  return `<h1>${g.t}</h1>${g.note ? `<div class="note b">${g.note}</div>` : ''}<div class="${g.k === 'fuses' ? 'fuses' : 'list'}">${g.rows.map((r, n) => { const w = L.warn(g, r); return g.k === 'fuses'
    ? `<div class="row ${n === pick ? 'pick' : ''}" id="r${n}"><span class="n">${r[0]}</span><b>${r[1]}</b><span>${r[2][0][1]}</span></div>`
    : `<div class="row ${n === pick ? 'pick' : ''}" id="r${n}"><div class="n">${r[0]}</div><div class="v">${r[3] ? `<span class="n">${esc(r[3])}: </span>` : ''}${r[1]}</div>${w ? `<div class="x SOON">${esc(w.type)}</div>` : ''}${r[2].map(x => `<div class="x">${esc(x[0])}: ${x[1]}</div>`).join('')}</div>`; }).join('')}</div>`;
}
const symList = () => `<h1>Symptoms</h1><p class="note">Cheapest checks first. Get trouble codes read before buying parts.</p>${G.trees.length ? '<div class="bar"><a class="btn" href="#/sym/trees">Problems this car already has</a></div>' : ''}` +
  G.sym.map((s, i) => `<h2>${esc(s.t)}</h2><div class="grid">${s.items.map((x, j) => tile(`#/sym/${i}/${j}`, x.n)).join('')}</div>`).join('');
function symptom(i, j) { const x = G.sym[i].items[j];
  return `<h1>${x.n}</h1><h2>Do this, in order</h2><div class="b road"><ol class="steps num">${x.steps.map(s => `<li><label><span class="stxt">${s}</span></label></li>`).join('')}</ol></div>${x.match ? `<h2>On this car</h2><p>${x.match}</p>` : ''}${x.fix ? `<h2>How to fix it</h2><p>${x.fix}</p>` : ''}`; }
function job(id) { const j = G.jobs.find(x => x.id === id);
  return `<h1>${j.t}</h1>${j.draft ? '<p class="banner">Draft: some steps here are not from a manual. Check the labels.</p>' : ''}${j.sched.length ? `<p class="note">${j.sched.join('. ')}</p>` : ''}
  <div class="bar">${j.links.map(l => `<a class="btn go" href="${l[1]}">${l[0]}</a>`).join('')}<span id="cnt" class="note" style="margin:0"></span><button id="untick">Clear ticks</button></div><div class="b" id="job">${j.html}</div><h2>About these steps</h2><div class="b note">${j.intro}</div>`; }

function results(text) {
  const r = L.search(ix, text);
  return `<h1>${r.length ? 'Results' : 'Nothing found'}</h1>${r.length ? '' : `<p class="note">Try one or two plain words, like "coolant" or "headlight". If it isn't here, ask Claude in a chat.</p>`}
  <div class="list" style="margin-top:.7rem">${r.map(o => `<a class="row res" href="${o.to}"><span>${o.name}</span><em class="${WARN(o) ? 'w' : ''}">${o.type}</em><span class="v">${esc(L.strip(o.sub))}</span></a>`).join('')}</div>`.replace(/(<span>)(.*?)(<\/span>)/g, (m, a, b, c) => a + b.replace(/<\/?a[^>]*>/g, '') + c);
}

const scroll = {}; let here = '';
function render() {
  if (here) scroll[here] = page.scrollTop;
  const h = location.hash || '#/home', p = h.slice(2).split('/').map(decodeURIComponent); let out, tab = p[0], bad = false;
  try {
    out = p[0] === 'home' ? home() : p[0] === 'road' ? (p[1] ? (r => `<h1>${r.t}</h1><div class="b road">${r.html}</div>`)(G.road.find(r => r.id === p[1])) : `<h1>Roadside help</h1><div class="grid" style="margin-top:.7rem">${road()}</div>`)
      : p[0] === 'look' ? (p[1] ? group(p[1], p[2]) : `<h1>Look up</h1>` + [['fluids', 'Fluids'], ['tires', 'Tires'], ['fuses', 'Fuses'], ['bulbs', 'Bulbs'], ['battery', 'Battery'], ['specs', 'All specs and torques']].map(([k, t]) => `<h2>${t}</h2><div class="grid">${G.look.map((g, i) => g.k === k ? tile('#/look/' + i, g.t, g.rows.length ? g.rows.length + ' entries' : '') : '').join('')}</div>`).join(''))
      : p[0] === 'jobs' ? `<h1>Jobs</h1><div class="grid" style="margin-top:.7rem">${G.jobs.map(jobTile).join('')}</div>` : p[0] === 'job' ? (tab = 'jobs', job(p[1])) : p[0] === 'sym' ? (p[1] === 'trees' ? `<h1>Problems this car already has</h1><p class="note">As of ${G.built}.</p><div class="grid">${G.trees.map(t => tile('#/tree/' + t.id, L.strip(t.t))).join('')}</div>` : p[1] ? symptom(p[1], p[2]) : symList())
      : p[0] === 'tree' ? (tab = 'sym', (t => `<h1>${t.t}</h1><div class="b road">${t.html}</div>`)(G.trees.find(t => t.id === p[1]))) : p[0] === 'due' ? due() : p[0] === 'q' ? results(p[1] || '') : null;
  } catch (e) { bad = true; }
  if (bad || !out) { location.replace('#/home'); return; }
  page.innerHTML = out; here = h;
  $('nav').innerHTML = NAV.map(([k, t]) => `<a href="#/${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  if (p[0] !== 'q' && document.activeElement !== q) q.value = ''; if (p[0] === 'q' && document.activeElement !== q) q.value = p[1] || ''; $('clear').hidden = !q.value;
  if (p[0] === 'job') wireJob(p[1]);
  const pick = p[0] === 'look' && p[2] != null && $('r' + p[2]); page.scrollTop = 0; if (pick) pick.scrollIntoView({ block: 'center' }); else if (scroll[h] && back) page.scrollTop = scroll[h]; back = false;
  if (Nat) Nat.keepOn(p[0] === 'job' || p[0] === 'road');
}
let back = false; addEventListener('popstate', () => { back = true; }); addEventListener('hashchange', render);
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) setTimeout(() => { back = false; }); }, true);

function wireJob(id) {
  const boxes = Array.from(page.querySelectorAll('#job input[type=checkbox]')), t = ticks[id] = ticks[id] || {};
  const key = b => L.norm(b.parentNode.textContent).slice(0, 60);      // by wording, so ticks survive an app update that adds steps
  const paint = () => { boxes.forEach(b => b.closest('li').classList.toggle('done', b.checked)); $('cnt').textContent = boxes.filter(b => b.checked).length + ' of ' + boxes.length + ' ticked'; };
  boxes.forEach(b => { b.checked = !!t[key(b)]; b.onchange = () => { if (b.checked) t[key(b)] = 1; else delete t[key(b)]; put('ticks', ticks); paint(); }; }); paint();
}
page.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.q) { location.hash = '#/q/' + encodeURIComponent(b.dataset.q); return; }
  if (b.dataset.undo) { delete done[b.dataset.undo]; put('done', done); return render(); }
  const num = i => +$(i).value.replace(/[^\d]/g, '');
  switch (b.id) {
    case 'day': look.day = !look.day; applyLook(); return render();
    case 'small': look.size = Math.max(15, look.size - 2); return applyLook();
    case 'big': look.size = Math.min(29, look.size + 2); return applyLook();
    case 'untick': if (b.dataset.sure) { delete ticks[location.hash.slice(6)]; put('ticks', ticks); render(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to clear'; } return;
    case 'setodo': { const n = num('odo'); if (n < G.due.odo) return toast('Your notes already show ' + L.mi(G.due.odo)); if (n > 999999) return toast('Check that number'); put('odo', n); render(); return toast('Miles updated'); }
    case 'dsave': { const n = num('do'), d = $('dd').value; if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > today()) return toast('Pick the date it was done'); if (!(n > 0 && n <= 999999)) return toast('Type the odometer reading');
      done[$('dk').value] = { d, odo: n }; put('done', done); if (n > odo()) put('odo', n); render(); return toast('Marked done'); }
  }
});
let st; const go = () => { const v = q.value.trim(), h = '#/q/' + encodeURIComponent(v); $('clear').hidden = !q.value; if (!v) { if (location.hash.startsWith('#/q/')) history.back(); return; }
  if (location.hash.startsWith('#/q/')) { history.replaceState(null, '', h); render(); } else location.hash = h; };
q.addEventListener('input', () => { clearTimeout(st); st = setTimeout(go, 120); });
$('find').addEventListener('submit', e => { e.preventDefault(); clearTimeout(st); go(); q.blur(); page.focus(); });
$('clear').onclick = () => { q.value = ''; q.focus(); go(); };
applyLook(); render();
