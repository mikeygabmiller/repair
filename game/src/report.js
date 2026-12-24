/* ==================== play log and the report the player sends to Claude ====================
   Kept on this phone only. Nothing is sent anywhere until the player copies or shares it. */
const VER="2026-12-24c";
let lastTap=Date.now(),away=0,hidAt=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden)hidAt=Date.now();else if(hidAt){away+=Date.now()-hidAt;hidAt=0}});
const R0=()=>({jobs:[],fixes:[],stat:{},notes:[],errs:[],seq:0,sent:0,taps:{},since:dayKey()});
const rep=()=>{if(!S.rep||!S.rep.jobs)S.rep=R0();return S.rep};
/* one step in the current job: seconds since the last step, what was tapped */
function step(code){const j=S.job,now=Date.now(),gap=Math.max(0,Math.round((now-lastTap-away)/1000));lastTap=now;away=0;if(!j||j.stage==="done")return;j.tr=j.tr||[];j.secs=(j.secs||0)+Math.min(gap,600);
  if(j.tr.length<140)j.tr.push([gap,code])}
const mark=t=>{const j=S.job;if(j&&j.tr&&j.tr.length)j.tr[j.tr.length-1][2]=t};
const count=k=>{const t=rep().taps;t[k]=(t[k]||0)+1};
function bank(end){const j=S.job;if(!j||j.banked)return;const r=rep(),g=gen(j),f=g?j.fault:j.car.fault,a=j.area||"start",x=j.res||{};if(end!=="done"&&!(j.tr||[]).length)return;j.banked=end==="done";
  const st=r.stat[a]=r.stat[a]||{n:0,ok:0,hints:0,wrong:0,secs:0,fines:0,walk:0};st.n++;if(x.clean)st.ok++;st.hints+=j.hints;st.wrong+=j.wrong.length;st.secs+=j.secs||0;st.fines+=(j.fined||0)/50;if(j.walk)st.walk++;
  r.jobs.push({i:++r.seq,d:dayKey(),a,f,says:j.says,end:x.clean?"proven":x.how==="lost"?"lost the customer":x.ok===false?"came back":j.wrong.length?"fixed after a wrong repair":"guessed without proof",stars:x.stars||0,min:j.min,secs:j.secs||0,hints:j.hints,guide:j.guide||0,walk:!!j.walk,wrong:j.wrong.slice(),fined:j.fined||0,mod:j.mod||(j.proj?"project":j.daily?"daily":""),tr:j.tr||[]});
  r.jobs=r.jobs.slice(-40);let size=JSON.stringify(r.jobs).length;while(size>400000&&r.jobs.length>5){r.jobs.shift();size=JSON.stringify(r.jobs).length}}
addEventListener("error",e=>{const r=rep();r.errs.push(`${dayKey()} ${String(e.message).slice(0,160)} (line ${e.lineno||"?"})`);r.errs=r.errs.slice(-10)});
/* a greyed-out button says why it won't work. A scroll that starts on one doesn't count: only a short tap that stays put. */
let dn=null;document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest("button");dn=b&&b.disabled?{b,x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
document.addEventListener("pointercancel",()=>dn=null,true);
document.addEventListener("pointerup",e=>{const p=dn;dn=null;if(!p||Date.now()-p.t>600||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;const b=p.b,t=b.textContent.trim(),$$$=/\$([\d,]+)$/.exec(t);count("greyed-out: "+t.slice(0,30));
  const s=b.dataset.buy||b.dataset.paint?$$$&&+$$$[1].replace(/,/g,"")>S.cash?`You need $${(+$$$[1].replace(/,/g,"")-S.cash).toLocaleString("en-US")} more for that.`:"":b.classList.contains("tile")?(b.querySelector("span")||{}).textContent:/^Not found yet/.test(t)?"Prove that problem on a car to earn its card.":"";if(s)toast(s)},true);
/* a tap on bare photo: close to a dot counts as the dot, anywhere else makes the dots flash */
document.addEventListener("click",e=>{const s=e.target.closest&&e.target.closest("#scene");if(!s||e.target.closest("button"))return;const pins=[...s.querySelectorAll(".pin")],at=pins.map(b=>{const q=b.getBoundingClientRect();return[Math.hypot(q.left+q.width/2-e.clientX,q.top+q.height/2-e.clientY),b]}).sort((a,b)=>a[0]-b[0])[0];
  if(at&&at[0]<62)return at[1].click();const q=s.getBoundingClientRect();step(`tapped the photo at ${Math.round(100*(e.clientX-q.left)/q.width)},${Math.round(100*(e.clientY-q.top)/q.height)} where nothing is`);s.classList.remove("show");void s.offsetWidth;s.classList.add("show")});
const clip=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
function reportText(){const r=rep(),l=level(),fresh=r.jobs.filter(j=>j.i>r.sent),list=fresh.length?fresh:r.jobs,name=(a,f)=>(areaFaults(a)[f]||{name:f}).name,o=[];
  o.push("FIND IT FIRST REPORT",`Claude: read "Reading a play report" in game/README.md, then improve the game from this.`,"",
   `Version ${VER}. ${S.solved} proven, level ${l.n}, $${S.cash}, best run ${S.best}. Playing since ${r.since}.`,`Screen ${innerWidth}x${innerHeight}, ${standalone()?"home screen app":"browser"}, ${/iPhone|iPad/.test(navigator.userAgent)?"iPhone or iPad":/Android/.test(navigator.userAgent)?"Android":"computer"}, sound ${S.mute?"off":"on"}.`);
  if(r.notes.length){o.push("","WHAT I SAID");for(const n of r.notes)o.push(`- ${n.d}, ${n.at}: ${n.t}`)}
  o.push("","BY AREA (cars, proven, hints, wrong repairs, fines, walked through, average time)");
  for(const a of ALL){const s=r.stat[a];o.push(s?`- ${areaName(a)}: ${s.n} cars, ${s.ok} proven, ${s.hints} hints, ${s.wrong} wrong, ${s.fines} fines, ${s.walk} walked, ${clip(Math.round(s.secs/s.n))}`:`- ${areaName(a)}: not tried`)}
  const taps=Object.entries(r.taps).sort((a,b)=>b[1]-a[1]).slice(0,8);if(taps.length)o.push("","BUTTONS THAT DIDN'T WORK WHEN TAPPED",...taps.map(t=>`- ${t[0]}: ${t[1]}x`));
  if(r.errs.length)o.push("","ERRORS",...r.errs.map(e=>"- "+e));
  const fx=(r.fixes||[]).slice(-40).reverse();if(fx.length){o.push("","REPAIRS I DID (wrong moves I picked)");for(const x of fx){const R=REPAIR_JOBS[x.k];if(R)o.push(`- ${x.d} ${R.name}: ${x.n-new Set(x.miss.map(m=>m[0])).size} of ${x.n} first time`,...(x.tray&&(x.tray.miss.length||x.tray.extra.length)?[`    tools: forgot ${x.tray.miss.map(k=>TRAY[k]?TRAY[k][0]:k).join(", ")||"none"}; took by mistake ${x.tray.extra.map(k=>TRAY[k]?TRAY[k][0]:k).join(", ")||"none"}`]:[]),...(x.trq&&!x.trq.ok?[`    torque: ${x.trq.bad} wrong numbers, ${x.trq.over} past the click, ${x.trq.skip} not crisscross`]:[]),...x.miss.filter(m=>R.steps[m[0]]).map(m=>`    step ${m[0]+1}, "${R.steps[m[0]][0]}": I picked "${R.steps[m[0]][m[1]*2]}"`))}}
  const pl=(r.play||[]).slice(-15).reverse();if(pl.length)o.push("","NOISES, TORQUE, BOSS AND SKILL CHECK",...pl.map(x=>`- ${x.d} ${x.k}: ${x.t}`));
  if(S.sk)o.push("","MY SKILL MAP NOW (0 weak to 2 strong)","- "+ALL.map(a=>`${areaName(a)} ${(S.sk[a]||0).toFixed(1)}`).join(", "));
  const due=Object.keys(S.sr);if(due.length)o.push("","COMING BACK FOR REVIEW","- "+due.map(k=>k.startsWith("fix:")?"repair "+(REPAIR_JOBS[k.slice(4)]||{name:k}).name:(CARDS.find(c=>c.k===k)||{F:{name:k}}).F.name).join(", "));
  if(S.my.odo)o.push("","MY ACCORD (typed in by me)",`- Odometer ${S.my.odo}`,...DUE.map(d=>{const v=S.my.done[d[0]];return`- ${d[1]}: ${v?[v.mi&&v.mi+" miles",v.mo].filter(Boolean).join(", "):"no record"}. ${dueOf(d).t}`}));
  const mis=MISSIONS.filter(m=>S.mis[m.id]);if(mis.length)o.push("","REAL CHECKS ON MY ACCORD",...mis.map(m=>`- ${m.name}: ${S.mis[m.id].a} (${S.mis[m.id].day})`));
  const full=list.slice(-15).reverse();o.push("",`CARS (${full.length} in detail, newest first; "+12s" is time before the tap)`);
  for(const j of full){o.push("",`#${j.i} ${j.d} ${areaName(j.a)}, really: ${name(j.a,j.f)}${j.mod?`, ${j.mod} job`:""}`,`  Customer: "${j.says}"`,`  Result: ${j.end}, ${j.stars} stars, ${j.min} shop min, ${clip(j.secs)} real time, ${j.hints} hints, guide opened ${j.guide}x${j.walk?", walked through":""}${j.fined?`, fined $${j.fined}`:""}`);if(j.wrong.length)o.push(`  Wrong repairs: ${j.wrong.join(", ")}`);
    const t=j.tr.map(x=>`${x[0]>=20?`[STUCK ${x[0]}s] `:x[0]>=5?`+${x[0]}s `:""}${x[1]}${x[2]?` (${x[2]})`:""}`).join(" > ");if(t)o.push("  "+t)}
  return o.join("\n")}
function note(t,at){t=t.trim().slice(0,600);if(!t)return false;const r=rep();r.notes.push({d:dayKey(),at,t});r.notes=r.notes.slice(-30);save();return true}
function report(){const r=rep(),n=r.jobs.filter(j=>j.i>r.sent).length;
  shell("",`<div class="head"><h1>Report for Claude</h1><p>The game writes down what you tap, where you get stuck, and what you get wrong. Send it to Claude, and the game gets better for you.</p></div><div class="pad set">
  <label for="fb"><b>Anything to add? What confused you, or what do you want?</b></label><textarea id="fb" placeholder="Type anything here"></textarea>
  <button class="big gap" data-a="repcopy">Copy my report</button>${navigator.share?`<button class="big line gap" data-a="repshare">Share it another way</button>`:""}<p id="repmsg" class="gap" aria-live="polite">${n?`${n} ${n===1?"car":"cars"} since your last report.`:r.jobs.length?"No new cars since your last report. You can still send it again.":"Play a car or two first, so there's something to send."}</p>
  <ol class="how"><li>Tap <b>Copy my report</b>.</li><li>Open your repair chat with Claude.</li><li>Press and hold in the message box, tap <b>Paste</b>, and send it.</li></ol>
  <details><summary>See what's in it</summary><pre id="reptext">${esc(reportText())}</pre></details><p class="small gap">It stays on this phone until you send it. It has no name, location or account in it.</p></div>`)}
function sentOK(){const r=rep();r.sent=r.seq;save()}
function repCopy(){const f=$("#fb");if(f&&note(f.value,"on the report screen"))f.value="";const t=reportText();$("#reptext").textContent=t;copyText(t,k=>{const m=$("#repmsg");if(k)sentOK();if(m)m.textContent=k?"Copied. Now paste it into your repair chat with Claude.":"Your phone blocked the copy. Open \u201cSee what's in it\u201d below, then select and copy the text."})}
function repShare(){const f=$("#fb");if(f&&note(f.value,"on the report screen"))f.value="";navigator.share({title:"Find It First report",text:reportText()}).then(sentOK,()=>{})}
/* ---------- help: where to start, a hint, or being walked through ---------- */
const guideHTML=a=>{const g=GUIDE[a],T=a==="start"?[["hand","Hands"],["red","Red lead"],["black","Black lead"]]:AREAS[a].tools;return`<h3>How to tell on a real car</h3><p>${g.signs}</p><h3>How it works</h3><p>${g.how}</p><h3>Where to start</h3><ol>${g.plan.map(p=>`<li>${p}</li>`).join("")}</ol><h3>What each tool is for</h3><dl>${T.map(t=>`<dt>${t[1]}</dt><dd>${g.tools[t[0]]}</dd>`).join("")}</dl>`};
function guideSheet(a,first){const j=J(),live=j&&j.stage!=="done"&&(j.area||"start")===a&&$("#scene");if(live)j.guide=(j.guide||0)+1;S.seenGuide=S.seenGuide||{};S.seenGuide[a]=1;save();
  sheet(`<div class="in guide"><h2>${areaName(a)}</h2>${live&&AREAS[a]?`<p><b>This car:</b> ${AREAS[a].start}</p>`:""}${guideHTML(a)}${live&&!noHint(j)&&!j.walk?`<button class="big" data-a="walk">Walk me through this one</button>`:""}<button class="big ${live&&!noHint(j)&&!j.walk?"alt":""}" data-a="close">${live?first?"I'll try it myself":"Back to the car":"Close"}</button></div>`)}
function helpSheet(){const j=J(),no=noHint(j);sheet(`<div class="in guide"><h2>Need a hand?</h2><button class="big" data-a="guide">Show me where to start</button><p class="small">Free. How this works, and what to check first.</p>
  <button class="big" data-a="hint" ${no?"disabled":""}>${S.solved?"Give me one hint ($10)":"Give me one hint"}</button><p class="small">${no?"Not allowed on this job.":"Just the next step."}</p>
  <button class="big" data-a="walk" ${no?"disabled":""}>${j.walk?"Stop walking me through":"Walk me through this one"}</button><p class="small">${no?"Not allowed on this job.":"Free. Lights up every tap. You can earn two stars."}</p>
  <button class="big alt" data-a="say">Something's confusing or broken</button><button class="big alt" data-a="close">Back to the car</button></div>`)}
function saySheet(){sheet(`<div class="in guide"><h2>Tell Claude</h2><p>What's confusing, wrong or broken here? It goes in your next report, along with where you were.</p><textarea id="fb2" aria-label="What's wrong" placeholder="Type it here"></textarea><button class="big" data-a="saysave">Save it</button><button class="big alt" data-a="close">Never mind</button></div>`)}
function saySave(){const j=J(),v=$("#fb2").value;if(note(v,j?`${areaName(j.area||"start")} car #${rep().seq+1} (${gen(j)?j.fault:j.car.fault}), after ${(j.tr||[]).length} taps, on screen: "${(j.line||"").slice(0,90)}"`:"in the lot")){$("dialog").close();toast("Saved for your next report.")}}
/* ---------- the no-start car: the next thing to tap ---------- */
function startNext(){const j=J(),h=hint(),L=j.log,wig=k=>L.some(r=>r.t==="wiggle"&&r.id===k),at={posPost:"pos",posClamp:"pos",negPost:"neg",negClamp:"neg",engine:"bay",body:"bay"};
  const go=s=>{if(j.scene===s)return null;if(s==="seat"||s==="bay")return`.places [data-go=${s}]`;if(j.scene==="seat")return".places [data-go=bay]";if(j.scene==="bay")return"[data-spot=battery]";if(s==="bat")return".back";return j.scene==="bat"?`[data-spot=${s}Z]`:".back"};
  const put=(c,n)=>j[c]===n?null:go(at[n])||(j.tool!==c?`[data-tool=${c}]`:`[data-spot=${n}]`),lights=on=>!!j.lights===on?null:"#lights",crank="#start";
  if(/^You have enough/.test(h))return"[data-a=call]";
  if(/^Turn the headlights/.test(h)||/^Now hold/.test(h))return lights(true)||crank;
  if(/both clamps/.test(h)){const k=wig("neg")?"pos":"neg";return go(k)||(j.tool!=="hand"?"[data-tool=hand]":`[data-spot=${k}Clamp]`)}
  if(/everything off/.test(h))return lights(false)||put("red","posPost")||put("black","negPost");
  if(/two posts/.test(h))return put("red","posPost")||put("black","negPost")||crank;
  if(/own clamp/.test(h))return put("red","negPost")||put("black","negClamp")||crank;
  if(/positive side/.test(h))return put("red","posPost")||put("black","posClamp")||crank;
  if(/^The lights stayed/.test(h))return put("red","engine")||put("black","negPost")||crank;
  return put("red","posClamp")||put("black","engine")||crank}
