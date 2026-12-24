/* ==================== doing the repair: pick the right move, three choices a step ====================
   S.rj = the one in progress. S.wr = times finished, S.wb = done with no mistakes, S.wd = last day paid. */
const RJ=()=>S.rj&&REPAIR_JOBS[S.rj.k]?S.rj:null,PERFECT=60;
const shuffle3=()=>{const a=[0,1,2];for(let i=2;i>0;i--){const k=Math.floor(Math.random()*(i+1));[a[i],a[k]]=[a[k],a[i]]}return a};
const jobPay=k=>REPAIR_JOBS[k].steps.length*10+PERFECT+(KIT[k]?TRAYPAY:0)+(torqueFor(k)?TQPAY:0),paidToday=k=>(S.wd||{})[k]===dayKey();
function startFix(k){if(!REPAIR_JOBS[k])return;if(!RJ()||S.rj.k!==k||S.rj.done)S.rj={k,i:0,b:0,o:shuffle3(),bad:[],ok:false,miss:[],guide:!!HANDS[k]&&!(S.wr||{})[k],help:0};save();repair()}
/* one screen per move: use your hands (rig.js), pull the torque wrench (play.js), or pick the right move */
function repair(){const r=RJ();stopRig();if(!r){H=null;return fixList()}if(r.done)return fixDone(false);if(hasTray(r))return tray();
  if(r.trqAt)return S.tq&&S.tq.from==="fix"?torque():startTorque(torqueFor(r.k),"fix");const b=beatOf(r);
  if(b.t==="torque"&&!r.ok)return S.tq&&S.tq.from==="fix"?torque():startTorque(torqueFor(r.k),"fix");
  b.t==="ask"?askScreen(r,b):handScreen(r,b)}
const jobArt=k=>art(REPAIR_JOBS[k].for[0]||{rotation:"wheel:lugs",atf:"oil:bolt",brakefluid:"brake:pin"}[k]);
function askScreen(r,b){H=null;const R=REPAIR_JOBS[r.k],s=R.steps[r.i],n=R.steps.length;
  app.innerHTML=`${jobTop(r)}<div class="askph" ${b.img?`style="background-image:url(${hpic(b.img)})"`:jobArt(r.k)}><h1>${R.name}</h1></div>${r.boss&&S.boss?strikes(Math.min(1,S.boss.x+Math.floor(r.miss.length/2))):""}
  <div class="pad picks"><h2 id="ask" tabindex="-1">${r.ok?"That's it.":r.bad.length?"Not that one. Try again.":r.i?"What's next?":"What do you do first?"}</h2>
  ${r.o.map(x=>{const right=x===0,seen=right?r.ok:r.bad.includes(x);return`<button class="pick ${seen?right?"y":"n":""}" data-a="rpick" data-i="${x}" ${seen||r.ok?"disabled":""}><b>${s[x*2]}</b>${seen?`<span>${s[x*2+1]}</span>`:""}</button>`}).join("")}</div>
  ${r.i&&!r.ok?`<details class="notes"><summary>Done so far</summary><ol>${R.steps.slice(0,r.i).map(q=>`<li>${q[0]}</li>`).join("")}</ol></details>`:""}
  ${r.ok?`<div class="dock"><button class="big" data-a="rnext">${b!==beatsOf(r.k)[r.b]||moreHere(r)?"Now do it":r.i+1<n?"Next step":"Finish the job"}</button></div>`:""}`}
/* is there another move left in this step? */
const moreHere=r=>{const x=beatsOf(r.k)[r.b+1];return!!x&&x.s===r.i};
function rpick(x){const r=RJ();if(!r||r.ok||r.done||r.bad.includes(x)||![0,1,2].includes(x))return;
  if(x===0){r.ok=true;tone([523,784],.07,.12);buzz(20)}else{r.bad.push(x);r.miss.push([r.i,x]);tone([200,150],.12,.12);buzz([50,40,50]);if(r.boss&&S.boss&&S.boss.x+Math.floor(r.miss.length/2)>=2)return bossLost()}
  save();const y=scrollY;repair();scrollTo(0,y);
  const e=x?$(`[data-i="${x}"]`):$(".pick.y"),q=e.getBoundingClientRect(),d=$(".dock"),lo=(d?d.getBoundingClientRect().top:innerHeight)-14;
  if(q.bottom>lo)scrollBy(0,q.bottom-lo);$("#ask").focus({preventScroll:true})}
function rnext(){const r=RJ();if(!r||!r.ok||r.done)return;const R=REPAIR_JOBS[r.k];beatOf(r);
  if(moreHere(r)){r.b++;r.ok=false;r.bad=[];r.o=shuffle3();save();return repair()}
  if(r.i+1<R.steps.length){r.i++;r.b=beatsOf(r.k).findIndex(b=>b.s===r.i);r.o=shuffle3();r.bad=[];r.ok=false;save();repair();return scrollTo(0,0)}
  if(torqueFor(r.k)&&!r.trq){r.trqAt=true;return startTorque(torqueFor(r.k),"fix")}
  fixEnd()}
function fixEnd(){const r=RJ();if(!r||r.done)return;const R=REPAIR_JOBS[r.k],T=r.tray,tok=!!T&&T.done&&!T.miss.length&&!T.extra.length,qok=!!r.trq&&r.trq.ok,clean=(!T||tok)&&(!r.trq||qok);
  const wrong=new Set(r.miss.map(m=>m[0])).size,right=R.steps.length-wrong,free=paidToday(r.k),pay=free?0:right*10+(wrong?0:PERFECT)+(tok?TRAYPAY:0)+(qok?TQPAY:0);
  for(const k of["wr","wb","wd"])S[k]=S[k]||{};
  const st=!wrong&&clean?HANDS[r.k]&&(r.guide||r.help)?2:3:1,solo=HANDS[r.k]&&st===3&&starsOf(r.k)<3;r.st=st;r.solo=solo?STARPAY:0;S.cash+=r.solo;S.ws[r.k]=Math.max(starsOf(r.k),st);
  S.wr[r.k]=(S.wr[r.k]||0)+1;if(!wrong&&clean)S.wb[r.k]=1;srMark("fix:"+r.k,!wrong&&clean);if(!free)S.wd[r.k]=dayKey();
  const l0=level();S.cash+=pay;S.xp+=free?0:15+(wrong?0:15);const l1=level(),up=l1.n>l0.n?l1.n:0;if(up)S.cash+=50*up;
  r.done=true;r.trqAt=false;r.clean=!wrong&&clean;if(r.boss&&S.boss){bossEnd(true);r.won=true}r.pay=pay;r.free=free;r.up=up;
  const L=rep();L.fixes=(L.fixes||[]).concat({d:dayKey(),k:r.k,n:R.steps.length,miss:r.miss,tray:T?{miss:T.miss,extra:T.extra}:null,trq:r.trq||null}).slice(-40);
  touchDay();if(r.clean)bump("wrench");save();fixDone(true)}
function fixDone(fresh){const r=RJ(),R=REPAIR_JOBS[r.k],bad=[...new Set(r.miss.map(m=>m[0]))],n=R.steps.length,open=S.job&&S.job.stage!=="done";
  app.innerHTML=`<div class="pay"><div class="stamp ${r.won||r.clean?"ok":""}">${r.won?"Boss beaten":bad.length?`${n-bad.length} of ${n}`:r.clean?"Clean work":"Nearly clean"}</div><h1>${R.name}</h1>${r.won?`<p><b>$${BOSSPAY.toLocaleString("en-US")} boss prize.</b> Its plate is on your Cards page.</p>`:""}
  <div class="stars" role="img" aria-label="${r.st||1} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=(r.st||1)?"y":""}" style="--i:${i}"><path d="${STARP}"/></svg>`).join("")}</div>
  ${r.free?"":`<div class="earn" id="earn">$${r.pay}</div>`}${r.solo?`<p><b>All on your own. +$${r.solo}</b></p>`:""}<p class="small">${r.free?"Practice run. Each repair pays once a day.":bad.length?`Get every step right first time for $${PERFECT} more.`:r.clean?HANDS[r.k]&&r.st===2?`No mistakes. Do it again without help for the third star${starsOf(r.k)<3?` and $${STARPAY}`:""}.`:"Every step right the first time.":"Every step right. Next time get the tools and the torque right too."}</p>${r.up?`<p><b>Level ${r.up}.</b> Here's $${50*r.up} more.</p>`:""}</div>
  <div class="pad gap">${sideNotes(r)}${bad.length?`<article class="paper sheet"><h2>Remember these</h2><ul>${bad.map(i=>`<li><b>${R.steps[i][0]}.</b> ${R.steps[i][1]}</li>`).join("")}</ul></article>`:""}
  <article class="paper sheet gap"><h2>On your Accord</h2><p>${R.own}</p><section><h2>The whole job</h2><p>${R.time}. You'll need: ${R.tools}.</p><ol>${R.steps.map(s=>`<li>${s[0]}</li>`).join("")}</ol></section><p class="small gap">Source: ${R.src}. This is practice, not the full instructions. Before you do it for real, ask Claude for the full steps for your car.</p></article></div>
  <div class="dock"><button class="big line" data-a="fixagain" data-job="${r.k}">Again</button><button class="big" data-a="${open?"home":"quick"}">${open?"Garage":"Next car"}</button></div>`;scrollTo(0,0);
  if(fresh){if(!r.free)countUp($("#earn"),r.pay);if(!bad.length){sparks(90);tone([523,659,784],.12,.16)}else tone([392,440],.12,.1)}}
const sideNotes=r=>{const T=r.tray,q=r.trq,L=[];if(T&&T.miss&&T.miss.length)L.push(`You forgot: ${T.miss.map(x=>TRAY[x][0].toLowerCase()).join(", ")}.`);if(T&&T.extra&&T.extra.length)L.push(`Leave behind: ${T.extra.map(x=>TRAY[x][0].toLowerCase()).join(", ")}.`);if(q&&!q.ok)L.push(q.over?"You pulled past the click. The click means stop.":q.skip?"Cross over between lug nuts.":"Learn the torque number before you pull.");return L.length?`<article class="paper sheet"><h2>Tools</h2><ul>${L.map(x=>`<li>${x}</li>`).join("")}</ul></article><div class="gap"></div>`:""};
function bossLost(){const b=BOSS[S.boss.i];bossEnd(false);S.rj=null;S.tq=null;save();app.innerHTML=`<div class="pay"><div class="stamp">Towed</div><h1>${b.n}</h1><p>That's two strikes. A new boss car comes Monday.</p></div><div class="dock"><button class="big" data-a="home">Lot</button></div>`;tone([220,175],.18,.12);scrollTo(0,0)}
/* the list: unfinished first, then ones with mistakes, then never tried, clean ones last */
const fixRank=k=>S.rj&&S.rj.k===k&&!S.rj.done?0:!(S.wr||{})[k]?2:(S.wb||{})[k]?3:1;
/* the Repairs tab: hands-on jobs first, with their stars; the rest are pick-the-move jobs */
const jobCard=(k,big)=>{const R=REPAIR_JOBS[k],q=fixRank(k),n=starsOf(k),im=FEAT[k];
  return`<button class="${big?"jc":"row"}" data-a="fixit" data-job="${k}"><i class="art ${big?"":"thumb"}" ${im?`style="background-image:url(${hpic(im)})"`:jobArt(k)}></i><span><b>${R.name}</b>${big?starRow(n):""}<span>${q===0?"Pick up where you left off":q===1?n===1&&big?"Do it clean for two stars":"Not clean yet, try it again":q===3?big&&n<3?"Now do it without help":"No mistakes":`Up to $${jobPay(k)}`}${q!==2&&paidToday(k)?". Paid today":""}</span></span></button>`};
function fixList(){const L=Object.keys(REPAIR_JOBS).sort((a,b)=>fixRank(a)-fixRank(b)),hands=[...EASY].sort((a,b)=>(fixRank(b)===0)-(fixRank(a)===0)),rest=L.filter(k=>!HANDS[k]),c=hands.reduce((n,k)=>n+starsOf(k),0);
  shell("fix",`<div class="head"><h1>Repairs</h1><p>Pick up the tools and do the job yourself.</p></div>
  <div class="pad"><div class="sec first"><h2>Hands-on</h2><span>${c} of ${hands.length*3} stars</span></div><div class="jcs">${hands.map(k=>jobCard(k,1)).join("")}</div>
  <div class="sec"><h2>Train a skill</h2></div>${skills()}
  <div class="sec"><h2>Pick the right move</h2><span>${rest.filter(k=>(S.wb||{})[k]).length} of ${rest.length} clean</span></div>${rest.map(k=>jobCard(k)).join("")}</div>`)}
const skills=()=>`<div class="sks">${[["torques","tools/torque.webp","Torque wrench","Stop at the click"],["noise","car-silver.jpg","What's that noise?","Drive it and listen"],["skill","coils.jpg",S.sk?"Your skill map":S.skq?"Finish the skill check":"Skill check",S.sk?"Strong spots and weak ones":"Three minutes"]].map(x=>`<button class="sk" data-a="${x[0]}"><i style="background-image:url(img/${x[1]})" ${x[1].startsWith("tools")?'class="t"':""}></i><b>${x[2]}</b><span>${x[3]}</span></button>`).join("")}</div>`;
