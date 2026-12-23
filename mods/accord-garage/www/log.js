/* The on-device log and the report the owner sends to Claude. No page code, so test/run.js can check it.
   Events: {t: ms, k: kind, ...}. Kinds: start open away search pick dead mash tick untick skip bad err note done undo miles clear share */
(function (root) {
  'use strict';
  const MAX = 2500, QUICK = 4000;
  const two = n => String(n).padStart(2, '0');
  const day = t => { const d = new Date(t); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
  const clock = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds()); };
  const span = ms => ms < 60000 ? Math.round(ms / 1000) + ' s' : ms < 3600000 ? Math.round(ms / 60000) + ' min' : (ms / 3600000).toFixed(1) + ' h';
  const count = l => { const m = new Map(); l.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return Array.from(m).sort((a, b) => b[1] - a[1]); };

  /* Keep the newest events, but never drop a note the owner wrote. */
  function trim(ev) { if (ev.length <= MAX) return ev; const cut = ev.length - MAX; return ev.filter((e, i) => i >= cut || e.k === 'note'); }

  function analyze(ev) {
    const r = { notes: [], none: [], unopened: [], quick: [], dead: [], mash: [], bad: [], err: [], untick: [], skip: [], visits: [], jobs: [], days: count(ev.map(e => day(e.t))).length };
    const visits = {}, jobs = {};
    let cur = null, away = 0;
    const leave = t => { if (cur) { const ms = Math.max(0, t - cur.t - away), v = visits[cur.p] = visits[cur.p] || { n: cur.n, c: 0, ms: 0 }; v.c++; v.ms += Math.min(ms, 3600000); } away = 0; };
    const job = e => jobs[e.job] = jobs[e.job] || { job: e.job, steps: [], from: e.t, to: e.t };
    ev.forEach((e, i) => {
      const next = ev[i + 1];
      if (e.k === 'open') {
        if (e.how === 'back' && cur && cur.how !== 'back' && e.t - cur.t - away < QUICK && !/^#\/(home|note|report|set)$/.test(cur.p)) r.quick.push(cur.n);
        leave(e.t); cur = e;
      } else if (e.k === 'start') { if (cur) leave(Math.min(e.t, ev[i - 1] ? ev[i - 1].t : e.t)); cur = null; }
      else if (e.k === 'away') away += e.ms;
      else if (e.k === 'search') { if (!e.r) r.none.push(e.q); else if (!next || next.k !== 'pick') r.unopened.push(e.q + (e.top ? ' (top answer shown: ' + e.top + ')' : '')); }
      else if (e.k === 'tick' || e.k === 'untick') { const j = job(e); j.to = e.t; j.of = e.of; j.done = e.done; if (e.k === 'tick') j.steps.push(e); else r.untick.push(e.job + ': ' + e.step); }
      else if (e.k === 'note') r.notes.push(e);
      else if (r[e.k] && e.x) r[e.k].push((e.n ? e.n + ': ' : '') + e.x);
    });
    if (cur) leave(ev[ev.length - 1].t);
    r.visits = Object.values(visits).sort((a, b) => b.c - a.c);
    r.jobs = Object.values(jobs).map(j => { let slow = []; j.steps.forEach((s, i) => { const ms = i ? s.t - j.steps[i - 1].t : 0; if (ms > 60000) slow.push([ms, s.step]); }); j.slow = slow.sort((a, b) => b[0] - a[0]).slice(0, 5); return j; });
    return r;
  }

  const say = e => ({ start: () => 'opened the app, version ' + e.v, open: () => (e.how === 'back' ? 'back to ' : 'opened ') + e.n + (e.how === 'search' ? ' (from search)' : ''), away: () => 'screen off or in another app for ' + span(e.ms),
    search: () => 'searched "' + e.q + '", ' + e.r + ' found', pick: () => 'picked result ' + e.i + ': ' + e.n, dead: () => 'tapped something that is not a button: ' + e.x, mash: () => 'tapped the same spot over and over: ' + e.x, tick: () => 'ticked: ' + e.step,
    untick: () => 'took back a tick: ' + e.step, skip: () => 'skipped: ' + e.x, bad: () => 'app said: ' + e.x, err: () => 'APP ERROR: ' + e.x, note: () => 'NOTE, ' + e.what + (e.x ? ': ' + e.x : ''), done: () => 'marked done: ' + e.x, undo: () => 'undid: ' + e.x, miles: () => 'set miles to ' + e.x, clear: () => 'cleared all ticks: ' + e.x, share: () => 'made a report' }[e.k] || (() => e.k))();

  function report(ev, info) {
    const r = analyze(ev), out = ['ACCORD GARAGE REPORT', info.join('\n'), ev.length ? 'Covers: ' + day(ev[0].t) + ' ' + clock(ev[0].t) + ' to ' + day(ev[ev.length - 1].t) + ' ' + clock(ev[ev.length - 1].t) + ', used on ' + r.days + (r.days === 1 ? ' day' : ' days') : 'Nothing logged yet'];
    const sec = (t, l) => { if (l.length) out.push('', t, ...l.map(x => '- ' + x)); }, tally = l => count(l).slice(0, 25).map(([x, n]) => x + (n > 1 ? ' (' + n + ' times)' : ''));
    sec('WHAT I WROTE', r.notes.map(e => day(e.t) + ' ' + clock(e.t).slice(0, 5) + ', ' + e.what + (e.x ? ': "' + e.x + '"' : '') + '. Where: ' + e.n + (e.step ? ', ' + e.step : '')));
    sec('APP ERRORS', tally(r.err)); sec('SEARCHES THAT FOUND NOTHING', tally(r.none)); sec('SEARCHES WHERE I OPENED NO RESULT (may have read it in the list)', tally(r.unopened));
    sec('PAGES I LEFT WITHIN 4 SECONDS (maybe the wrong one)', tally(r.quick)); sec('TAPPED, BUT NOT A BUTTON', tally(r.dead)); sec('TAPPED OVER AND OVER', tally(r.mash)); sec('THE APP TURNED DOWN WHAT I TYPED', tally(r.bad)); sec('TICKS I TOOK BACK', tally(r.untick)); sec('STEPS I SKIPPED', tally(r.skip));
    sec('JOBS', r.jobs.map(j => j.job + ': ' + j.done + ' of ' + j.of + ' ticked, ' + day(j.from) + ' ' + clock(j.from).slice(0, 5) + ' to ' + (day(j.to) === day(j.from) ? '' : day(j.to) + ' ') + clock(j.to).slice(0, 5) + j.slow.map(s => '\n    ' + span(s[0]) + ' before ticking: ' + s[1]).join('')));
    sec('MOST USED PAGES', r.visits.slice(0, 15).map(v => v.n + ': ' + v.c + (v.c === 1 ? ' time, ' : ' times, ') + span(v.ms)));
    const tail = ev.slice(-400); let d = '';
    sec('EVERYTHING, IN ORDER' + (tail.length < ev.length ? ' (latest 400 of ' + ev.length + ')' : ''), tail.map(e => { const n = day(e.t), s = (n === d ? '' : n + ' ') + clock(e.t) + ' ' + say(e); d = n; return s; }));
    return out.join('\n');
  }
  root.Log = { analyze, report, trim, say, MAX };
})(typeof module !== 'undefined' ? module.exports : window);
