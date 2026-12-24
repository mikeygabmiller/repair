/* ==================== progress, rewards and the tab screens ==================== */
const D0={xp:null,stars:{},redo:[],up:{},paint:"blue",savers:0,goal:null,gset:null,wk:null,proj:null,seen:0,hist:[],played:null};
for(const k in D0)if(S[k]===undefined)S[k]=JSON.parse(JSON.stringify(D0[k]));
const TITLES=[[1,"New hire"],[3,"Apprentice"],[6,"Junior tech"],[10,"Tech"],[15,"Senior tech"],[20,"Master tech"],[28,"Shop foreman"],[36,"Shop owner"]];
function level(xp=S.xp){let n=1,need=100;while(xp>=need){xp-=need;n++;need=100+15*(n-1)}return{n,at:xp,need,p:100*xp/need}}
/* saves from before levels existed keep the rank they had earned */
if(S.xp===null){const L=([[30,36],[20,28],[12,20],[9,15],[6,10],[4,6],[2,3]].find(r=>S.solved>=r[0])||[0,1])[1];S.xp=0;for(let i=1;i<L;i++)S.xp+=100+15*(i-1)}
const title=n=>TITLES.filter(t=>n>=t[0]).pop()[1];
const TIER=n=>n>=5?3:n>=3?2:n>=1?1:0,TNAME=["","Bronze","Silver","Gold"];
const fpar=j=>gen(j)?(AREAS[j.area].faults[j.fault].par||AREAS[j.area].par):8;
const rushMax=j=>gen(j)?Math.max(AREAS[j.area].par,...Object.values(AREAS[j.area].faults).map(f=>f.par||0)):8;
const MODS={rush:{tag:"In a hurry",bonus:80,what:j=>`Finish within ${rushMax(j)+(S.up.coffee?5:0)} minutes for the bonus.`},picky:{tag:"One shot",bonus:150,what:()=>"No hints, and one wrong repair ends the job."}};
/* part of a real photo that shows each fault: [photo, x%, y%] */
const ART={neg:["neg",48,30],flat:["bat",50,40],pos:["pos",60,30],worn:["bat",10,60],strap:["bay",45,60],starter:["bay",60,70],alt:["bay",20,70],
 "brake:hub":["brake",88,62],"brake:rotor":["brake",100,12],"brake:pads":["brake",48,30],"brake:pin":["brake",52,86],"misfire:coil":["coils",8,0],"misfire:plug":["coils",34,0],"misfire:inj":["coils",62,0],"misfire:valve":["coils",92,0],
 "cool:fan":["cool",84,62],"cool:stat":["cool",50,40],"cool:leak":["cool",50,82],"cool:gasket":["cool",0,92],"wheel:bearing":["wheel",66,60],"wheel:balance":["wheel",30,96],"wheel:belt":["wheel",96,4],"wheel:lugs":["wheel",74,42],"wheel:tie":["wheel",8,50],"wheel:ball":["wheel",24,70],
 "idle:leak":["throttle",12,72],"idle:dirt":["throttle",44,66],"idle:filter":["filter",92,70],"idle:pump":["filter",40,8],"lamp:bulb":["lamp",66,60],"lamp:fuse":["filter",82,24],"lamp:ground":["plug",100,20],"lamp:melt":["plug",40,100],
 "cool:capbad":["cool",0,80],"wheel:air":["wheel",92,6],"wheel:cv":["wheel",30,30],
 "charge:alt":["drive",34,100],"charge:belt":["drive",0,44],"charge:drain":["bat",78,37],"charge:batt":["bat",14,60],"steer:hose":["drive",16,6],"steer:air":["drive",4,72],"steer:pump":["drive",20,52],"steer:belt":["drive",0,36],
 "air:filter":["blower",50,44],"air:motor":["blower",62,64],"air:fuse":["filter",84,20],"air:gas":["ports",10,62],"air:cool":["cool",20,86],"rear:bulb":["tbulb",20,78],"rear:sock":["tail",0,10],"rear:turn":["rear",0,46],"rear:sw":["rear",50,20],"rear:pad":["rear",100,48],"rear:fuse":["filter",90,30],
 "oil:cover":["coils",100,28],"oil:filter":["oilf",50,50],"oil:bolt":["pan",44,96],"oil:seam":["pan",56,46]};
const art=k=>{const a=ART[k];return`style="background-image:url(img/${a[0]}.jpg);background-position:${a[1]}% ${a[2]}%"`};
const CARDS=ALL.flatMap(a=>Object.keys(areaFaults(a)).map(f=>({a,f,k:fkey(a,f),F:areaFaults(a)[f]})));
/* ---- days, weeks and goals ---- */
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return dayKey(d)};
const gap=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
function touchDay(){const t=dayKey();if(S.played===t)return;const g=S.played?gap(S.played,t):99;S.days=g<=2?(S.days||0)+1:1;S.played=t;S.hist=[...(S.hist||[]),t].slice(-14);
  if(S.days>1&&S.days%7===0){S.cash+=250;later(()=>toast(`${S.days} days played. Here's $250.`))}}
const GOALS=[["prove",2,"Prove 2 cars"],["prove",3,"Prove 3 cars"],["three",1,"Finish a car with 3 stars"],["nohint",2,"Prove 2 cars without a hint"],["earn",400,"Earn $400"],["card",1,"Win a new card or upgrade one"],["check",1,"Do a real check on your own Accord"],["areas",2,"Prove cars in 2 different areas"],["special",1,"Prove a red-tag car"],["wrench",1,"Do a repair with no mistakes"]];
function goals(){const t=dayKey();if(S.goal&&S.goal.day===t)return S.goal;const r=seeded("goals"+t),pool=GOALS.map((g,i)=>i).filter(i=>(S.solved>=4||GOALS[i][0]!=="special")&&(CARDS.some(c=>TIER(S.found[c.k]||0)<3)||GOALS[i][0]!=="card")),pick=[];
  while(pick.length<3){const i=pool.splice(Math.floor(r()*pool.length),1)[0];if(!pick.some(p=>GOALS[p][0]===GOALS[i][0]))pick.push(i)}
  S.goal={day:t,pick,n:{},done:[],areas:[]};return S.goal}
function bump(k,n=1){const G=goals();G.n[k]=(G.n[k]||0)+n;for(const i of G.pick)if(GOALS[i][0]===k&&G.n[k]>=GOALS[i][1]&&!G.done.includes(i)){G.done.push(i);S.cash+=60;later(()=>toast(`Goal done: ${GOALS[i][2].toLowerCase()}. +$60`));
  if(G.done.length===3){S.cash+=150;later(()=>toast("All three goals done. +$150"))}}}
let q=[],busy=false;function toast(t){q.push(t);if(busy)return;const run=()=>{const x=q.shift();if(!x){busy=false;return}busy=true;const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=x;document.body.append(e);tone([880,1174],.07,.1);setTimeout(()=>{e.remove();run()},3200)};run()}
const later=f=>setTimeout(f,1500);
/* ---- sounds ---- */
function tone(fs,step=.08,g=.12,type="triangle"){if(!snd())return;const t=ac.currentTime;fs.forEach((f,i)=>{const o=ac.createOscillator(),v=ac.createGain(),s=t+i*step;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(g,s+.01);v.gain.exponentialRampToValueAtTime(.0001,s+.28);o.connect(v).connect(ac.destination);o.start(s);o.stop(s+.3)})}
const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
/* sparks off a grinder, thrown from the stamp */
function sparks(n=90){if(still())return;let c=$("#fx");if(c)c.remove();c=document.createElement("canvas");c.id="fx";document.body.append(c);const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext("2d"),P=[...Array(n)].map(()=>{const a=-Math.PI*Math.random(),v=4+Math.random()*13;return{x:W/2,y:120,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,l:.6+Math.random()*.7}});let t0=performance.now();
  (function f(t){const d=Math.min(3,(t-t0)/16.7||1);t0=t;x.clearRect(0,0,W,H);let on=0;for(const p of P){p.l-=.014*d;if(p.l<=0)continue;on++;p.vy+=.34*d;p.x+=p.vx*d;p.y+=p.vy*d;x.strokeStyle=p.l>.6?"#fffbe0":p.l>.3?"#ffd24a":"#ff8a2b";x.lineWidth=2.4;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*2,p.y-p.vy*2);x.stroke()}
    if(on&&c.isConnected)requestAnimationFrame(f);else c.remove()})(t0)}
function countUp(el,to){if(!el)return;if(still()||!to){el.textContent="$"+to;return}const t0=performance.now()+650;(function f(t){const k=Math.max(0,Math.min(1,(t-t0)/800));el.textContent="$"+Math.round(to*(1-(1-k)**3));if(k<1&&el.isConnected)requestAnimationFrame(f)})(performance.now())}
/* ---- the lot ---- */
const lotSize=()=>S.up.bay?4:3;
function setFault(j,area,f){j.fault=f;j.st={f,...AREAS[area].make(f,Math.random)};j.says=pickOf(AREAS[area].faults[f].says,Math.random);j.line="Customer: \u201c"+j.says+"\u201d";return j}
function fillLot(){S.lot=(S.lot||[]).filter(c=>c.area&&ALL.includes(c.area)).slice(0,lotSize());
  while(S.lot.length<lotSize()){
    const used=S.lot.map(c=>c.area),taken=S.lot.map(c=>c.look.img),looks=LOOKS.filter(l=>!taken.includes(l[0]));let j;
    const due=S.redo.findIndex(r=>r.at<=S.seen&&!used.includes(r.area)&&(r.area==="start"||AREAS[r.area]));
    if(!S.solved&&!S.seen&&!used.includes("idle"))j=setFault(newCar(Math.random,"idle",looks,false),"idle","dirt");
    else if(due>=0){const r=S.redo.splice(due,1)[0];j=newCar(Math.random,r.area,looks,false);if(r.area!=="start")setFault(j,r.area,r.f);else{j.car=makeCar(r.f,Math.random,false);j.says=pickOf(SAYS[r.f],Math.random);j.line="Customer: \u201c"+j.says+"\u201d"}}
    else{const got=a=>{const k=Object.keys(areaFaults(a));return k.reduce((n,f)=>n+Math.min(5,S.found[fkey(a,f)]||0),0)/k.length+(a==="start"?.35:0)};
      let pool=ALL.filter(a=>!used.includes(a)&&a!==S.lastArea&&(a!=="start"||S.solved>0));const least=Math.min(...pool.map(got));if(Math.random()<.6)pool=pool.filter(a=>got(a)<=least+.01);
      j=newCar(Math.random,skPick(pool),looks,false)}
    if(S.solved>=3&&!S.lot.some(c=>c.mod)&&Math.random()<.4)j.mod=Math.random()<.5?"rush":"picky";
    S.lot.push(j)}save()}
/* ---- finishing a job ---- */
function finish(how){
  const j=J(),g=gen(j),f=g?j.fault:j.car.fault,key=g?fkey(j.area,f):f,rows=[],m=MODS[j.mod],late=j.min>rushMax(j)+(S.up.coffee?5:0);
  let ok=true;if(how==="lost"){ok=false;rows.push(["They took it to another shop",0])}
  else if(!g&&!j.car.alt&&!how){ok=false;rows.push(["The car came back, so no pay",0])}
  else{rows.push(["Job done",90]);if(j.proof&&how!=="guessed")rows.push(["You proved it",60]);if(j.hints)rows.push(["Hints",-10*j.hints])}
  const clean=ok&&!!j.proof&&how!=="guessed"&&!j.wrong.length,stars=!ok?0:!clean?1:!j.hints&&!(j.walked&&!j.first)&&j.min<=fpar(j)?3:2;
  if(stars===3)rows.push(["Three stars",40]);if(clean&&m&&(j.mod!=="rush"||!late))rows.push([m.tag+" bonus",m.bonus]);
  let pay=Math.max(0,rows.reduce((a,r)=>a+r[1],0));
  if(j.daily&&pay){rows.push(["Car of the day, double pay",pay]);pay*=2}
  const l0=level(),had=TIER(S.found[key]||0);j.up=0;
  srMark(key,clean);skMove(j.area||"start",j,clean);if(clean){S.streak++;if(S.streak>1){const b=Math.min(75,S.streak*5);rows.push([S.streak+" proven in a row",b]);pay+=b}S.best=Math.max(S.best,S.streak);S.found[key]=(S.found[key]||0)+1;S.solved++;S.stars[key]=Math.max(S.stars[key]||0,stars)}
  else{if(S.savers>0&&S.streak>1){S.savers--;j.saved=true}else S.streak=0;if(!S.redo.some(r=>r.area===j.area&&r.f===f))S.redo.push({area:j.area||"start",f,at:S.seen+4})}
  if(S.up.sign&&pay){const b=Math.round(pay*.15);rows.push(["New sign, 15% more",b]);pay+=b}
  const xp=(ok?30:10)+(clean?30:0)+(stars===3?20:0)+(j.daily?40:0);S.xp+=xp;S.seen++;touchDay();if(j.daily)S.day=dayKey();
  const l1=level(),tier=TIER(S.found[key]||0);if(l1.n>l0.n){const b=50*l1.n;S.cash+=b;j.up=l1.n;j.upCash=b}
  if(S.proj&&j.proj){S.proj.done.push(clean);if(S.proj.done.length===3){const w=S.proj.done.filter(Boolean).length,b=[50,150,300,700][w];S.cash+=b;j.projPay=b;j.projW=w;S.wk=weekKey();S.proj=null}}
  if(S.boss&&j.boss){if(!clean&&!j.wrong.length)S.boss.x++;if(how==="lost"||S.boss.x>=2){j.bossLost=true;bossEnd(false)}else S.boss.p=j.boss}
  S.cash+=pay;S.last=key;S.lastArea=j.area;j.stage="done";
  j.res={rows,pay,ok,clean,how,stars,xp,key,tier:tier>had?tier:0,p0:l1.n>l0.n?0:l0.p,p1:l1.p,n:l1.n,left:l1.need-l1.at,late:j.mod==="rush"&&late};
  if(clean){bump("prove");if(!j.hints)bump("nohint");if(stars===3)bump("three");if(m)bump("special");const G=goals();if(!G.areas.includes(j.area)){G.areas.push(j.area);bump("areas")}}
  if(pay)bump("earn",pay);if(tier>had)bump("card");bank("done");save();result(true)}
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"';
function result(fresh){
  const j=J(),g=gen(j),r=j.res,f=g?AREAS[j.area].faults[j.fault]:FAULTS[j.car.fault],ex=g?j.log.map(x=>x.w).filter(Boolean):[...new Set(j.log.filter(x=>x.t==="m").map(x=>explain(x,j.car)).filter(Boolean))],cr=!g&&j.log.find(x=>x.t==="crank"&&x.lights);
  if(r.stars===undefined||!r.key){S.job=null;save();return home()}
  const word=r.how==="lost"?"Lost it":!r.ok?"It came back":r.clean?"Proven":j.wrong.length?"Fixed late":"Lucky guess";
  if(cr)ex.unshift(cr.lamp<9.5?"The headlights faded while cranking. The battery or its connections were struggling.":"The headlights stayed bright while cranking. The battery side was healthy.");
  for(const w of j.log.filter(x=>x.t==="wiggle"&&x.loose))ex.push(`The ${w.id==="neg"?"negative":"positive"} clamp ${j.car.hidden?"was packed with crust":"moved by hand"}. It should never do that.`);
  const why=r.how==="lost"?(j.boss?"Two strikes, so they towed it. It was this all along.":"One wrong repair and they were gone. It was this all along."):!r.ok?"You charged it and handed back the keys. Two days later it was flat again, because the alternator never charged it. One reading with the engine running would have caught it.":r.clean?"":j.wrong.length?"You got there, but the wrong repair cost you.":"You were right, but nothing you measured proved it. That works until it doesn't.";
  const n=S.found[r.key]||0,next=n<3?[3,"silver"]:n<5?[5,"gold"]:null,need3=r.clean&&r.stars<3?(j.walked?"Do the next one yourself for the third star.":j.hints?"No hints next time for the third star.":`Finish within ${fpar(j)} minutes for the third star.`):"";
  app.innerHTML=`<div class="pay"><div class="stamp ${r.clean?"ok":""}">${word}</div><h1>${f.name}</h1>
   <div class="stars" role="img" aria-label="${r.stars} of 3 stars">${[0,1,2].map(i=>`${STAR} class="${i<r.stars?"y":""}" style="--i:${i}"><path d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.2L12 17.7l-6.4 3.6L7 14.1 1.7 9.1l7.2-.9z"/></svg>`).join("")}</div>
   ${need3?`<p class="small">${need3}</p>`:""}<div class="earn" id="earn" aria-label="You earned $${r.pay}">$${r.pay}</div>
   <div class="xp"><i id="xp" style="width:${r.p0}%"></i></div><p class="small">+${r.xp} experience. ${r.left} more to level ${r.n+1}.</p></div>
  ${r.ok&&!j.boss&&jobFor(r.key)?`<div class="pad"><button class="row fixrow" data-a="fixit" data-job="${jobFor(r.key)}"><span><b>Now do the repair yourself</b><span>${REPAIR_JOBS[jobFor(r.key)].name}. ${paidToday(jobFor(r.key))?"Practice run, already paid today.":`Up to $${jobPay(jobFor(r.key))}.`}</span></span></button></div>`:""}
  <div class="wins">${r.tier?`<div class="win t${r.tier}"><i class="art" ${art(r.key)}></i><span><b>${r.tier===1?"New card":TNAME[r.tier]+" card"}</b>${f.name}${next?`. Prove it ${next[0]-n} more ${next[0]-n===1?"time":"times"} for ${next[1]}.`:". That's as good as it gets."}</span></div>`:""}
   ${j.projPay!==undefined?`<div class="win"><span><b>Project car finished</b>You proved ${j.projW} of 3 problems. Prize: $${j.projPay}.</span></div>`:""}
   ${j.bossLost&&r.how!=="lost"?`<div class="win"><span><b>Two strikes</b>They towed the boss car. A new one comes Monday.</span></div>`:j.boss&&S.boss&&S.boss.x?`<div class="win"><span><b>One strike</b>One more and they tow it.</span></div>`:""}
   ${j.saved?`<div class="win"><span><b>Streak saved</b>You used a streak saver. You're still at ${S.streak} in a row.</span></div>`:""}
   ${r.clean?"":`<div class="win"><span><b>It'll be back</b>${why} Another car with this problem will roll in soon.</span></div>`}</div>
  <div class="pad gap"><article class="paper sheet"><h2>How to catch this one</h2><p>${f.tell}</p>
  <section><h2>What your tests said</h2>${ex.length?`<ul>${ex.map(e=>`<li>${esc(e)}</li>`).join("")}</ul>`:"<p>You didn't run a test that could tell you anything.</p>"}</section>
  <section><h2>Pay</h2><table>${r.rows.map(x=>`<tr><td>${x[0]}</td><td>${x[1]<0?"\u2212$"+-x[1]:"$"+x[1]}</td></tr>`).join("")}<tr><td>You earned</td><td>$${r.pay}</td></tr></table>${r.late?`<p class="small gap">You ran over the time, so no hurry bonus.</p>`:""}${j.fined?`<p class="small gap">Safety fines took up to $${j.fined}.</p>`:""}${j.lost?`<p class="small gap">Wrong parts cost up to $${j.lost} from your cash.</p>`:""}</section></article></div>
  <div class="pad gap"><button class="link" data-a="say">Something about this one confused me</button></div>
  <div class="dock">${S.proj&&j.proj?`<button class="big" data-a="projnext">Next problem on this car</button>`:j.boss&&S.boss?`<button class="big" data-a="bossnext">${S.boss.p>=2?"Now do the repair":"Second problem on this car"}</button>`:`<button class="big line" data-a="home">Lot</button><button class="big" data-a="quick">Next car</button>`}</div>`;scrollTo(0,0);
  if(!fresh){$("#xp").style.width=r.p1+"%";return}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const x=$("#xp");if(x)x.style.width=r.p1+"%"}));countUp($("#earn"),r.pay);
  if(snd())thud(ac.currentTime+.12,130,.4,.2);buzz(r.clean?[0,60,120,30,120,30,120,30]:[90]);
  if(r.clean){setTimeout(()=>sparks(r.stars===3?130:80),150);setTimeout(()=>tone([523,659,784].slice(0,r.stars),.26,.16),380)}else tone([220,175],.18,.12);
  if(j.up)setTimeout(()=>{if(S.job===j)sheet(`<div class="in lvup"><h2>Level up</h2><div class="n">${j.up}</div><p>${title(j.up)!==title(j.up-1)?`You're now ${/^[aeiou]/i.test(title(j.up))?"an":"a"} ${title(j.up).toLowerCase()}.`:`${title(j.up)}, and climbing.`} Here's $${j.upCash}.</p><button class="big" data-a="close">Collect</button></div>`),tone([523,659,784,1046],.11,.16)},2100)}
/* ---- pop-up sheet ---- */
function sheet(h){let d=$("dialog");if(d)d.remove();d=document.createElement("dialog");d.innerHTML=h;d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-a=close]"))d.close()});d.addEventListener("close",()=>d.remove());app.append(d);d.showModal();d.scrollTop=0}
/* ---- tabs ---- */
const IC={lot:'<path d="M3 13l2-6a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 6v5H3zM3 13h18M7 18v2M17 18v2"/>',cards:'<rect x="7" y="3" width="13" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h9"/>',shop:'<path d="M5 8h14l1 12H4zM8.500 8V7a3.500 3.500 0 0 1 7 0v1"/>',mine:'<path d="M9 4h6v3H9zM15 5h3v16H6V5h3M9 13l2 2 4-4"/>',fix:'<path d="M20 5.500a5 5 0 0 1-6.500 6.500L7 18.500a2.100 2.100 0 0 1-3-3L10.500 9A5 5 0 0 1 17 2.500L14 5.500 15 8.500 18 9.500z"/>'};
const TABS=[["home","lot","Garage"],["fixlist","fix","Repairs"],["book","cards","Cards"],["shop","shop","Shop"],["missions","mine","My Accord"]];
const goods=()=>[...Object.entries(TOOLS).map(([k,t])=>({k,n:t.name,w:t.what,p:t.price,own:!!S.tools[k],t:1})),
 {k:"coffee",n:"Coffee machine",w:"Customers in a hurry give you 5 more minutes.",p:450,own:!!S.up.coffee},{k:"sign",n:"New sign",w:"Every job pays 15% more.",p:900,own:!!S.up.sign},{k:"bay",n:"Bigger lot",w:"Four cars to choose from instead of three.",p:1400,own:!!S.up.bay}];
function shell(cur,body){const l=level(),can=goods().some(g=>!g.own&&g.p<=S.cash);
  app.innerHTML=`<header class="hud"><div class="lv" style="--p:${l.p}" role="img" aria-label="Level ${l.n}"><b>${l.n}</b></div><p class="who">${title(l.n)}<span>${S.streak?S.streak+" proven in a row":"Best run: "+S.best+" in a row"}</span></p><b class="money"><i aria-hidden="true">$</i>${S.cash.toLocaleString("en-US")}</b><button class="gear" data-a="settings" aria-label="Settings"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button></header>${body}
  <nav class="nav" aria-label="Main">${TABS.map(t=>`<button data-a="${t[0]}" ${t[0]===cur||t[1]===cur?'aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[t[1]]}</svg>${t[2]}${t[0]==="shop"&&can&&cur!=="shop"?'<i class="dot"></i>':""}</button>`).join("")}</nav>`;scrollTo(0,0)}
const carCard=(c,attr)=>`<button class="car" ${attr}><img src="img/car-${c.look?c.look.img:"silver"}.jpg" alt="">${c.mod?`<i class="tag" style="font-style:normal">${MODS[c.mod].tag}</i>`:""}<span><b>\u201c${esc(c.says)}\u201d</b><span class="meta"><span>${c.look?`${c.look.name}, ${c.look.mi},000 miles`:"Accord"}</span><strong>Up to $${190+(c.mod?MODS[c.mod].bonus:0)}</strong></span><span class="kind">${areaName(c.area||"start")}, ${LVL[GUIDE[c.area||"start"].lvl].toLowerCase()}</span><u class="go">${attr.includes("job")?"Back to work":"Find the fault"}</u></span></button>`;
function home(){
  const open=S.job&&S.job.stage!=="done",done=S.day===dayKey(),wk=S.wk===weekKey(),G=goals(),t=dayKey(),wd=(new Date().getDay()+6)%7,days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-wd+i);return dayKey(d)});
  if(!open)fillLot();
  const nx=nextFix(),ng=G.done.length;
  shell("home",`<div class="stage"><h1>${open?"In your bay":"Pick a car"}</h1><div class="swipe ${open?"solo":""}">${open?carCard(S.job,'data-a="job"'):S.lot.map((c,i)=>carCard(c,`data-car="${i}"`)).join("")}</div></div>
  <section class="goalbar" aria-label="Today's goals"><p><b>Today</b><span>${ng===3?"All three done. Nice work.":"$60 each, $150 more for all three"}</span></p><div>${G.pick.map(i=>{const g=GOALS[i],ok=G.done.includes(i),n=ok?g[1]:Math.min(g[1],G.n[g[0]]||0);return`<div class="goal ${ok?"ok":""}"><i style="--p:${100*n/g[1]}"><b>${ok?"\u2713":`${n}/${g[1]}`}</b></i><span>${g[2]}</span></div>`}).join("")}</div></section>
  <div class="pad"><button class="feat" data-a="fixit" data-job="${nx}"><i style="background-image:url(${hpic(FEAT[nx]||"wheeloff")})"></i><span><em>${RJ()&&!S.rj.done?"Pick up where you left off":starsOf(nx)?"Go for the next star":"Get your hands dirty"}</em><b>${REPAIR_JOBS[nx].name}</b>${starRow(starsOf(nx))}<u class="go">${RJ()&&!S.rj.done?"Keep going":"Do this job"}</u></span></button></div>
  <div class="duo"><button class="tile ${done||open?"":"hot"}" data-a="daily" ${done||open?"disabled":""}><b>Car of the day</b><span>${done?"Done. A new one comes tomorrow.":open?"Finish the car in your bay first.":"Double pay."}</span><span class="week" role="img" aria-label="Days played this week: ${days.filter(d=>S.hist.includes(d)).length}">${days.map(d=>`<i class="${S.hist.includes(d)?"y":""}"></i>`).join("")}</span></button>
  ${tiles(open)}<button class="tile ${wk||open||S.solved<3?"":"hot"}" data-a="project" ${wk||open||S.solved<3?"disabled":""}><b>Project car</b><span>${S.solved<3?"Prove 3 cars to unlock it.":wk?"Done. A new one comes Monday.":S.proj?`${S.proj.done.length} of 3 problems done.`:"One car, three problems, no hints. $700."}</span></button></div>
  <button class="row rowpad" data-a="report"><span><b>Send Claude a report</b><span>${(n=>n+(n===1?" new car":" new cars"))(rep().jobs.filter(j=>j.i>rep().sent).length)} logged. It shows what trips you up, so the game can get better.</span></span></button>
  <p class="credit">Practice cars. Photos: iFixit, CC BY-NC-SA 3.0. <button class="link" data-a="credits">Credits and sources</button></p>`)}
const FEAT={pads:"hub",wheel:"wheelin",rotation:"wheeloff",oil:"pour",battery:"bat",plugs:"plugout",airfilter:"airnew",throttle:"tube2",cabin:"arrow",highbeam:"hbon",tailbulb:"sock2",rotor:"padside"};
/* the job to put in front of them: unfinished first, then the easiest hands-on job with a star left to win */
const EASY=["wheel","battery","airfilter","oil","pads","highbeam","cabin","plugs","tailbulb","throttle","rotation","rotor"];
const nextFix=()=>RJ()&&!S.rj.done?S.rj.k:EASY.find(k=>!starsOf(k))||[...EASY].sort((a,b)=>starsOf(a)-starsOf(b))[0];
function book(){const tot=CARDS.length,got=CARDS.filter(c=>S.found[c.k]).length,gold=CARDS.filter(c=>TIER(S.found[c.k]||0)===3).length;
  shell("book",`<div class="head"><h1>${got} of ${tot} cards</h1><p>Prove a fault to win its card. Three times makes it silver, five makes it gold.${gold?` You have ${gold} gold.`:""}</p></div><div class="pad">${ALL.map(a=>{const C=CARDS.filter(c=>c.a===a);
  return`<div class="sec"><h2>${areaName(a)}</h2><span>${C.filter(c=>S.found[c.k]).length} of ${C.length}</span></div><button class="link" data-a="learn" data-area="${a}">How it works and where to start</button><div class="grid">${C.map(c=>{const n=S.found[c.k]||0;return`<button class="fc ${n?"t"+TIER(n):"no"}" data-card="${c.k}" ${n?"":"disabled"}><i class="art" ${art(c.k)}></i><span>${n?c.F.name:"Not found yet"}</span></button>`}).join("")}</div>`}).join("")}
  ${plates()}<a class="row" href="cases.html" style="color:inherit;text-decoration:none;margin-top:30px"><span><b>Reading cases</b><span>Five longer stories to work through.</span></span></a></div>`)}
function cardSheet(k){const c=CARDS.find(c=>c.k===k),n=S.found[k]||0;if(!c||!n)return;const T=TIER(n);sheet(`<div class="art" ${art(k)}></div><div class="in"><h2>${c.F.name}</h2><p>${c.F.tell}</p>${jobFor(k)?`<button class="big" data-a="fixit" data-job="${jobFor(k)}">Practice the repair</button>`:""}<p>${TNAME[T]} card. Proven ${n} ${n===1?"time":"times"}, best ${S.stars[k]||2} stars.${T<3?` ${(T===1?3:5)-n} more for ${T===1?"silver":"gold"}.`:""}</p><button class="big" data-a="close">Close</button></div>`)}
/* paint: [name, price, shop, deep, rule, line] */
const PAINT={blue:["Shop blue",0,"#24466b","#1a3553","#5f7fa3","#9db4cd"],green:["British green",500,"#1f4d3a","#143629","#5a8d77","#9cc4b2"],plum:["Deep plum",700,"#4d2b52","#371d3b","#8a6490","#c7abcb"],red:["Milano red",900,"#7a1f22","#571416","#b0686a","#dfb0b1"],gray:["Graphite",1200,"#3a4149","#272c32","#737d88","#b3bcc6"]};
function paint(){const p=PAINT[S.paint]||PAINT.blue,r=document.documentElement.style;["shop","deep","rule","line"].forEach((k,i)=>r.setProperty("--"+k,p[i+2]));const m=$("meta[name=theme-color]");m&&(m.content=p[3])}
function shop(){const G=goods(),b=(p,own,attr)=>`<button ${attr} ${own||p>S.cash?"disabled":""}>${own?"Owned":"$"+p.toLocaleString("en-US")}</button>`,it=g=>`<div class="buy">${g.t?`<img class="bpic" src="img/tools/${{light:"light",tester:"load",impact:"impact",scan:"scan"}[g.k]}.webp" alt="">`:""}<h3>${g.n}</h3><p>${g.w}</p>${b(g.p,g.own,`data-buy="${g.k}"`)}</div>`;
  shell("shop",`<div class="head"><h1>Shop</h1></div><div class="pad"><div class="sec" style="margin-top:0"><h2>Tools</h2></div>${G.filter(g=>g.t).map(it).join("")}<div class="sec"><h2>Your garage</h2></div>${G.filter(g=>!g.t).map(it).join("")}
  <div class="buy"><h3>Streak saver</h3><p>One bad call won't end your run. You have ${S.savers}.</p>${b(150,S.savers>=3,'data-buy="saver"').replace("Owned","Full")}</div>
  <div class="sec"><h2>Paint</h2></div><div class="paint">${Object.entries(PAINT).map(([k,p])=>{const own=!p[1]||S.up["paint-"+k];return`<button data-paint="${k}" aria-pressed="${S.paint===k}" ${!own&&p[1]>S.cash?"disabled":""} style="background:${p[2]}">${p[0]}<br>${own?S.paint===k?"On":"Use":"$"+p[1]}</button>`}).join("")}</div></div>`)}
function buy(k){const g=k==="saver"?{p:150,own:S.savers>=3}:goods().find(x=>x.k===k);if(!g||g.own||g.p>S.cash)return;S.cash-=g.p;if(k==="saver")S.savers++;else if(g.t)S.tools[k]=1;else S.up[k]=1;save();const y=scrollY;shop();scrollTo(0,y);tone([660,880,1320],.07,.13);buzz([30,40,30])}
function missions(){const due=m=>{const d=S.mis[m.id];return!d||gap(d.paid,dayKey())>=25};
  shell("missions",`<div class="head"><h1>My Accord</h1><p>Real checks on your real car. Each pays $75 and ${"60"} experience, and pays again after 25 days. Results stay on this phone until you copy them.</p></div><div class="pad"><button class="row fixrow" data-a="mycar"><span><b>What\'s next on my car</b><span>Your miles, what\'s due, and practice for each job.</span></span></button>${MISSIONS.map(m=>{const d=S.mis[m.id];return`<button class="opt ${due(m)?"":"done"}" data-mis="${m.id}"><span>${m.name}</span><span>${d&&!due(m)?esc(d.a):due(m)&&d?"Due again":m.min+" min"}</span></button>`}).join("")}${Object.keys(S.mis).length?`<button class="big line gap" data-a="copy">Copy my results for Claude</button><p class="small gap" id="copied" aria-live="polite">Paste them into a repair chat so they go in your car's log.</p>`:""}</div>`)}
/* ---- settings, install, moving progress ---- */
let deferred=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e});
const standalone=()=>matchMedia("(display-mode:standalone)").matches||navigator.standalone===true;
function settings(){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent);
  shell("",`<div class="head"><h1>Settings</h1></div><div class="pad set"><button class="big line" data-a="mute">${S.mute?"Sound off":"Sound on"}</button>
  ${standalone()?"":`<div class="sec"><h2>Play full screen</h2></div><p>${deferred?"Put the game on your home screen, and it opens like any other app.":ios?"In Safari, tap the Share button, then Add to Home Screen. The app starts fresh, so copy your progress below first and load it there.":"Open your browser's menu and choose Add to Home screen or Install app."}</p>${deferred?`<button class="big gap" data-a="install">Add to home screen</button>`:""}`}
  <div class="sec"><h2>Report</h2></div><button class="big line" data-a="report">Send Claude a report</button>
  <div class="sec"><h2>Move your progress</h2></div><p>Copy this code, then paste it into the game somewhere else.</p><button class="big line gap" data-a="export">Copy my progress</button>
  <textarea id="imp" aria-label="Progress code" placeholder="Paste a progress code here"></textarea><button class="big line gap" data-a="import">Load this progress</button><p id="impmsg" class="gap" aria-live="polite"></p>
  <button class="link" data-a="credits">Credits and sources</button></div>`)}
const NUM=["cash","streak","best","solved","xp","seen","savers","days"],keysOf=(o,ok,max)=>Object.fromEntries(Object.entries(o&&typeof o==="object"?o:{}).filter(([k,v])=>ok(k)&&Number.isFinite(+v)).map(([k,v])=>[k,Math.max(0,Math.min(max,Math.round(+v)))]));
const pack=()=>"FIF1."+btoa(JSON.stringify({...Object.fromEntries(NUM.map(k=>[k,S[k]])),found:S.found,stars:S.stars,tools:S.tools,up:S.up,paint:S.paint,hist:S.hist,played:S.played,day:S.day,wk:S.wk,wr:S.wr||{},wb:S.wb||{},ws:S.ws||{},sr:S.sr,sk:S.sk,bt:S.bt,nz:S.nz,wkb:S.wkb,my:S.my}));
/* only known fields with checked values are taken from a pasted code */
function unpack(t){const m=/FIF1\.([A-Za-z0-9+/=]+)/.exec(t);if(!m)return false;let o;try{o=JSON.parse(atob(m[1]))}catch(e){return false}if(!o||typeof o!=="object")return false;
  const isCard=k=>CARDS.some(c=>c.k===k),dt=v=>/^\d{4}-\d\d-\d\d$/.test(v)?v:null;
  for(const k of NUM)S[k]=Number.isFinite(o[k])?Math.max(0,Math.min(1e7,Math.round(o[k]))):0;S.savers=Math.min(3,S.savers);
  S.found=keysOf(o.found,isCard,9999);S.stars=keysOf(o.stars,isCard,3);S.tools=keysOf(o.tools,k=>k in TOOLS,1);S.up=keysOf(o.up,k=>["coffee","sign","bay"].includes(k)||(k.startsWith("paint-")&&k.slice(6)in PAINT),1);
  S.paint=o.paint in PAINT?o.paint:"blue";S.hist=(Array.isArray(o.hist)?o.hist:[]).map(dt).filter(Boolean).slice(-14);S.played=dt(o.played);S.day=dt(o.day);S.wk=dt(o.wk);S.wr=keysOf(o.wr,k=>Object.hasOwn(REPAIR_JOBS,k),9999);S.wb=keysOf(o.wb,k=>Object.hasOwn(REPAIR_JOBS,k),1);S.ws=keysOf(o.ws,k=>Object.hasOwn(REPAIR_JOBS,k),3);S.wd={};loadPlay(o,dt);S.rj=null;S.job=null;S.proj=null;S.lot=[];S.redo=[];save();paint();return true}
function copyText(t,note){const old=()=>{const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();const k=document.execCommand("copy");a.remove();note(k)};return navigator.clipboard&&isSecureContext?navigator.clipboard.writeText(t).then(()=>note(true),old):old()}
function credits(){shell("",`<div class="head"><h1>Credits and sources</h1></div><div class="pad"><p>Practice cars, with typical readings and made-up prices and quotes. A real car can have two faults at once. Limits like rotor wobble, idle speed and lug nut torque come from Honda's owner's manual or Chilton. Each repair shows its own source at the end. The warnings about wrong moves are common shop sense. The charging limit is Chilton's for a close cousin, the Acura TSX, and the 50 milliamp limit is a mechanic's rule of thumb. Headlight wiring is simplified, so don't use it as a wiring guide.</p><p class="gap">Photos of real 2003 to 2007 Accords from iFixit, by <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Battery+Replacement/50436">Johnny Hernandez</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Front+Brake+Pads+Replacement/10884">Shaun MacDonald</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Headlight+Bulb+Replacement/145962">Brooklyn Jarvis</a>, <a href="https://www.ifixit.com/Guide/2005+Honda+Accord+Headlight+Replacement/146013">Diego Avila</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Highbeam+Headlight+Replacement/198659">Seth Sarmiento</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Third+Brake+Light+Replacement/219902">Shoshana Greenspan</a>, <a href="https://www.ifixit.com/Guide/2005+Honda+Accord+Engine+Air+Filter+Replacement/25177">Matt Ondriezek</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Tail+Light+Replacement/140831">Darien Howard</a>, <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</a>, cropped, with markers removed, plates blurred and light effects added. The close-ups in the hands-on repairs are also from iFixit, by Shaun MacDonald (<a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Oil+and+Oil+Filter+Change/10885">oil</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Spark+Plugs+Replacement/10944">spark plug</a>, <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Engine+Air+Filter+Replacement/10941">air filter</a> and <a href="https://www.ifixit.com/Guide/2003+2004+2005+2006+2007+Honda+Accord+Cabin+Air+Filter+Replacement/10882">cabin filter</a> guides), Johnny Hernandez, Seth Sarmiento and Darien Howard. The dirt, foam and moving parts over them are effects. The tools are computer renderings, except the blue glove, which is from a photo.</p><p class="gap">Sounds are made by your phone, not recorded from real cars, so go by when a noise happens and not exactly how it sounds. Progress is saved on this device only.</p></div>`)}
/* ---- project car: three problems on one car, once a week ---- */
function project(){if(S.wk===weekKey()||S.solved<3)return;if(!S.proj){const pool=Object.keys(AREAS),left=[];while(left.length<3)left.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);S.proj={left,done:[],look:newCar(Math.random,"idle",LOOKS,false).look}}
  const n=S.proj.done.length,j=newCar(Math.random,S.proj.left[n],LOOKS,false);j.look=S.proj.look;j.proj=n+1;j.line=(n?"Same car, next problem: ":"Problem one of three: ")+"\u201c"+j.says+"\u201d";S.job=j;save();begin()}
/* ---- walk-through: light up the next thing to tap ---- */
function coach(){const j=J();$$(".coach").forEach(e=>e.classList.remove("coach"));const o=$("#coachline");if(o)o.remove();if(!j||!j.walk||j.stage!=="find")return;let s="[data-a=call]",t="That's your proof. Tap \u201cI know what's wrong\u201d.";
  if(!gen(j)){s=startNext();if(s!=="[data-a=call]")t=hint()}
  else{const h=provenIn(j.area,j.fault,j.log)?null:nextHint(j.area,j.st,j.log);if(h){t=h[1];s=null;
    const skip=d=>d==="a:on"&&(j.area==="charge"?j.st.run:j.st.on)||d==="a:off"&&!j.st.run||d==="a:rest"&&!j.st.hot||d==="a:wash"&&j.st.clean||d==="a:turn"&&j.area==="brake"&&j.st.turned,swap=h[2].includes("s:NEXT"),pend=swap&&j.st.pend.length;
    for(const d of h[2]){if(skip(d)||pend&&d!=="a:run")continue;let[a,v]=d.split(":");if(v==="BAD"){if(swap&&j.st.pick)continue;v="c"+j.st.cyl}if(v==="NEXT")v="c"+(j.st.pick%4+1);
      if(a==="t"&&j.tool!==v){s=`[data-tool=${v}]`;break}if(a==="g"&&j.scene!==v){s=`.places [data-go=${v}]`;break}if(a==="s"){s=`[data-spot=${v}]`;break}if(a==="a"){s=`[data-act=${v}]`;break}}}}
  const y=$("#say");if(y)y.insertAdjacentHTML("beforeend",`<span id="coachline">${t}</span>`); /* text first: it moves the buttons */
  const e=s&&$(s);if(e){e.classList.add("coach");if(!e.closest(".dock"))requestAnimationFrame(()=>{const q=e.getBoundingClientRect(),d=$(".dock"),lo=(d?d.getBoundingClientRect().top:innerHeight)-14,hi=($(".top")||{offsetHeight:0}).offsetHeight+14;if(q.bottom>lo)scrollBy(0,q.bottom-lo);else if(q.top<hi)scrollBy(0,q.top-hi)})}}
/* a new area opens with its guide; the very first car is walked through */
function begin(){const j=J(),a=j.area||"start";lastTap=Date.now();away=0;if(!S.solved&&!S.seen){j.walk=j.walked=j.first=true;S.seenGuide={...S.seenGuide,[a]:1};return job()}job();if(!(S.seenGuide||{})[a])guideSheet(a,true)}
function takeCar(i){S.job=S.lot.splice(i,1)[0];lastCrank=null;if(S.job.mod){S.job.line+=" "+MODS[S.job.mod].what(S.job)}save();tone([300,420],.06,.1);begin()}
paint();
if("serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
/* make room for the host's badge while it is on the page */
{let last=-1;const fit=()=>{const f=document.getElementById("nl-badge-frame"),h=f?Math.max(0,Math.min(56,f.offsetHeight-8)):0;if(h!==last){last=h;document.documentElement.style.setProperty("--badge",h+"px")}};
new MutationObserver(fit).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});addEventListener("resize",fit);fit()}
