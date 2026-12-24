/* ==================== the hands-on engine: draws one move from HANDS and feels your finger ====================
   S.rj.b = which move, S.rj.guide = first time on this job (it shows you how), S.rj.help = times you tapped "Show me".
   S.ws[job] = best stars: 1 finished, 2 no mistakes, 3 no mistakes and no help. */
if(S.ws===undefined)S.ws={};
const TI={wrench:"ratchet",bgrease:"grease",bcleaner:"brakeclean",air:"airpump",rags:"rag",tbclean:"cleaner",oilk:"oil",belttool:"breaker",newbelt:"belt",atfl:"atf",atfany:"atf",bigfuse:"fuses",straight:"water",carb:"gas",gloves:"hand"};
const TN={hand:"Hands",blow:"Air blower",wrench:"Ratchet",stands:"Jack stands",jack:"Jack",clamp:"C-clamp",plugsock:"Plug socket",gapg:"Gap gauge",oilk:"Oil",tbclean:"Cleaner",rags:"Rag",cloth:"Cloth",soda:"Baking soda",gloves:"Gloves",bgrease:"Grease",wire:"Wire",bulb:"Old bulb",filterw:"Filter wrench",driver:"Screwdriver",lug:"Lug wrench",torque:"Torque wrench"};
const tpic=k=>`img/tools/${TI[k]||k}.webp`,tname=k=>TN[k]||TRAY[k][0];
/* tools that turn: [picture, where the turning end is (% of its width), how wide it is drawn (% of the photo)] */
const VIS={wrench:["ratchet",12.9,62],lug:["lug",9.4,66],torque:["torque",9,76],driver:["drivertop",50,20],filterw:["filterw",23.4,58],plugsock:["plugsock",14.4,60]};
const EXTRA={plugs:["blow"]},STARPAY=40;
const beatsOf=k=>HANDS[k]||REPAIR_JOBS[k].steps.map((_,i)=>({t:"ask",s:i}));
const beatOf=r=>{const L=beatsOf(r.k);if(!L[r.b]||L[r.b].s!==r.i)r.b=L.findIndex(b=>b.s===r.i);return L[r.b]};
const hpic=n=>`img/hands/${n}.webp`,showing=r=>!!r.guide||!!(H&&H.show);
const segs=r=>`<div class="steps" aria-hidden="true">${REPAIR_JOBS[r.k].steps.map((_,i)=>`<i class="${i<r.i||i===r.i&&r.ok?r.miss.some(m=>m[0]===i)?"m":"y":i===r.i?"now":""}"></i>`).join("")}</div>`;
const runPay=r=>{const n=r.i+(r.ok?1:0),w=new Set(r.miss.map(m=>m[0]).filter(i=>i<n)).size;return paidToday(r.k)?0:(n-w)*10};
const jobTop=r=>`<div class="top"><button data-a="home">Garage</button><b>Step ${r.i+1} of ${REPAIR_JOBS[r.k].steps.length}</b><span class="coin" id="run">${paidToday(r.k)?"Practice":"$"+runPay(r)}</span></div>${segs(r)}`;
let H=null;
function beltFor(r,b){const need=[...(KIT[r.k]?KIT[r.k][0]:[]),...(EXTRA[r.k]||[])],must=[b.tool,...Object.keys(b.bad||{})].filter(x=>x!=="hand"),rest=need.filter(x=>!must.includes(x)&&x!=="gloves"),o=r.b%Math.max(1,rest.length),pick=[...new Set([...must,...rest.slice(o),...rest.slice(0,o)])].slice(0,4);return["hand",...need.filter(x=>pick.includes(x))]}
function handScreen(r,b){
  const belt=b.t==="wait"?[]:beltFor(r,b),keep=belt.length===1?"hand":H&&belt.includes(H.tool)?H.tool:null,a=b.a||1.25,pts=b.pts||(b.at?[b.at]:[]);stopRig();
  H={r,b,a,pts,tool:keep,on:null,done:[],p:0,back:0,slips:0,show:false,busy:!!r.ok,qt:0};
  app.innerHTML=`<div class="hz ${r.guide&&!r.ok?"guide":""}" id="hz">${jobTop(r)}${r.boss&&S.boss?strikes(Math.min(1,S.boss.x+Math.floor(r.miss.length/2))):""}
   <div class="todo"><div><h1 id="ask" tabindex="-1">${b.g||""}</h1><p id="say" aria-live="polite">${r.guide?b.h||"":belt.length&&!keep?"Pick a tool, then use it on the photo.":""}</p></div>${r.guide||r.boss||!b.h?"":`<button class="ask1" data-a="showme">Show me</button>`}</div>
   <div class="stg" id="stg"><i class="blur" style="background-image:url(${hpic(b.img)})"></i><div class="ph" id="ph"><img id="pa" src="${hpic(b.img)}" alt="${esc(b.g||"")}" draggable="false">${b.to?`<img id="pb" src="${hpic(b.to)}" alt="" draggable="false" style="opacity:${r.ok?1:0}">`:""}
    ${b.pic?`<img class="prop" src="img/tools/${b.pic}.webp" alt="" style="left:${b.at[0]}%;top:${b.at[1]}%">`:""}${b.t==="rub"?`<canvas id="dirt"></canvas>`:""}
    ${pts.map((p,i)=>`${b.t==="turn"?`<i class="cut" data-c="${i}"></i>`:""}<button class="tg" data-g="${i}" aria-label="${esc(b.g||"")}${pts.length>1?`, ${i+1} of ${pts.length}`:""}" style="left:${p[0]}%;top:${p[1]}%;width:${p[2]?p[2]*2:15}%"><i class="ringp"></i>${b.t==="turn"?`<svg class="arc ${b.dir<0?"l":""}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6A44 44 0 0 1 94 50"/><path class="tip" d="M82 42l12 14 11-15"/></svg>`:b.way?`<svg class="pullw" viewBox="0 0 100 100" aria-hidden="true" style="transform:rotate(${Math.atan2(b.way[1],b.way[0])*57.3}deg)"><path d="M10 50H86M62 26l26 24-26 24"/></svg>`:""}</button>`).join("")}
    <img id="tl" alt="" draggable="false" hidden>${b.t==="pour"?`<output class="qt" id="qt">0.0<small>quarts</small></output>`:""}<div id="fxl"></div></div></div>
   ${b.t==="wait"?`<div class="belt one"><button class="big" data-a="waitgo">${b.go}</button></div>`:`<div class="belt" role="group" aria-label="Your tools">${belt.map(k=>`<button data-a="hold" data-k="${k}" aria-pressed="${k===keep}" class="${k===b.tool?"want":""}"><img src="${tpic(k)}" alt="" draggable="false"><span>${tname(k)}</span></button>`).join("")}</div>`}
   ${r.ok?wonCard(r):""}</div>`;
  fitPh();scrollTo(0,0);if(b.t==="rub"&&!r.ok)dirty();bindPh();if(!r.ok)$("#ask").focus({preventScroll:true})}
const wonCard=r=>{const s=REPAIR_JOBS[r.k].steps[r.i],miss=r.miss.some(m=>m[0]===r.i),last=r.i+1>=REPAIR_JOBS[r.k].steps.length;return`<div class="won"><p class="wtag ${miss?"":"ok"}">${miss?"Got there":paidToday(r.k)?"Step done":"Step done, +$10"}</p><h2>${s[0]}</h2><p>${s[1]}</p><button class="big" data-a="rnext">${last?"Finish the job":"Next step"}</button></div>`};
function fitPh(){const g=$("#stg"),h=$("#ph");if(!g||!h||!H)return;const W=Math.floor(Math.min(g.clientWidth,g.clientHeight/H.a)),T=Math.round(W*H.a);h.style.width=W+"px";h.style.height=T+"px";H.W=W;H.T=T;
  $$(".cut").forEach((e,i)=>{const p=H.pts[i],d=(p[2]||7)*W/50*(H.b.deg===90?.84:.62);e.style.cssText=`left:${p[0]}%;top:${p[1]}%;width:${d}px;height:${d}px;background-image:url(${hpic(H.b.img)});background-size:${W}px ${T}px;background-position:${d/2-p[0]*W/100}px ${d/2-p[1]*T/100}px`});
  if(H.b.t==="rub"&&!H.r.ok&&H.cells)dirty()}
addEventListener("resize",()=>H&&$("#ph")&&fitPh());
const hsay=(t,bad)=>{const s=$("#say");if(!s)return;s.textContent=t;s.classList.toggle("no",!!bad);s.classList.remove("in");void s.offsetWidth;s.classList.add("in")};
const clunk=(f=1500,g=.16,d=.018)=>{if(snd())thud(ac.currentTime,f,g,d)};
const dist=(p,q)=>Math.hypot(p.x-q[0]*H.W/100,p.y-q[1]*H.T/100);
const near=(p,L,add=0)=>{let k=-1,m=1e9;L.forEach((q,i)=>{const r=Math.max(24,(q[2]||7.5)*H.W/100+add),d=dist(p,q);if(d<r&&d<m){m=d;k=i}});return k};
function slip(t){H.slips++;hsay(t,true);buzz([30,30,30]);tone([200,160],.08,.08);const z=$("#ph");z.classList.remove("shk");void z.offsetWidth;z.classList.add("shk");if(H.slips>=4&&!showing(H.r))showMe(true)}
function showMe(auto){if(!H||H.busy)return;H.show=true;if(fits(H.tool))$("#hz").classList.add("armed");H.r.help=(H.r.help||0)+1;save();$("#hz").classList.add("guide");const b=$(".ask1");if(b)b.remove();if(!auto)hsay(H.b.h);else $("#say").textContent+=" "+H.b.h}
/* a wrong move that is one of the step's wrong choices: say what it would have cost, count it once, and let them carry on */
function wrongMove(c){const r=H.r,s=REPAIR_JOBS[r.k].steps[r.i];stopRig();if(!r.miss.some(m=>m[0]===r.i&&m[1]===c))r.miss.push([r.i,c]);tone([200,150],.12,.14);buzz([60,40,60]);
  if(r.boss&&S.boss&&S.boss.x+Math.floor(r.miss.length/2)>=2)return bossLost();save();letGo();H.busy=true;
  $("#hz").insertAdjacentHTML("beforeend",`<div class="won oops" role="alertdialog" aria-labelledby="oh"><p class="wtag">Stop</p><h2 id="oh">${s[c*2]}?</h2><p>${s[c*2+1]}</p><button class="big" data-a="oopsok">Got it</button></div>`);$(".oops .big").focus({preventScroll:true})}
const fits=k=>k===H.b.tool||(H.b.also||[]).includes(k);
function holdTool(k){if(!H||H.busy)return;letGo();H.tool=k;$$(".belt button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));clunk(900,.12,.03);buzz(10);const c=H.b.bad&&H.b.bad[k];if(fits(k)&&showing(H.r))$("#hz").classList.add("armed");else $("#hz").classList.remove("armed")}
function letGo(){if(!H)return;H.on=null;H.drag=null;const t=$("#tl");if(t)t.hidden=true;$$(".tg.on").forEach(e=>e.classList.remove("on"))}
/* does this spot work with what's in your hand? returns the target number, or -1 after saying why not */
function tryAt(p){const b=H.b,bad=b.bad||{},left=H.pts.map((q,i)=>H.done.includes(i)?[-999,-999,0]:q);
  if(!H.tool){slip(showing(H.r)?b.h:"Pick a tool first.");return-1}
  if(!fits(H.tool)){const w=bad[H.tool];if(w){typeof w==="number"?wrongMove(w):slip(w);return-1}slip(H.tool==="hand"?"Your hands won't do it here. Pick a tool.":H.tool==="blow"?"That blows dirt out. Not what this needs.":`${TRAY[H.tool][1]} Not what this needs.`);return-1}
  const k=near(p,left,b.pts?6:14),w=near(p,b.x||[]);if(w>=0&&(k<0||dist(p,b.x[w])<dist(p,left[k]))){const v=b.x[w][3];typeof v==="number"?wrongMove(v):slip(v);return-1}
  if(k<0)slip(H.pts.some((q,i)=>H.done.includes(i)&&dist(p,q)<30)?"That one's done.":"Right tool, wrong spot.");return k}
function place(k,p){H.on=k;H.p=0;H.back=0;const q=H.pts[k],b=H.b,t=$("#tl"),v=b.v===""?null:VIS[b.tool];$(`.tg[data-g="${k}"]`).classList.add("on");H.c={x:q[0]*H.W/100,y:q[1]*H.T/100};
  if(b.t==="pump"&&!b.foot)$("#pa").style.transform="scale(1.1)";if(b.t==="turn"&&v){t.src=`img/tools/${v[0]}.webp`;t.style.cssText=`width:${v[2]}%;left:${q[0]-v[1]*v[2]/100}%;top:${q[1]}%;transform-origin:${v[1]}% 50%`;H.ang=Math.atan2(H.T*.56-H.c.y,H.W*.5-H.c.x);H.tool3=true;t.className="turning";aim()}
  else{const m=b.tool==="hand"||b.v==="";t.src=tpic(m?"hand":b.tool);t.className=m?"myhand":"held";t.style.cssText=m?"width:46%":`width:${VIS[b.tool]?46:26}%`;H.tool3=false;moveTl(b.t==="turn"?H.c:p)}
  t.hidden=false;clunk(1100,.2,.04);buzz(14)}
const aim=()=>{const t=$("#tl");if(t)t.style.transform=`translateY(-50%) rotate(${H.ang}rad)`};
const moveTl=p=>{const t=$("#tl");if(!t)return;t.style.left=p.x+"px";t.style.top=p.y+"px"};
const ringTo=(k,p)=>{const e=$(`.tg[data-g="${k}"] .ringp`);if(e)e.style.setProperty("--p",Math.min(1,p)*100)};
/* the part gives a little as you pull; the next photo comes in only when it lets go */
const tug=p=>{const w=H.b.way,n=Math.hypot(...w),q=Math.min(1,p)**1.4,e=$("#pa");if(e)e.style.transform=q?`translate(${w[0]/n*q*5}%,${w[1]/n*q*4}%) scale(${1+q*.09})`:""};
const fade=p=>{const e=$("#pb");if(e)e.style.opacity=Math.max(0,Math.min(1,p))};
function bindPh(){const h=$("#ph");if(!h)return;const at=e=>{const r=h.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};H.at=at;
  h.addEventListener("pointerdown",e=>{if(!H||H.busy||H.b.t==="wait")return;e.preventDefault();try{h.setPointerCapture(e.pointerId)}catch(x){}down(at(e))});
  h.addEventListener("pointermove",e=>{if(H&&H.drag)move(at(e),e)});
  for(const n of["pointerup","pointercancel"])h.addEventListener(n,()=>up());
  h.addEventListener("contextmenu",e=>e.preventDefault());h.addEventListener("dragstart",e=>e.preventDefault());
  /* keyboard and screen readers: each press of a target does part of the move */
  h.addEventListener("click",e=>{const g=e.target.closest(".tg");if(!g||e.detail||H.busy)return;const k=+g.dataset.g,q=H.pts[k];if(H.on!==k){const i=tryAt({x:q[0]*H.W/100,y:q[1]*H.T/100});if(i<0)return;place(i,{x:q[0]*H.W/100,y:q[1]*H.T/100});if(["tap"].includes(H.b.t))return spotDone(i)}H.p+=.34;ringTo(k,H.p);if(H.b.t==="pour"){H.qt=4.4;return pourEnd()}if(H.p>=1)spotDone(k)});
  $$(".belt [data-k]").forEach(b=>b.addEventListener("pointerdown",e=>{if(!H||H.busy)return;holdTool(b.dataset.k);const x0=e.clientX,y0=e.clientY;let g=null;
    const mv=m=>{if(!g&&Math.hypot(m.clientX-x0,m.clientY-y0)>12){g=document.createElement("img");g.src=tpic(b.dataset.k);g.className="ghost";document.body.append(g)}if(g){g.style.left=m.clientX+"px";g.style.top=m.clientY+"px"}};
    const en=m=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",en);removeEventListener("pointercancel",en);if(!g)return;g.remove();const r=h.getBoundingClientRect();if(H&&!H.busy&&m.type==="pointerup"&&m.clientX>r.left&&m.clientX<r.right&&m.clientY>r.top&&m.clientY<r.bottom){down(at(m));up()}};
    addEventListener("pointermove",mv);addEventListener("pointerup",en);addEventListener("pointercancel",en)}))}
function down(p){const b=H.b;let k=H.on;
  if(k===null||b.pts&&b.t==="turn"&&near(p,H.pts,6)>=0&&near(p,H.pts,6)!==k&&!H.p){if(k!==null)letGo();k=tryAt(p);if(k<0)return;place(k,p);if(b.t==="turn"&&showing(H.r))hsay(b.dir<0?"Now drag it around to the left.":"Now drag it around to the right.")}
  if(b.t==="tap")return spotDone(k);
  H.drag={s:p,l:p,t:performance.now(),a:null};
  if(b.t==="pump")pump();if(b.t==="hold"||b.t==="pour")flow();if(b.t==="rub")scrub(p);if(["drag","rub","wiggle","hold"].includes(b.t))moveTl(p)}
function move(p){const b=H.b,d=H.drag,k=H.on;if(k===null)return;
  if(b.t==="turn"){const c=H.c,R=Math.hypot(p.x-c.x,p.y-c.y);if(R<H.W*.06)return;const a=Math.atan2(p.y-c.y,p.x-c.x);if(d.a===null){d.a=a;d.t=performance.now();if(H.tool3){H.ang=a;aim()}return}
    let s=a-d.a;s=Math.atan2(Math.sin(s),Math.cos(s));if(Math.abs(s)<.002)return;const now=performance.now(),dt=Math.max(1,now-d.t),deg=Math.abs(s)*57.3,good=Math.sign(s)===b.dir;d.a=a;d.t=now;if(H.tool3){H.ang=a;aim()}
    H.tick=(H.tick||0)+deg;if(good){H.v=(H.v||0)*.8+deg/dt*.2;if(b.slow&&H.v>.5){if(!H.warn||now-H.warn>1500){H.warn=now;hsay("Slow down. The fluid needs time to move.",true);buzz(40)}return}
      H.p+=deg/b.deg;H.back=0;H.rot=(H.rot||0)+deg*b.dir;const cu=$(`.cut[data-c="${k}"]`);if(cu)cu.style.transform=`translate(-50%,-50%) rotate(${H.rot}deg)`;if(H.tick>26){H.tick=0;clunk(b.tool==="hand"?500:240,.1,.03);buzz(6)}
      ringTo(k,H.p);if(b.fade)fade(H.p);if(H.p>=1){H.rot=0;spotDone(k)}}
    else{H.back+=deg;if(H.tick>15){H.tick=0;clunk(2100,.09,.012)}if(H.back>200&&H.p<.12){H.back=0;hsay(b.dir<0?"That tightens it. Left loosens.":"That loosens it. Right tightens.",true)}}return}
  moveTl(p);
  if(b.t==="drag"){const w=b.way,n=Math.hypot(...w),dx=(p.x-d.s.x)/H.W,dy=(p.y-d.s.y)/H.W,al=(dx*w[0]+dy*w[1])/n,ac=Math.abs(dx*w[1]-dy*w[0])/n;if(b.level&&ac>.17&&al<.9)return wrongMove(b.level);H.p=Math.max(0,al/.42);ringTo(k,H.p);tug(H.p);if(H.p>=1)spotDone(k)}
  if(b.t==="rub")scrub(p);
  if(b.t==="wiggle"){const dx=p.x-(d.w===undefined?d.s.x:d.w);if(Math.abs(dx)>H.W*.07&&Math.sign(dx)!==d.sg){d.sg=Math.sign(dx);d.w=p.x;H.p+=.25;clunk(180,.14,.05);buzz(18);ringTo(k,H.p);if(H.p>=1)spotDone(k)}else if(Math.sign(dx)===d.sg)d.w=p.x}}
function up(){if(!H||!H.drag)return;const b=H.b;H.drag=null;if(H.raf){cancelAnimationFrame(H.raf);H.raf=0;$("#ph").classList.remove("flow")}if(H.busy)return;
  if(b.t==="drag"&&H.on!==null){hsay(H.p>.15?"Keep pulling, all the way.":showing(H.r)?b.h:"Hold on to it and drag.");H.p=0;ringTo(H.on,0);tug(0);letGo()}
  if(b.t==="pour"&&H.on!==null)pourEnd();if(b.t==="turn"&&H.on!==null&&!H.p)hsay("Keep your finger down and drag it in a circle.")}
function pump(){const b=H.b,h=$("#ph");H.p+=1/b.n;ringTo(H.on,H.p);h.classList.remove("press","pumpj");void h.offsetWidth;h.classList.add(b.foot?"press":"pumpj");buzz(16);
  if(b.foot){clunk(120+H.p*160,.3,.09);hsay(H.p<.4?"It drops right to the floor.":H.p<.8?"Getting higher.":"Firm.")}else{clunk(320,.2,.05);later2(()=>clunk(1700,.12,.02),90);$("#pa").style.transform=`translateY(${-H.p*5}%) scale(1.1)`}if(H.p>.99)spotDone(H.on)}
const later2=(f,ms)=>setTimeout(()=>H&&f(),ms);
function flow(){let t0=performance.now(),n=0;const b=H.b,k=H.on;$("#ph").classList.add("flow");const f=t=>{if(!H||!H.drag||H.busy)return;const dt=Math.min(60,t-t0);t0=t;
    if(b.t==="pour"){H.qt=Math.min(5.5,H.qt+dt*.00095);$("#qt").firstChild.data=H.qt.toFixed(1);if(++n%9===0)clunk(260+Math.random()*120,.05,.05)}else{H.p+=dt/1700;ringTo(k,H.p);if(b.down)$("#pa").style.transform=`translateY(${H.p*5}%) scale(1.1)`;if(++n%3===0){if(b.fx)motes(b.fx,H.pts[k]);if(snd())noise(.05,.1,5200)}if(H.p>=1)return spotDone(k)}
    H.raf=requestAnimationFrame(f)};H.raf=requestAnimationFrame(f)}
function pourEnd(){const q=H.qt;if(q>4.55){H.qt=4.4;$("#qt").firstChild.data="4.4";H.after=()=>spotDone(H.pts.length-1);return wrongMove(1)}if(q>=4.25)return spotDone(0);hsay(`${q.toFixed(1)} quarts in. Not enough yet.`);letGo()}
/* the grime: a layer over the photo that the brush or rag takes off */
function dirty(){const c=$("#dirt"),b=H.b,[x,y,r]=b.at,W=c.width=H.W,T=c.height=H.T,g=c.getContext("2d"),cx=x*W/100,cy=y*T/100,rx=r*W/100,ry=(b.ry||r)*W/100,R=seeded(b.dirt||"wet"),col={crust:["#dfe9e2","#9fc4b4","#f3f5ee","#7fa595"],carbon:["#120f0d","#2a211a","#0b0908","#3a2c20"]}[b.dirt];
  H.cells=[];H.el={cx,cy,rx,ry};
  if(b.wet){g.lineWidth=5;g.setLineDash([3,9]);g.strokeStyle="#ffffffb0";g.beginPath();g.ellipse(cx,cy,rx*.96,ry*.96,0,0,7);g.stroke();for(let i=0;i<24;i++){const a=i/24*6.283;H.cells.push([cx+Math.cos(a)*rx*.96,cy+Math.sin(a)*ry*.96,0])}return}
  for(let i=0;i<900;i++){const a=R()*6.283,k=b.dirt==="carbon"?.62+R()*.4:Math.sqrt(R());g.globalAlpha=.3+R()*.55;g.fillStyle=col[Math.floor(R()*4)];const s=1+R()*R()*rx*.16;g.beginPath();g.ellipse(cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k,s,s*(.5+R()*.5),R()*3,0,7);g.fill()}
  g.globalAlpha=1;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const u=Math.hypot(i,j)/4.2;if(u<=1&&(b.dirt!=="carbon"||u>.5))H.cells.push([cx+i*rx/4.2,cy+j*ry/4.2,0])}}
function scrub(p){const g=$("#dirt").getContext("2d"),l=H.drag.l,w=Math.max(26,H.el.rx*.62),wet=H.b.wet;g.save();g.setLineDash([]);g.lineCap="round";if(wet){g.strokeStyle="#8a5a10";g.globalAlpha=.22;g.lineWidth=11;g.beginPath();g.ellipse(H.el.cx,H.el.cy,H.el.rx*.96,H.el.ry*.96,0,0,7);g.clip("evenodd")}else{g.globalCompositeOperation="destination-out";g.lineWidth=w}g.beginPath();g.moveTo(l.x,l.y);g.lineTo(p.x+.1,p.y);g.stroke();g.restore();
  const m=Math.hypot(p.x-l.x,p.y-l.y);H.drag.l=p;let n=0;for(const c of H.cells){if(!c[2]){const t=Math.max(0,Math.min(1,m?((c[0]-l.x)*(p.x-l.x)+(c[1]-l.y)*(p.y-l.y))/(m*m):0));if(Math.hypot(l.x+t*(p.x-l.x)-c[0],l.y+t*(p.y-l.y)-c[1])<w*.62)c[2]=1}n+=c[2]}
  H.go=(H.go||0)+m;if(H.go>26){H.go=0;if(snd())noise(.07,H.b.tool==="brush"?.3:.14,H.b.tool==="brush"?3600:1500);buzz(6);if(!wet&&H.b.tool==="brush")motes("grit",H.b.at)}H.p=n/H.cells.length/.9;ringTo(H.on,H.p);if(H.p>=1)spotDone(H.on)}
function motes(kind,q){const L=$("#fxl");if(!L||still()||L.childElementCount>40)return;for(let i=0;i<(kind==="fizz"?26:kind==="spray"?22:3);i++){const e=document.createElement("i"),r=(q[2]||8)*(kind==="fizz"?.8:.5);e.className="mote "+kind;e.style.cssText=`left:${q[0]+(Math.random()-.5)*r*2}%;top:${q[1]+(Math.random()-.5)*r*1.4}%;--x:${(Math.random()-.5)*120}px;--y:${-30-Math.random()*90}px;animation-delay:${kind==="fizz"||kind==="spray"?Math.random()*.6:0}s`;L.append(e);setTimeout(()=>e.remove(),1500)}}
function spotDone(k){const b=H.b;if(H.busy||H.done.includes(k))return;H.done.push(k);H.p=0;const g=$(`.tg[data-g="${k}"]`);if(g){g.classList.remove("on");g.classList.add("fin")}H.drag=null;tone([660,990],.05,.1);buzz(24);if(b.fx)motes(b.fx,H.pts[k]);if(b.fx==="fizz"&&snd())noise(.9,.12,6500);if(b.fx==="spray"&&snd())noise(.5,.2,5000);
  if(b.pop&&!still()){const e=document.createElement("img");e.src="img/tools/bolt.webp";e.className="popb";e.style.left=H.pts[k][0]+"%";e.style.top=H.pts[k][1]+"%";$("#fxl").append(e);later2(()=>clunk(2600,.18,.05),620);setTimeout(()=>e.remove(),900)}
  if(H.done.length<H.pts.length){letGo();return hsay(`${H.done.length} of ${H.pts.length}. Next one.`)}
  beatDone()}
function beatDone(){const r=H.r,b=H.b,L=beatsOf(r.k),more=L[r.b+1]&&L[r.b+1].s===r.i;H.busy=true;stopRig();$("#hz").classList.remove("guide","armed");if(b.to){const e=$("#pb");e.style.transition="opacity .35s";e.style.opacity=1}later2(()=>{const t=$("#tl");if(t)t.hidden=true},b.to?120:420);hsay(b.ok||"Good.");$("#say").classList.add("yes");
  if(more)r.b++;else r.ok=true;save();const me=H;setTimeout(()=>{if(H!==me||!$("#hz"))return;if(more)return repair();$("#hz").insertAdjacentHTML("beforeend",wonCard(r));const n=$("#run");if(n&&!paidToday(r.k))n.textContent="$"+runPay(r);const g=$$(".steps i")[r.i];if(g)g.className=r.miss.some(m=>m[0]===r.i)?"m":"y";tone([523,784],.07,.12);if(!r.miss.some(m=>m[0]===r.i))sparks(26);$(".won .big").focus({preventScroll:true})},still()?500:more?1150:950)}
function stopRig(){if(!H)return;if(H.raf)cancelAnimationFrame(H.raf);H.raf=0;H.drag=null;const h=$("#ph");if(h)h.classList.remove("flow")}
/* letting it drain or dry: a few seconds here */
function waitGo(){if(!H||H.busy||H.b.t!=="wait")return;const me=H,b=$("[data-a=waitgo]");b.disabled=true;b.textContent="Waiting...";$("#ph").classList.add("lapse");let n=0;const iv=setInterval(()=>{if(H!==me||!$("#ph")){clearInterval(iv);return}clunk(1200,.05,.02);if(++n>=8){clearInterval(iv);$("#ph").classList.remove("lapse");beatDone()}},still()?60:260)}
const starsOf=k=>(S.ws||{})[k]||((S.wb||{})[k]?2:(S.wr||{})[k]?1:0);
const STARP="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z";
const starRow=n=>`<span class="st3" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?"y":""}"><path d="${STARP}"/></svg>`).join("")}</span>`;
