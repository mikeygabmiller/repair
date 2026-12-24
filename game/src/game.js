const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$("#app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KEY="find-it-first-shop";
let S={cash:0,streak:0,best:0,solved:0,found:{},tools:{},day:null,days:0,mis:{},job:null,last:null,mute:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const dayKey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayKey(d)};
/* a picture for each testing tool, by its name on the button */
const TOOLPIC={"Hands":"hand","Eyes and hands":"hand","Eyes":"glasses","Flashlight":"flash","Dial gauge":"dial","Pad gauge":"pad","Heat gun":"heat","Swap coils":"coil","Swap plugs":"spark","Compression":"comp","Listen":"listen","Listening rod":"listen","Pressure tester":"press","Block tester":"block","Torque wrench":"torque","Tire gauge":"gauge","Smoke machine":"smoke","Fuel gauge":"fuel","Meter: volts":"meter","Meter: ohms":"meter","Meter: amps":"meter","UV light":"uv","Battery tester":"load","Drop of fluid":"drip","Red lead":"red","Black lead":"black","Tester":"load"};
const toolBtn=(k,n)=>`<button data-tool="${k}">${TOOLPIC[n]?`<img src="img/tools/${TOOLPIC[n]}.webp" alt="">`:""}<span>${n}</span></button>`;
const TOOLS={light:{name:"Headlamp",price:200,what:"Shows crust hiding deep inside a clamp, even one that feels tight."},tester:{name:"Battery tester",price:450,what:"Touch the positive post and it tells you if the battery can really crank."},impact:{name:"Cordless impact",price:300,what:"Brake and wheel tests take half the time."},scan:{name:"Pro scanner",price:380,what:"Engine, idle and cooling tests take half the time."}};
const REPAIRS=[["neg","Clean and tighten the negative clamp",0],["pos","Clean and tighten the positive clamp",0],["charge","Charge the battery",0],["battery","Replace the battery",180],["strap","Replace the engine ground strap",25],["starter","Replace the starter",280],["alternator","Replace the alternator",320]];
const SAYS={
 neg:["It just clicks. It drove fine yesterday.","It started after I slammed the hood once. Now it's back to clicking."],
 pos:["Click, click, nothing. The battery is only a year old.","It cut out over a speed bump, and now it won't start."],
 flat:["It just clicks. My kid was playing in it last night.","It sat for three weeks while I was away. Now it clicks."],
 worn:["It's been slow to start all month. Today it only clicks.","It started fine warm, but this cold morning it just clicks."],
 strap:["It clicks but won't turn over. Everything else works.","It had engine work last month. Now it just clicks."],
 starter:["One click and that's it. Yesterday it took three tries.","It clicks. My neighbor says it's the battery."],
 alt:["I jumped it yesterday. This morning it just clicks again.","The radio cut out on the drive home. Now it only clicks."]};
/* ---------- sound (made by the phone, not recordings) ---------- */
let ac;const snd=()=>{if(S.mute)return null;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();return ac}catch(e){return null}};
function thud(t,f,g,d){const o=ac.createOscillator(),v=ac.createGain();o.type="square";o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f/3,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+d)}
let clickT;function crankSound(kind){if(!snd())return;clearInterval(clickT);thud(ac.currentTime,kind==="one"?180:320,.25,.07);if(kind==="many")clickT=setInterval(()=>thud(ac.currentTime,320,.18,.04),95)}
function startSound(){if(!snd())return;const t=ac.currentTime;for(let i=0;i<5;i++)thud(t+i*.13,90,.22,.11);for(let i=0;i<26;i++)thud(t+.7+i*.045,62,.16,.05)}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* ---------- jobs ---------- */
function seeded(str){let h=1779033703;for(const c of str)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function startJob(rnd,daily){
  const open=Object.keys(FAULTS).filter(f=>FAULTS[f].unlock<=S.solved);
  let pool=daily?Object.keys(FAULTS).filter(f=>FAULTS[f].unlock<=6):open.filter(f=>f!==S.last);
  const fresh=pool.filter(f=>!S.found[f]);if(!daily&&fresh.length&&rnd()<.75)pool=fresh;
  const f=pool[Math.floor(rnd()*pool.length)],hidden=(f==="neg"||f==="pos")&&S.solved>=6&&rnd()<.5;
  const sayList=SAYS[f];
  const car=makeCar(f,rnd,hidden),says=sayList[Math.floor(rnd()*sayList.length)];
  return{car,says,daily:!!daily,min:0,log:[],wrong:[],hints:0,scene:"seat",tool:"hand",red:null,black:null,lights:false,stage:"find",line:""};
}
/* ---------- the lot: three different Accords, three different problem areas ---------- */
const LOOKS=[["silver","Silver",2003,2005],["gold","Gold",2003,2005],["blue","Dark blue",2003,2005],["black","Black",2006,2007],["white","White",2006,2007]];
const ALL=["start",...Object.keys(AREAS)],areaName=a=>a==="start"?"Won't start":AREAS[a].name,areaFaults=a=>a==="start"?FAULTS:AREAS[a].faults,fkey=(a,f)=>a==="start"?f:a+":"+f;
const pickOf=(a,rnd)=>a[Math.floor(rnd()*a.length)];
function newCar(rnd,area,looks,daily){
  let j;
  if(area==="start")j=startJob(rnd,daily);
  else{const A=AREAS[area];let pool=Object.keys(A.faults).filter(f=>daily||fkey(area,f)!==S.last);const fresh=pool.filter(f=>!S.found[fkey(area,f)]);if(!daily&&fresh.length&&rnd()<.75)pool=fresh;
    const f=pickOf(pool,rnd);j={fault:f,st:{f,...A.make(f,rnd)},says:pickOf(A.faults[f].says,rnd),daily:!!daily,min:0,log:[],notes:[],wrong:[],hints:0,scene:Object.keys(A.scenes)[0],tool:A.tools[0][0],stage:"find",line:""}}
  const ok=looks.filter(l=>area==="start"||!AREAS[area].old||l[3]<2006),L=pickOf(ok.length?ok:LOOKS.slice(0,3),rnd);
  j.area=area;j.look={img:L[0],name:`${L[1]} ${L[2]+Math.floor(rnd()*(L[3]-L[2]+1))}`,mi:Math.round(90+rnd()*170)};j.line="Customer: \u201c"+j.says+"\u201d";return j;
}
const FAST={brake:"impact",wheel:"impact",misfire:"scan",idle:"scan",cool:"scan"};
const J=()=>S.job;let cranking=false,holdT;
const state=()=>({lights:J().lights,crank:cranking,run:J().stage==="out"});
const mode=()=>J().stage==="out"?"run":cranking?"crank":J().lights?"lights":"rest";
function record(){const j=J();if(!j.red||!j.black||j.red===j.black)return;const v=meter(j.car,state(),j.red,j.black),m=mode();
  const old=j.log.find(r=>r.t==="m"&&r.a===j.red&&r.b===j.black&&r.mode===m);if(old)old.v=v;else j.log.push({t:"m",a:j.red,b:j.black,mode:m,v})}
const fmt=v=>{v=Math.abs(v)<.005?0:v;return(v<0?"-":"")+Math.abs(v).toFixed(2)};
function hint(){
  const j=J(),L=j.log,cr=L.find(r=>r.t==="crank"),ms=(m,a,b)=>measured(L,m,a,b),is=n=>x=>x===n;
  if(!j.lights&&!cr)return"Turn the headlights on, then hold Start and watch them. That one clue splits the whole problem in half.";
  if(!cr)return"Now hold Start and watch the headlights.";
  const dim=cr.lamp<9.5;
  if(!cr.lights)return"Turn the headlights on and hold Start again. Do they dim?";
  if(dim){
    if(!L.some(r=>r.t==="wiggle"&&r.id==="neg")||!L.some(r=>r.t==="wiggle"&&r.id==="pos"))return"The lights dimmed, so the battery or its connections are struggling. Use your hands: try to turn both clamps on their posts.";
    if(!ms("rest",isPos,isNeg))return"Turn everything off. Put red on the positive post and black on the negative post. Is it charged?";
    if(!ms("crank",is("posPost"),is("negPost")))return"Keep the leads on the two posts and hold Start. Does the battery hold up under load?";
    if(!ms("crank",is("negPost"),is("negClamp")))return"Put one lead on the negative post and the other on its own clamp, then hold Start.";
    if(!ms("crank",is("posPost"),is("posClamp")))return"Do the same on the positive side: one lead on the post, one on its clamp, then hold Start.";
  }else{
    if(!ms("crank",is("engine"),n=>isNeg(n)||n==="body"))return"The lights stayed bright, so the battery side is healthy. Put one lead on engine metal and one on the negative post, then hold Start.";
    if(!ms("crank",is("posClamp"),is("engine")))return"Now put red on the positive clamp and black on engine metal, then hold Start. Is full power available to the starter circuit?";
  }
  return"You have enough to call it. Look at which test gave a reading that shouldn't be there.";
}
/* ---------- scenes: hot spots in percent of the photo ---------- */
const SC={
 seat:{img:"dash",alt:"Accord dash seen from the driver's seat",spots:[]},
 bay:{img:"bay",alt:"Accord engine bay from the front, hood up",spots:[["battery",64,52,21,15,"Battery"],["engine",27,42,33,26,"Engine metal"],["body",20,70,64,13,"Body metal"],["airbox",66,42,18,9,"Air filter box"]],probes:{engine:[43,62],body:[52,77],bat:[74,59]}},
 bat:{img:"bat",alt:"Accord battery from above, both clamps fitted",spots:[["posZ",3,27,24,25,"Positive terminal"],["negZ",68,25,24,24,"Negative terminal"],["bar",40,8,18,86,"Battery hold-down bar"]],probes:{posPost:[18,37],posClamp:[22,41],negPost:[78,37],negClamp:[73,33]}},
 pos:{img:"pos",alt:"Positive battery post and its clamp, close up",spots:[["posPost",40,14,22,34,"Positive post"],["posClamp",63,22,17,42,"Positive clamp"]],probes:{posPost:[50,30],posClamp:[70,35]}},
 neg:{img:"neg",alt:"Negative battery post and its clamp, close up",spots:[["negPost",35,15,21,29,"Negative post"],["negClamp",18,4,17,36,"Negative clamp"],["negClamp",56,32,21,30,"Negative clamp, cable side"]],probes:{negPost:[46,30],negClamp:[31,17]}}};
const PARENT={bat:"bay",pos:"bat",neg:"bat"};
const noHint=j=>j.mod==="picky"||!!j.proj||!!j.boss;
const enough=j=>gen(j)?provenIn(j.area,j.fault,j.log):proven(j.car,j.log);
/* what a reading means: shown by itself until you've proven 3 cars in that area, then one tap away. Never on no-hint jobs. */
const learning=j=>!noHint(j)&&Object.entries(S.found).reduce((n,[k,v])=>n+(k.split(":")[0]===(j.area||"start")?v:0),0)<3;
const meanHTML=(j,w)=>!w||noHint(j)?"":learning(j)||j.open===w?`<span class="mean"><b>What it means:</b> ${esc(w)}</span>`:`<button class="link mean" data-a="mean">What does that mean?</button>`;
const DOCK=()=>`<button class="big line" data-a="help">I'm stuck</button><button class="big ${enough(J())?"ready":""}" data-a="call">I know what's wrong</button>`;
const clock=j=>j.mod==="rush"?`${j.min} of ${rushMax(j)+(S.up.coffee?5:0)} min`:j.min+" min";
const gen=j=>j&&j.area&&j.area!=="start";
function noise(sec,g,f){const n=ac.sampleRate*sec,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain();q.type="bandpass";q.frequency.value=f;v.gain.value=g;s.buffer=b;s.connect(q).connect(v).connect(ac.destination);s.start()}
function fxPlay(k){if(!k)return;const s=$("#scene");if(s){s.classList.remove("fx-shake","fx-hum","fx-grind","fx-thump","fx-click");void s.offsetWidth;s.classList.add("fx-"+k)}
  buzz({shake:[40,40,40,40,40,40,40],hum:[120],grind:[30,20,30,20,30],thump:[60,240,60,240,60],click:20}[k]);if(!snd())return;const t=ac.currentTime;
  if(k==="grind")noise(.7,.5,1800);else if(k==="hum"){const o=ac.createOscillator(),v=ac.createGain();o.type="sawtooth";o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(130,t+1);v.gain.setValueAtTime(.09,t);v.gain.linearRampToValueAtTime(.001,t+1.2);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+1.2)}
  else for(let i=0;i<(k==="shake"?8:3);i++)thud(t+i*(k==="thump"?.3:.1),k==="click"?900:70,k==="click"?.06:.2,k==="click"?.02:.09)}
function gjob(){
  const j=J(),A=AREAS[j.area],sc=A.scenes[j.scene],keys=Object.keys(A.scenes),lit=j.area!=="lamp"||j.scene!=="lamp"||(j.st.on&&j.fault==="bulb"&&j.st.swapped);
  app.innerHTML=`<div class="top"><button data-a="leave">Garage</button><b id="clock"></b><button data-a="mute">${S.mute?"Sound off":"Sound on"}</button></div>
  <div class="scene" id="scene"><img src="img/${sc.img}.jpg" alt="${sc.alt}" ${lit?"":'style="filter:brightness(.4) saturate(.35)"'}>
   ${sc.spots.filter(s=>(j.glow||[]).includes(s[0])).map(s=>`<i class="glow" style="left:${s[1]}%;top:${s[2]}%"></i>`).join("")}
   ${sc.spots.filter(s=>(j.lit||[]).includes(s[0])).map(s=>`<i class="glow red" style="left:${s[1]}%;top:${s[2]}%"></i>`).join("")}
   ${sc.spots.map(s=>`<button class="spot pin ${s[1]<16?"l":s[1]>80?"rr":""} ${s[2]>80?"up":""} ${j.st.pick&&s[0]==="c"+j.st.pick?"on":""}" data-spot="${s[0]}" aria-label="${s[3]}" style="left:${s[1]}%;top:${s[2]}%"><span>${s[3]}</span></button>`).join("")}</div>
  <div class="places">${keys.map(k=>`<button data-go="${k}" aria-pressed="${k===j.scene}">${A.scenes[k].tab}</button>`).join("")}</div>
  <p class="say" id="say" aria-live="polite"></p>
  <div class="bench"><p class="lab" id="lab"></p><div class="tools g ${A.tools.length===4?"four":""}" role="group" aria-label="What's in your hand">${A.tools.map(x=>toolBtn(x[0],x[1])).join("")}</div>
   ${j.met?`<div class="meter"><div class="lcd"><output id="lcd"></output></div><div class="leads"><p id="cap"></p></div></div>`:""}<p class="lab">Or do something to the car</p>
   ${A.acts(j.st).map((x,i,a)=>`<button class="key" style="${a.length%2&&i===a.length-1?"grid-column:1/-1":""}" data-act="${x[0]}">${x[1]}</button>`).join("")}</div>
  <div class="dock">${DOCK()}</div>
  <div class="notes"><h2>Your notes</h2><ul id="notes"></ul></div>`;gupd()}
function gupd(){const j=J(),r=j.read;$("#clock").textContent=clock(j);const y=$("#say");y.textContent=j.line;y.classList.toggle("hintmode",!!j.isHint);
  if(j.why&&j.why.at===j.line){y.insertAdjacentHTML("beforeend",meanHTML(j,j.why.w));if(j.why.p&&!j.walk&&learning(j))y.insertAdjacentHTML("beforeend",`<span class="mean"><b>That's proof.</b> When you can name the bad part, tap \u201cI know what's wrong\u201d.</span>`)}
  $$("[data-tool]").forEach(e=>e.setAttribute("aria-pressed",e.dataset.tool===j.tool));
  const l=$("#lcd");if(l){l.textContent=r?r.v:"--";l.className=r&&/[A-Z]{2}/.test(r.v)?"word":"";$("#cap").textContent=r?r.c:"No reading from that"}
  const G=GUIDE[j.area],fit=G.fits&&G.fits[j.tool];$$(".pin").forEach(e=>e.classList.toggle("dim",!!fit&&!fit.includes(e.dataset.spot)));
  $("#lab").innerHTML=`<b>${AREAS[j.area].tools.find(x=>x[0]===j.tool)[1]}:</b> ${G.tools[j.tool]} Tap the photo to use it.`;$("[data-a=call]").classList.toggle("ready",enough(j));
  $("#notes").innerHTML=j.notes.length?j.notes.map(n=>`<li>${esc(n)}</li>`).join(""):"<li>Nothing yet. Every test you run gets written down here.</li>";coach()}
function took(r){const j=J();if(!r)r={s:"That tool doesn't tell you anything there."};
  j.min+=S.tools[FAST[j.area]]?Math.ceil((r.m||0)/2):r.m||0;j.isHint=false;j.line=r.s;j.read=r.v!==undefined?{v:String(r.v),c:r.c}:null;if(j.read)j.met=true;j.lit=r.lit||[];mark((r.v!==undefined?r.v+" ":"")+(r.bad?"UNSAFE, fined":r.k?r.k:r.n?"":"no result"));
  if(r.bad){S.cash=Math.max(0,S.cash-50);j.line+=" The shop fines you $50.";j.fined=(j.fined||0)+50;buzz([200,80,200])}
  const had=enough(j);if(r.k&&!hasKey(j.log,r.k))j.log.push({k:r.k,w:r.w||""});j.why={at:j.line,w:r.w||"",p:!had&&enough(j)};if(r.n&&r.w)(j.mean=j.mean||{})[r.n]=r.w;if(r.n&&j.notes[j.notes.length-1]!==r.n)j.notes.push(r.n);
  if(r.glow){j.glow=j.glow||[];const s=r.k.slice(0,-1);if(!j.glow.includes(s))j.glow.push(s)}
  save();gjob();showSay();fxPlay(r.fx)}
/* on a small phone the answer must not land above the top of the screen; keep some of the photo in view too */
function showSay(){const y=$("#say");if(!y)return;const r=y.getBoundingClientRect(),m=Math.max(70,Math.min(190,innerHeight-75-r.height));if(r.top<m)scrollBy(0,r.top-m)}
const did=k=>didKey(J().log,k);
function gfix(id){const j=J(),A=AREAS[j.area],[,name,price]=A.repairs.find(x=>x[0]===id);
  if(id===A.faults[j.fault].fix){j.proof=provenIn(j.area,j.fault,j.log);startSound();buzz([60,40,60]);return finish()}
  const c=noHint(j)?null:cleared(j.area,id,j.log),note0=c&&Object.keys(j.mean||{}).find(n=>j.mean[n]===c.w);
  j.wrong.push(id);S.cash=Math.max(0,S.cash-price);j.lost=(j.lost||0)+price;j.min+=price?45:15;j.isHint=false;j.read=null;if(j.mod==="picky")return finish("lost");if(j.boss&&S.boss&&++S.boss.x>=2)return finish("lost");
  j.line=({"hub:rotor":"New rotors go on, and it's smooth. A few weeks later the shake is back.","melt:bulb":"The new bulb works for two weeks, then quits.","ground:bulb":"The new bulb doesn't light either."}[j.fault+":"+id]||`You did it: ${name[0].toLowerCase()+name.slice(1)}. The car still has the same problem.`)+(price?` That part came out of your pocket.`:"")+(c?` You had already checked that: \u201c${note0||name}\u201d. ${c.w}`:"")+" Keep looking.";
  j.notes.push("Didn't fix it: "+name[0].toLowerCase()+name.slice(1));save();gjob();scrollTo(0,0)}
function job(){
  const j=J();if(!j)return home();if(j.stage==="done")return result();if(gen(j)){gjob();return scrollTo(0,0)}
  const sc=SC[j.scene],seat=j.scene==="seat",out=j.stage==="out";
  app.innerHTML=`<div class="top"><button data-a="leave">Garage</button><b id="clock"></b><button data-a="mute">${S.mute?"Sound off":"Sound on"}</button></div>
  <div class="scene" id="scene"><img id="photo" src="img/${sc.img}.jpg" alt="${sc.alt}">
   ${j.scene==="bay"?`<i class="lamp" style="left:11%;top:74%"></i><i class="lamp" style="left:91%;top:74%"></i>`:""}
   ${seat?`<i class="dark" style="left:72.6%;top:37.5%"></i><i class="dark" style="left:73%;top:77.7%"></i>`:""}
   ${sc.spots.map(s=>`<button class="spot zone" data-spot="${s[0]}" aria-label="${s[5]}" style="left:${s[1]}%;top:${s[2]}%;width:${s[3]}%;height:${s[4]}%"></button>`).join("")}
   <span id="probes"></span>${PARENT[j.scene]?`<button class="back" data-go="${PARENT[j.scene]}">Step back</button>`:""}</div>
  <div class="places"><button data-go="seat" aria-pressed="${seat}">Driver's seat</button><button data-go="bay" aria-pressed="${!seat}">Under the hood</button></div>
  <p class="say" id="say" aria-live="polite"></p>
  <div class="bench">
   <div class="tools" role="group" aria-label="What's in your hand">${toolBtn("hand","Hands")+toolBtn("red","Red lead")+toolBtn("black","Black lead")+(S.tools.tester?toolBtn("tester","Tester"):"")}</div>
   <div class="meter"><div class="lcd"><output id="lcd" aria-label="Meter, volts DC"></output><span id="cap"></span></div><div class="leads"><p id="lr"></p><p id="lb"></p></div></div>
   <button class="key" id="lights" data-a="lights"></button>
   ${out?`<button class="key on" disabled>Engine running</button>`:`<button class="key start" id="start">Hold to start</button>`}
  </div>
  <div class="dock">${out?`<button class="big line" style="flex:1" data-fix="alternator">New alternator ($320)</button><button class="big" data-a="handback">Hand back the keys</button>`:DOCK()}</div>`;
  bindStart();upd();scrollTo(0,0);
}
let lastCrank=null;
function upd(){
  const j=J();if(!j||!$("#scene"))return;const s=state(),r=solve(j.car,s),b=Math.max(0,Math.min(1,(r.lamp-2)/10));
  $("#clock").textContent=clock(j);
  const say=$("#say");say.textContent=j.line;say.classList.toggle("hintmode",!!j.isHint);
  $$("[data-tool]").forEach(e=>e.setAttribute("aria-pressed",e.dataset.tool===j.tool));
  const v=j.red&&j.black?meter(j.car,s,j.red,j.black):null;
  if(v!==null&&j.stage==="find"&&j.red!==j.black){const hot=!cranking&&lastCrank!==null;say.insertAdjacentHTML("beforeend",meanHTML(j,explain({a:j.red,b:j.black,v:hot?lastCrank:v,mode:hot?"crank":mode()},j.car)))}
  $("#lcd").textContent=v===null?"--.--":fmt(v);
  $("#cap").textContent=cranking?"Cranking":lastCrank!==null&&v!==null?"Last crank "+fmt(lastCrank):"Volts DC";
  $("#lr").textContent="Red: "+(j.red?NAMES[j.red]:"not touching");$("#lb").textContent="Black: "+(j.black?NAMES[j.black]:"not touching");
  const l=$("#lights");l.textContent=j.lights?"Headlights on":"Headlights off";l.classList.toggle("on",j.lights);l.setAttribute("aria-pressed",j.lights);
  $$(".dark").forEach(e=>e.hidden=j.lights);
  $$(".lamp").forEach(e=>e.style.opacity=j.lights?b:0);
  if(j.scene==="seat")$("#photo").style.filter=`brightness(${cranking?(.25+.75*Math.max(0,Math.min(1,(solve(j.car,{lights:true,crank:true}).lamp-2)/10))).toFixed(2):1})`;
  const P=SC[j.scene].probes||{};
  $("#probes").innerHTML=["red","black"].map((c,i)=>{const n=j[c];if(!n)return"";let p=P[n]||(j.scene==="bay"&&P.bat);if(!p)return"";const off=j.scene==="bay"&&!P[n]?(i?3:-3):(j.red===j.black?(i?3:-3):0);return`<i class="probe ${c}" style="left:${p[0]+off}%;top:${p[1]}%"></i>`}).join("");
  const c=$("[data-a=call]");c&&c.classList.toggle("ready",j.stage!=="out"&&enough(j));coach();
}
function tell(t,h){const j=J();j.line=t;j.isHint=!!h;save();upd()}
function crankOn(){step("hold start");
  const j=J();if(cranking||!j||j.stage!=="find")return;cranking=true;j.min++;$("#start").classList.add("held");
  const r=solve(j.car,state()),many=r.motor<6&&!j.car.stuck;crankSound(many?"many":"one");buzz(many?[20,60,20,60,20,60,20]:40);
  const lamp=solve(j.car,{lights:true,crank:true}).lamp;
  if(j.lights||!j.log.some(x=>x.t==="crank"))j.log=j.log.filter(x=>x.t!=="crank").concat({t:"crank",lights:j.lights,lamp});
  record();if(j.red&&j.black)lastCrank=meter(j.car,state(),j.red,j.black);
  const see=j.scene==="seat"?"The dash":"The headlights";
  tell((many?"Fast clicking. ":"One solid click. ")+(j.lights?(lamp<9.5?see+(j.scene==="seat"?" lights fade right down.":" fade right down."):see+(j.scene==="seat"?" lights stay bright.":" stay bright.")):"The engine doesn't turn."));
}
function crankOff(){if(!cranking)return;cranking=false;clearInterval(clickT);const b=$("#start");b&&b.classList.remove("held");save();upd()}
function bindStart(){const b=$("#start");if(!b)return;let t0=0,off=()=>{const left=450-(Date.now()-t0);clearTimeout(holdT);holdT=setTimeout(crankOff,Math.max(0,left))};
  b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}clearTimeout(holdT);t0=Date.now();crankOn()});
  ["pointerup","pointercancel","blur"].forEach(n=>b.addEventListener(n,off));
  b.addEventListener("contextmenu",e=>e.preventDefault());
  b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat){e.preventDefault();clearTimeout(holdT);t0=Date.now();crankOn()}});
  b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();off()}})}
function touch(id,btn){
  const j=J(),t=j.tool,z={battery:"bat",posZ:"pos",negZ:"neg"}[id];
  const dot=document.createElement("i");dot.className="tap";dot.style.left=btn.offsetLeft+btn.offsetWidth/2+"px";dot.style.top=btn.offsetTop+btn.offsetHeight/2+"px";
  if(z){j.scene=z;j.isHint=false;j.line={bat:"The battery. Get closer to either terminal.",pos:"The positive side. The round lead post is the battery. The metal wrapped around it is the clamp.",neg:"The negative side. The round lead post is the battery. The metal wrapped around it is the clamp."}[z];save();return job()}
  $("#scene").append(dot);setTimeout(()=>dot.remove(),450);
  const node=NODES.includes(id);
  if((t==="red"||t==="black")){
    if(!node)return tell(id==="bar"?"That bar just holds the battery down. No use to the meter.":"That's plastic. The meter needs bare metal.");
    j[t]=id;lastCrank=null;if(j.stage==="find"&&j.red&&j.black)j.min++;record();
    if(j.red===j.black)return tell("Both leads are on the same piece of metal, so there's nothing to measure between them.");
    const other=t==="red"?"black":"red";if(!j[other])j.tool=other;
    return tell(id==="engine"?"You found a clean, bare spot on the engine.":id==="body"?"You found a clean, bare spot on the body.":"The "+t+" lead is on the "+NAMES[id]+".")}
  if(t==="tester"){if(id!=="posPost")return tell("The tester clips onto the battery posts. Touch the positive post.");j.min+=2;const c=j.car;
    j.log.push({t:"m",a:"posPost",b:"negPost",mode:"rest",v:c.emf},{t:"m",a:"posPost",b:"negPost",mode:"crank",v:solve(c,{crank:true}).v.posPost});
    return tell(c.fault==="worn"?"Tester says: charged, but weak. Replace.":c.emf<12?"Tester says: charge it, then test again.":"Tester says: good battery.")}
  if(id==="posClamp"||id==="negClamp"){const k=id.slice(0,3),bad=j.car.fault===k,loose=bad&&!j.car.hidden;j.min++;j.log.push({t:"wiggle",id:k,loose:loose||(bad&&!!S.tools.light)});
    if(loose)buzz(30);return tell(loose?"It turns on the post when you twist it.":bad&&S.tools.light?"It's tight. But your headlamp shows thick crust deep between the clamp and the post.":"You twist hard. It doesn't move.")}
  j.min++;
  tell({posPost:"A solid lead post. Your hands can't tell you what's inside it.",negPost:"A solid lead post. Your hands can't tell you what's inside it.",engine:"The oil is full and the belt is on. Nothing here stops an engine from cranking.",body:"Bare body metal. The battery's negative cable connects to it.",airbox:"The air filter is clean. An engine can still crank with a dirty one.",bar:"The hold-down bar is tight."}[id]);
}
/* ---------- calling it ---------- */
function call(){
  const j=J(),ok=enough(j),N=gen(j)?j.notes:[],M=j.mean||{},on=learning(j)||(j.openall&&!noHint(j));app.innerHTML=`<div class="top"><button data-a="job">Keep testing</button><b>${clock(j)}</b></div><div class="head"><h1>What are you going to fix?</h1></div>
  <p class="proof ${ok?"ok":""}">${ok?"You have proof. Read your notes, then pick the repair they point to.":"You don't have proof yet. You can guess, but a guess won't earn a card."}${j.mod==="picky"?" One wrong repair ends this job.":j.boss&&S.boss?S.boss.x?" You have one strike. One more and they tow it.":" A wrong repair or a guess is a strike. Two and they tow it.":" A wrong part comes out of your cash."}</p>
  ${N.length?`<div class="notes" style="margin-bottom:14px"><h2>Your notes</h2><ul>${N.map(n=>`<li>${esc(n)}${on&&M[n]?`<small>${esc(M[n])}</small>`:""}</li>`).join("")}</ul>${on||noHint(j)||!N.some(n=>M[n])?"":`<button class="link" data-a="meanall">What do these mean?</button>`}</div>`:""}
  <div class="pad">${(gen(j)?AREAS[j.area].repairs:REPAIRS).filter(r=>!j.wrong.includes(r[0])).map(r=>`<button class="opt" data-fix="${r[0]}"><span>${r[1]}</span><span>${r[2]?"$"+r[2]:"Free"}</span></button>`).join("")}</div>`;scrollTo(0,0)}

function fix(id){
  if(gen(J()))return gfix(id);
  const j=J(),f=j.car.fault,price=REPAIRS.find(r=>r[0]===id)[2];
  if(j.stage==="out"){
    if(!j.car.alt&&id==="alternator"){const saw=measured(j.log,"run",isPos,isNeg);return finish(saw?"caught":"guessed")}
    S.cash=Math.max(0,S.cash-price);j.wrong.push(id);j.lost=(j.lost||0)+price;j.line="You fitted a new alternator and nothing changed. The old one was fine. That's $320 out of your pocket.";save();return job()}
  if(id===FAULTS[f].fix){j.proof=proven(j.car,j.log);j.stage="out";j.fixed=id;j.scene="bat";j.red=j.black=null;lastCrank=null;j.tool="red";j.lights=false;startSound();buzz([60,40,60,40,200]);
    j.line="It fires right up! Before you hand it back, is there anything you want to measure with the engine running?";j.isHint=false;save();return job()}
  j.wrong.push(id);S.cash=Math.max(0,S.cash-price);j.lost=(j.lost||0)+price;j.min+=price?45:15;if(j.mod==="picky")return finish("lost");j.scene="seat";j.isHint=false;
  j.line=id==="battery"&&(f==="flat"||f==="alt")?"It starts on the new battery. Then the shop charges the old one and it's perfectly good. You refund the customer and put it back. Keep looking."
   :id==="charge"&&f==="worn"?"It's fully charged now, and it still only clicks. Keep looking."
   :"You did the work"+(price?" and paid for the part":"")+". It still only clicks. Keep looking.";
  save();job()}
const spread=v=>Math.abs(v)<.3;
function explain(r,c){
  const p=[r.a,r.b],has=x=>p.includes(x),v=Math.abs(r.v),V=v.toFixed(1)+" V",pn=p.some(isPos)&&p.some(isNeg);
  if(r.mode==="run"&&pn)return v>13?`${V} with the engine running. The alternator is charging.`:`${V} with the engine running. That should climb well past battery voltage. The alternator isn't charging.`;
  if(r.mode==="rest"&&pn)return v<12?`${V} at rest. The battery is flat.`:`${V} at rest. It's charged, but that doesn't prove it can crank.`;
  if(r.mode==="crank"){
    if(has("posPost")&&has("negPost"))return v<9.6?`${V} across the posts while cranking. The battery couldn't hold up. It's either flat or worn out, and the at-rest reading tells you which.`:`${V} across the posts while cranking. The battery held up, so look past it.`;
    if((has("negPost")&&(has("negClamp")||has("body"))))return v>.5?`${V} between the negative post and its clamp. Volts are getting lost right there.`:`Almost nothing across the negative clamp. That joint is good.`;
    if(has("posPost")&&has("posClamp"))return v>.5?`${V} between the positive post and its clamp. Volts are getting lost right there.`:`Almost nothing across the positive clamp. That joint is good.`;
    if(has("engine")&&p.some(n=>isNeg(n)||n==="body")){const neg=has("negPost")&&c.fault==="neg";return v>.5?`${V} between engine metal and the ${NAMES[p.find(n=>n!=="engine")]}. Current is struggling to get back${neg?", and the bad clamp is part of that path":" through the ground strap"}.`:`Almost nothing between engine metal and ground. The ground strap is good.`}
    if(has("engine")&&p.some(isPos))return v>9.6&&(c.stuck)?`${V} available to the starter circuit, and it still won't spin. On a real car, confirm it at the starter itself.`:`${V} left for the starter circuit. The rest is being lost on the way.`;
    if(has("posClamp")&&has("negClamp"))return`${V} between the clamps while cranking. That's what the car gets, but it can't tell you if the battery or a clamp lost the rest.`;
  }
  return null}
function mission(id){const m=MISSIONS.find(x=>x.id===id),d=S.mis[id];
  app.innerHTML=`<div class="top"><button data-a="missions">All checks</button><b>${m.min} min</b></div><div class="pad" style="padding-top:16px"><article class="paper sheet"><h1>${m.name}</h1><section><ol>${m.how.map(h=>`<li>${h}</li>`).join("")}</ol></section>
  <section><h2>${m.ask.q}</h2>${m.ask.opts?m.ask.opts.map(o=>`<button class="opt" data-ans="${esc(o)}" data-id="${id}"><span>${o}</span></button>`).join(""):`<form data-id="${id}"><label class="small" for="n">Type what you read</label><br><input class="num" id="n" inputmode="decimal" autocomplete="off"> <button class="mini" style="border-color:var(--ink);min-height:54px">Save reading</button><p id="err" class="small gap" aria-live="polite"></p></form>`}</section>
  ${d?`<section><h2>Your last result: ${esc(d.a)}</h2><p>${esc(m.say(m.ask.num?+d.a:d.a))}</p><p class="small gap">${d.day}</p></section>`:""}<section><p class="small">${m.src}</p></section></article></div>`;scrollTo(0,0)}
function answer(id,a){const d=S.mis[id],due=!d||(new Date(dayKey())-new Date(d.paid))/864e5>=25;if(due){S.cash+=75;S.xp+=60;touchDay();bump("check");tone([660,880,1320],.07,.13)}S.mis[id]={a:String(a),day:dayKey(),paid:due?dayKey():d.paid};save();mission(id);const s=$$("section")[2];s&&s.scrollIntoView({block:"center"})}
/* ---------- input ---------- */
app.addEventListener("submit",e=>{e.preventDefault();const id=e.target.dataset.id,m=MISSIONS.find(x=>x.id===id),v=parseFloat($("#n").value.replace(",",".")),[lo,hi]=m.ask.num;if(!(v>=lo&&v<=hi)){$("#err").textContent=`Type a number between ${lo} and ${hi}.`;return}answer(id,v)});
app.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||b.id==="start")return;const d=b.dataset,j=J();
  const code=d.act?"do:"+d.act:d.spot?"tap:"+d.spot:d.tool?"tool:"+d.tool:d.go?"view:"+d.go:d.fix?"repair:"+d.fix:["help","hint","guide","walk","call","job","leave","lights","handback","say"].includes(d.a)?({job:"kept testing",leave:"left the car"}[d.a]||d.a):null;if(code&&!d.car)step(code);
  if(d.car)return takeCar(+d.car);
  if(d.card)return cardSheet(d.card);if(d.paint){const p=PAINT[d.paint];if(p[1]&&!S.up["paint-"+d.paint]){if(p[1]>S.cash)return;S.cash-=p[1];S.up["paint-"+d.paint]=1}S.paint=d.paint;save();paint();const y=scrollY;shop();return scrollTo(0,y)}
  if(gen(j)&&d.act)return took(AREAS[j.area].act(j.st,d.act,did));
  if(gen(j)&&d.spot)return took(AREAS[j.area].use(j.st,j.tool,d.spot,did));
  if(gen(j)&&d.go){j.scene=d.go;save();return gjob()}
  if(gen(j)&&d.tool){j.tool=d.tool;if(j.st.pick){j.st.pick=0;save();return gjob()}save();return gupd()}
  if(d.spot)return touch(d.spot,b);
  if(d.go){j.scene=d.go;j.isHint=false;j.line={seat:"You're in the driver's seat.",bay:"Under the hood. Tap whatever you want to get to.",bat:"The battery. Get closer to either terminal."}[d.go];save();return job()}
  if(d.tool){j.tool=d.tool;save();return upd()}
  if(d.fix)return fix(d.fix);
  if(d.buy)return buy(d.buy);
  if(d.mis)return mission(d.mis);
  if(d.ans)return answer(d.id,d.ans);
  if(Object.hasOwn(PLAY,d.a||""))return PLAY[d.a](d);
  switch(d.a){
    case"quick":{fillLot();return takeCar(0)}case"project":case"projnext":return project();case"settings":return settings();case"credits":return credits();case"install":if(deferred){deferred.prompt();deferred=null}return;
    case"export":return copyText(pack(),k=>{const m=$("#impmsg");if(m)m.textContent=k?"Copied.":pack()});case"import":{const k=unpack($("#imp").value);if(k){home();toast("Progress loaded.")}else $("#impmsg").textContent="That code doesn't look right. Copy the whole thing and try again.";return}
    case"daily":{if(S.day===dayKey())return;const rnd=seeded(dayKey());rnd();S.job=newCar(rnd,pickOf(ALL,rnd),LOOKS,true);lastCrank=null;save();return begin()}
    case"job":return job();case"home":case"leave":return home();
    case"fixit":return startFix(d.job);case"fixagain":S.rj=null;return startFix(d.job);case"fixlist":return fixList();case"rpick":return rpick(+d.i);case"rnext":return rnext();
    case"help":return helpSheet();case"guide":return guideSheet(j.area||"start");case"learn":return guideSheet(d.area);case"say":return saySheet();case"saysave":return saySave();case"report":return report();case"repcopy":return repCopy();case"repshare":return repShare();
    case"walk":if(noHint(j))return;j.walk=!j.walk;if(j.walk)j.walked=true;j.isHint=false;save();return job();
    case"mute":S.mute=!S.mute;save();b.textContent=S.mute?"Sound off":"Sound on";return;
    case"lights":j.lights=!j.lights;record();return tell(j.lights?(j.scene==="bay"?"The headlights come on.":"Headlights on. You can see them from under the hood."):"Headlights off.");
    case"mean":step("asked what it means");if(gen(j)){j.open=j.why.w;save();return gupd()}{const hot=lastCrank!==null;j.open=explain({a:j.red,b:j.black,v:hot?lastCrank:meter(j.car,state(),j.red,j.black),mode:hot?"crank":mode()},j.car);save();return upd()}case"meanall":j.openall=true;step("asked what the notes mean");save();return call();
    case"call":return call();
    case"hint":if(noHint(j))return;{const d=$("dialog");if(d)d.close()}if(S.solved>=1)j.hints++;if(gen(j)){const h=provenIn(j.area,j.fault,j.log)?null:nextHint(j.area,j.st,j.log);j.isHint=true;j.line=h?h[1]:"You have enough to call it. Read back through your notes.";save();gjob();return scrollTo(0,0)}return tell(hint(),true);
    case"handback":return finish();
    case"book":return book();case"shop":return shop();case"missions":return missions();
    case"copy":{const t="Results from the Find It First checks on my Accord:\n"+MISSIONS.filter(m=>S.mis[m.id]).map(m=>`- ${m.name}: ${S.mis[m.id].a}${m.ask.num?(m.id==="tires"?" psi (lowest tire)":" V"):""} (${S.mis[m.id].day})`).join("\n")+"\nOdometer: \nPlease log these.";
      return copyText(t,k=>{const c=$("#copied");if(c)c.textContent=k?"Copied. Add your odometer reading when you paste it.":t})}
  }
});
if("ontouchstart"in window)document.addEventListener("visibilitychange",()=>document.hidden&&crankOff());
