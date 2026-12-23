// python3 build.py && node test/run.js : search finds the right thing, and "due" agrees with tools/due.py.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
global.window = {}; eval(fs.readFileSync(path.join(__dirname, '../www/gen/data.js'), 'utf8'));
const G = window.G, { Logic: L } = require('../www/logic.js'), ix = L.makeIndex(G);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
const top = (q, re, n = 3) => { const r = L.search(ix, q).slice(0, n).map(o => o.type + ': ' + L.strip(o.name) + ' = ' + L.strip(o.sub)); ok(r.some(x => re.test(x)), `"${q}" -> ${JSON.stringify(r)}`); };
top('tire pressure', /32.*30|32 psi/, 1); top('psi', /32 psi/); top('lug nut torque', /80 lbf/, 1); top('lugnuts', /80 lbf/); top('oil', /4\.4|Engine oil|Oil and filter/); top('oil capacity', /4\.4/);
top('radio fuse', /Fuse.*Radio.*5.*10 A/, 1); top('fuse 23', /IGP/, 2); top('cigarette lighter', /Accessory Socket/i); top('tranny fluid', /ATF|transmission/i, 1); top('coolnt', /coolant/i); top('jump start', /Roadside: Jump/, 1);
top('overheating', /Roadside: Overheating/, 1); top('flat', /Roadside: Flat/, 1); top('headlight bulb', /headlight/i); top('spark plugs', /spark plug/i, 1); top('shake', /shake/i); top('vibration', /shake/i); top('p0685', /P0685/, 5);
top('brake fluid', /DOT 3/); top('wont start', /start/i); top('srs light', /SRS/); top('battery', /battery/i); top('how much coolant', /1\.32|1\.88/, 4); top('serpentine belt', /drive belt/i); top('sunroof', /moonroof/i); top('fule pump fuse', /Fuel Pump/, 2);
{ const r = L.search(ix, 'axle nut')[0]; ok(r.type === 'Not verified' && !/\d+ lbf/.test(r.sub), 'axle nut has no verified torque: must say so, not show a number'); }
// a disputed or other-version number may never be the first answer
for (const q of ['tire pressure', 'tire size', 'psi', 'lug nut', 'oil capacity', 'atf', 'coolant', 'brake torque', 'spark plug torque', 'rotor', 'caliper', 'valve clearance']) { const r = L.search(ix, q)[0]; ok(!r || !/disagree|version|Not/i.test(r.type), `"${q}" leads with "${r && r.type}: ${r && L.strip(r.name)}"`); }
ok(L.search(ix, 'zzzqqq').length === 0, 'nonsense finds nothing'); ok(L.search(ix, '').length === 0, 'empty');
ok(ix.items.every(o => /^#\/(look|job|sym|road|tree)\//.test(o.to)), 'links');
// specs filed under the part of the car someone would look in
const where = {}; G.look.forEach(g => g.k === 'specs' && g.rows.forEach(r => { where[L.strip(r[0])] = L.topic(g, r); }));
for (const [re, t] of [[/^Lug nut \(/, 'wheels'], [/^ATF drain plug/, 'trans'], [/^Front caliper bracket/, 'brakes'], [/lower ball joint/i, 'susp'], [/^Oil drain plug/, 'engine'], [/^Front axle nut/, 'susp'], [/^Tensioner pulley/, 'belt'], [/^Coolant change/, 'cool'], [/^Battery/, 'elec'], [/ABS\) sensor/, 'brakes'], [/^Spark plug torque/, 'engine'], [/^Tie rod/, 'susp'], [/A\/C refrigerant/, 'cool'], [/^Headlight high/, 'bulbs']]) { const k = Object.keys(where).filter(x => re.test(x)); ok(k.length && k.every(x => where[x] === t), `${re} filed under ${k.map(x => where[x])}, not ${t}`); }
// every torque number in specs.md is in the app
const specs = fs.readFileSync(path.join(__dirname, '../../../vehicles/2005-accord-ex-i4-at/specs.md'), 'utf8'), all = L.strip(JSON.stringify(G.look));
for (const m of new Set(specs.match(/\d+(\.\d+)? lbf·ft/g))) ok(all.includes(m), 'specs.md value missing in app: ' + m);
const py = `
import sys,json,datetime as dt; sys.path.insert(0,'tools'); import due
s,l=due.load(due.car_dir()); out=[]
for odo in (139000,140000,141600,142500,145500,152000,169000,200000):
  for d in ('2026-12-23','2027-02-20','2027-08-01','2029-01-31'):
    out.append([odo,d,sorted([r[1]['key'],r[0]] for r in due.due_rows(s,l,odo,dt.date.fromisoformat(d)))])
print(json.dumps(out))`;
let n = 0; for (const [odo, d, want] of JSON.parse(execFileSync('python3', ['-c', py], { cwd: path.join(__dirname, '../../..') }))) {
  const got = L.dueRows(G.due.items, odo, d, {}).map(r => [r.s.key, r.st]).sort((a, b) => a[0] < b[0] ? -1 : 1); n++;
  ok(JSON.stringify(got) === JSON.stringify(want), `due at ${odo} on ${d}`); }
const r = L.dueRows(G.due.items, 141000, '2027-01-05', { coolant: { d: '2027-01-02', odo: 140900 } }).find(x => x.s.key === 'coolant'); ok(r.st === 'OK' && r.nm === 200900, 'marking a job done');
console.log(bad ? bad + ' FAILED' : `ALL PASS (${ix.items.length} things searchable, ${n} due-list comparisons with tools/due.py)`); process.exit(bad ? 1 : 0);
